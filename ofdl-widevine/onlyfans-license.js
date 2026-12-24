import { SourceError } from './errors.js';

const ONLYFANS_ORIGIN = 'https://onlyfans.com';
const API_PREFIX = '/api2/v2';
export const MAX_LICENSE_BYTES = 512 * 1024;
// Fallback used by the app's own request signer. The packaged dynamic rules
// file normally supplies the same value.
const DEFAULT_APP_TOKEN = '33d57ade8c02dbc5a333db99ff9ae26a';
const textEncoder = new TextEncoder();

export function assertSigningRules(rules) {
  if (!rules || typeof rules !== 'object'
    || typeof rules.static_param !== 'string' || !rules.static_param
    || typeof rules.prefix !== 'string' || typeof rules.suffix !== 'string'
    || !Array.isArray(rules.checksum_indexes)
    || !rules.checksum_indexes.every((index) => Number.isInteger(index) && index >= 0 && index < 40)
    || typeof rules.checksum_constant !== 'number' || !Number.isFinite(rules.checksum_constant)) {
    throw new SourceError('OnlyFans 请求签名配置无效（assets/dynamicRules.json）。', 'DRM_SIGNING_RULES_INVALID');
  }
}

// Matches how the extension sends post and message license requests. The
// response type values used by the app are "post", "message" and "story";
// only "message" uses the message DRM endpoint.
export function getDrmEndpoint(responseType) {
  return String(responseType || '').trim().toLowerCase() === 'message' ? 'message' : 'post';
}

export function buildOnlyFansLicenseUrl(task) {
  if (!task || typeof task !== 'object') {
    throw new SourceError('DRM 请求缺少媒体任务信息。', 'DRM_TASK_INVALID');
  }
  const mediaId = String(task.mid ?? '').trim();
  const ownerId = String(task.id ?? '').trim();
  if (!/^\d{1,20}$/.test(mediaId) || !/^\d{1,20}$/.test(ownerId)) {
    throw new SourceError('DRM 请求缺少有效的媒体编号或帖子/消息编号。', 'DRM_TASK_INVALID');
  }
  const endpoint = getDrmEndpoint(task.responseType);
  return `${ONLYFANS_ORIGIN}${API_PREFIX}/users/media/${mediaId}/drm/${endpoint}/${ownerId}?type=widevine`;
}

async function sha1Hex(text) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', textEncoder.encode(text)));
  let out = '';
  for (const byte of digest) out += byte.toString(16).padStart(2, '0');
  return out;
}

export async function buildOnlyFansLicenseHeaders(url, auth, rules, now = Date.now()) {
  assertSigningRules(rules);
  if (!auth || !String(auth.userId || '').trim() || !String(auth.xbc || '').trim()) {
    throw new SourceError('OnlyFans 登录状态不完整，请重新登录 onlyfans.com 后再试。', 'DRM_AUTH_MISSING');
  }
  const parsed = new URL(url);
  if (parsed.origin !== ONLYFANS_ORIGIN) {
    throw new SourceError('DRM 请求地址不是 OnlyFans。', 'DRM_LICENSE_URL_INVALID');
  }
  const time = String(now);
  const pathAndQuery = `${parsed.pathname}${parsed.search}`;
  const userId = String(auth.userId);
  const digest = await sha1Hex([rules.static_param, time, pathAndQuery, userId].join('\n'));
  const checksum = rules.checksum_indexes.reduce((sum, index) => sum + digest.charCodeAt(index), 0)
    + rules.checksum_constant;
  const sign = [rules.prefix, digest, checksum.toString(16), rules.suffix].join(':');
  const appToken = typeof rules['app-token'] === 'string' && rules['app-token']
    ? rules['app-token'] : DEFAULT_APP_TOKEN;
  const headers = {
    accept: 'application/json',
    'app-token': appToken,
    'user-id': userId,
    'x-bc': String(auth.xbc),
    sign,
    time,
    'content-type': 'application/octet-stream',
  };
  return headers;
}

export async function requestOnlyFansLicense({
  url, challenge, auth, rules, signal, fetchImpl = fetch, now = Date.now(),
}) {
  const headers = await buildOnlyFansLicenseHeaders(url, auth, rules, now);
  let response;
  try {
    response = await fetchImpl(url, {
      method: 'POST',
      credentials: 'include',
      headers,
      body: challenge,
      redirect: 'error',
      cache: 'no-store',
      signal,
    });
  } catch (error) {
    if (signal?.aborted || error?.name === 'AbortError') throw error;
    throw new SourceError(`OnlyFans 许可证请求失败：${error instanceof Error ? error.message : String(error)}`,
      'DRM_LICENSE_NETWORK');
  }
  if (!response.ok) {
    let detail = '';
    try {
      detail = (await response.text()).replace(/\s+/g, ' ').trim().slice(0, 240);
    } catch {}
    throw new SourceError(`OnlyFans 许可证请求被拒绝（HTTP ${response.status}）${detail ? `：${detail}` : ''}`,
      'DRM_LICENSE_REQUEST_FAILED');
  }
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength === 0) {
    throw new SourceError('OnlyFans 返回了空的许可证响应。', 'DRM_LICENSE_EMPTY');
  }
  if (bytes.byteLength > MAX_LICENSE_BYTES) {
    throw new SourceError('OnlyFans 许可证响应过大。', 'DRM_LICENSE_TOO_LARGE');
  }
  return bytes;
}
