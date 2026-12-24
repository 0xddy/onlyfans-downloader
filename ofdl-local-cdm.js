import { BrowserCdm, importWvd, MAX_DEVICE_BYTES } from './ofdl-widevine/device.js';
import { getWidevinePssh } from './ofdl-widevine/pssh.js';
import { assertSigningRules, buildOnlyFansLicenseUrl, requestOnlyFansLicense } from './ofdl-widevine/onlyfans-license.js';
import { SourceError } from './ofdl-widevine/errors.js';
import { hexBytes } from './ofdl-widevine/protobuf.js';

const DEVICE_PATH = 'private/device.wvd';
const RULES_PATH = 'assets/dynamicRules.json';

let devicePromise = null;
let rulesPromise = null;

function loadDevice() {
  if (!devicePromise) {
    devicePromise = (async () => {
      let response;
      try {
        response = await fetch(chrome.runtime.getURL(DEVICE_PATH), { cache: 'no-store' });
      } catch (error) {
        throw new SourceError(`无法读取本地 Widevine 设备文件：${error instanceof Error ? error.message : String(error)}`,
          'CDM_DEVICE_MISSING');
      }
      if (!response.ok) {
        throw new SourceError(`未找到本地 Widevine 设备文件（${DEVICE_PATH}）。`, 'CDM_DEVICE_MISSING');
      }
      const buffer = await response.arrayBuffer();
      if (buffer.byteLength > MAX_DEVICE_BYTES) {
        throw new SourceError('Widevine 设备文件过大。', 'WVD_INVALID');
      }
      try {
        return await importWvd(buffer);
      } finally {
        new Uint8Array(buffer).fill(0);
      }
    })().catch((error) => {
      devicePromise = null;
      throw error;
    });
  }
  return devicePromise;
}

function loadRules() {
  if (!rulesPromise) {
    rulesPromise = (async () => {
      const response = await fetch(chrome.runtime.getURL(RULES_PATH), { cache: 'no-store' });
      if (!response.ok) {
        throw new SourceError(`无法读取 OnlyFans 请求签名配置（${RULES_PATH}）。`, 'DRM_SIGNING_RULES_INVALID');
      }
      const rules = await response.json();
      assertSigningRules(rules);
      return rules;
    })().catch((error) => {
      rulesPromise = null;
      throw error;
    });
  }
  return rulesPromise;
}

/**
 * Local replacement for the extension's removed external DRM key service.
 * It runs a software Widevine CDM with the packaged device.wvd, requests a
 * license from OnlyFans using the signed-in browser session, and returns the
 * content keys in the format expected by the app's DRM pipeline.
 */
export async function acquireOnlyFansKeys(payload, {
  signal, getAuth,
  // Dependency injection points are used by the offline tests only.
  getDevice = loadDevice, getRules = loadRules, requestLicense = requestOnlyFansLicense,
} = {}) {
  const request = payload?.request ?? payload;
  if (!request || typeof request !== 'object') {
    throw new SourceError('DRM 密钥请求缺少请求数据。', 'DRM_REQUEST_INVALID');
  }
  const siteId = String(request.siteId || request.task?.siteId || '').toLowerCase();
  if (siteId !== 'onlyfans') {
    throw new SourceError('本地 Widevine 密钥提供器仅支持 OnlyFans。', 'DRM_SITE_UNSUPPORTED');
  }
  if (typeof getAuth !== 'function') {
    throw new SourceError('DRM 密钥请求缺少登录状态。', 'DRM_AUTH_MISSING');
  }
  if (signal?.aborted) throw new DOMException('The operation was aborted.', 'AbortError');

  const pssh = getWidevinePssh(request.psshList);
  const licenseUrl = buildOnlyFansLicenseUrl(request.task);
  const [auth, device, rules] = await Promise.all([getAuth(), getDevice(), getRules()]);
  if (signal?.aborted) throw new DOMException('The operation was aborted.', 'AbortError');

  const cdm = new BrowserCdm(device);
  let session = null;
  try {
    session = await cdm.createChallenge({ data: pssh.data });
    const challenge = session.challenge;
    try {
      const license = await requestLicense({
        url: licenseUrl, challenge, auth, rules, signal,
      });
      let keys;
      try {
        keys = await session.parseLicense(license);
      } finally {
        license.fill(0);
      }
      const result = [];
      for (const [keyId, key] of keys) {
        result.push({ keyId: keyId.toLowerCase(), key: hexBytes(key), encryptionScheme: request.encryptionScheme });
        key.fill(0);
      }
      if (!result.length) throw new SourceError('许可证中没有内容密钥。', 'CDM_INVALID_KEYS');
      return { keys: result };
    } finally {
      challenge.fill(0);
    }
  } finally {
    session?.close();
    cdm.dispose();
  }
}
