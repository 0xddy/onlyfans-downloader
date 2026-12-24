import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { BrowserCdm, importWvd } from '../ofdl-widevine/device.js';
import { getWidevinePssh, WIDEVINE_SYSTEM_ID } from '../ofdl-widevine/pssh.js';
import {
  assertSigningRules, buildOnlyFansLicenseHeaders, buildOnlyFansLicenseUrl, getDrmEndpoint,
  requestOnlyFansLicense,
} from '../ofdl-widevine/onlyfans-license.js';
import { concatBytes, hexBytes, oneField, parseFields } from '../ofdl-widevine/protobuf.js';
import { acquireOnlyFansKeys } from '../ofdl-local-cdm.js';
import { readChallenge, syntheticKeys, syntheticLicense, syntheticWvd } from './cdm-fixtures.mjs';

const rules = JSON.parse(readFileSync(new URL('../assets/dynamicRules.json', import.meta.url), 'utf8'));
const psshData = Uint8Array.from([18, 16, ...new Uint8Array(16)]);
const auth = { userId: '123', xbc: 'abc' };

function u32(value) {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value, false);
  return bytes;
}

function psshBox(systemId, data, keyIds = []) {
  const system = Uint8Array.from(Buffer.from(systemId, 'hex'));
  const version = keyIds.length ? 1 : 0;
  let body = concatBytes(new Uint8Array([version, 0, 0, 0]), system);
  if (version === 1) {
    body = concatBytes(body, u32(keyIds.length), ...keyIds.map((id) => Uint8Array.from(Buffer.from(id, 'hex'))));
  }
  body = concatBytes(body, u32(data.length), data);
  return concatBytes(u32(8 + body.length), new TextEncoder().encode('pssh'), body);
}

test('the supplied WVD v2 device is valid and can build a Widevine challenge', async () => {
  const bytes = readFileSync(new URL('../private/device.wvd', import.meta.url));
  assert.equal(bytes.subarray(0, 3).toString('ascii'), 'WVD');
  const device = await importWvd(bytes);
  assert.equal(device.schema, 1);
  assert.equal(device.type, 2);
  assert.equal(device.securityLevel, 3);
  assert.ok(device.clientId.length > 100);
  assert.equal(device.signKey.extractable, false);
  assert.equal(device.decryptKey.extractable, false);
  assert.equal(device.signKey.algorithm.name, 'RSA-PSS');
  const cdm = new BrowserCdm(device);
  const session = await cdm.createChallenge({ data: psshData });
  assert.ok(session.challenge.length > 300);
  const signed = parseFields(session.challenge);
  assert.equal(oneField(signed, 1, 0), 1);
  assert.equal(oneField(signed, 2, 2).length > 300, true);
  assert.equal(oneField(signed, 3, 2).length, 256);
  session.close();
  cdm.dispose();
});

test('synthetic device keys survive the full challenge/license round trip (types 1 and 2)', async () => {
  for (const type of [1, 2]) {
    const cdm = new BrowserCdm(await importWvd(syntheticWvd(type)));
    const session = await cdm.createChallenge({ data: psshData });
    const decoded = readChallenge(session.challenge);
    assert.equal(decoded.requestId.length, type === 2 ? 32 : 16);
    assert.deepEqual(decoded.initData, psshData);
    assert.equal(oneField(decoded.fields, 6, 0), 21);
    const keys = await session.parseLicense(syntheticLicense(session.challenge));
    assert.deepEqual(Object.fromEntries([...keys].map(([id, key]) => [id, hexBytes(key)])), syntheticKeys);
    cdm.dispose();
  }
});

test('altered license signatures are rejected', async () => {
  const cdm = new BrowserCdm(await importWvd(syntheticWvd()));
  const session = await cdm.createChallenge({ data: psshData });
  await assert.rejects(session.parseLicense(syntheticLicense(session.challenge, { badSignature: true })),
    (error) => error.code === 'CDM_LICENSE_INVALID');
  assert.equal(cdm.sessions.size, 0);
  cdm.dispose();
});

test('Widevine PSSH boxes (v0, v1 and mixed system IDs) are parsed', () => {
  const box0 = psshBox(WIDEVINE_SYSTEM_ID, psshData);
  const fromV0 = getWidevinePssh([Buffer.from(box0).toString('base64')]);
  assert.deepEqual(fromV0.data, psshData);
  assert.deepEqual(fromV0.keyIds, []);

  const kid = '00112233445566778899aabbccddeeff';
  const box1 = psshBox(WIDEVINE_SYSTEM_ID, psshData, [kid]);
  const fromV1 = getWidevinePssh([Buffer.from(box1).toString('base64')]);
  assert.deepEqual(fromV1.data, psshData);
  assert.deepEqual(fromV1.keyIds, [kid]);

  const playready = psshBox('9a04f07998404286ab92e65be0885f95', Uint8Array.of(1, 2, 3));
  const mixed = getWidevinePssh([
    '', 'not-base64',
    Buffer.from(playready).toString('base64'),
    'data:application/octet-stream;base64,' + Buffer.from(box0).toString('base64'),
  ]);
  assert.deepEqual(mixed.data, psshData);

  const bare = getWidevinePssh([Buffer.from(psshData).toString('base64')]);
  assert.deepEqual(bare.data, psshData);
  assert.throws(() => getWidevinePssh([]), (error) => error.code === 'DRM_PSSH_MISSING');
});

test('OnlyFans license URL maps message tasks to the message endpoint and others to post', () => {
  assert.equal(getDrmEndpoint('message'), 'message');
  assert.equal(getDrmEndpoint('story'), 'post');
  assert.equal(getDrmEndpoint('post'), 'post');
  assert.equal(buildOnlyFansLicenseUrl({ mid: 123, id: 456, responseType: 'post' }),
    'https://onlyfans.com/api2/v2/users/media/123/drm/post/456?type=widevine');
  assert.equal(buildOnlyFansLicenseUrl({ mid: 123, id: 456, responseType: 'message' }),
    'https://onlyfans.com/api2/v2/users/media/123/drm/message/456?type=widevine');
  assert.equal(buildOnlyFansLicenseUrl({ mid: '123', id: '456', responseType: 'story' }),
    'https://onlyfans.com/api2/v2/users/media/123/drm/post/456?type=widevine');
  for (const task of [null, {}, { mid: 1 }, { mid: '../x', id: 2 }, { mid: 1, id: 2.5 }]) {
    assert.throws(() => buildOnlyFansLicenseUrl(task), (error) => error.code === 'DRM_TASK_INVALID');
  }
});

test('license headers reproduce the app request signature and do not expose cookies', async () => {
  assert.doesNotThrow(() => assertSigningRules(rules));
  const url = buildOnlyFansLicenseUrl({ mid: 123, id: 456, responseType: 'post' });
  const time = 1700000000000;
  const headers = await buildOnlyFansLicenseHeaders(url, auth, rules, time);
  const pathAndQuery = '/api2/v2/users/media/123/drm/post/456?type=widevine';
  const digest = createHash('sha1')
    .update([rules.static_param, String(time), pathAndQuery, auth.userId].join('\n')).digest('hex');
  const checksum = rules.checksum_indexes.reduce((sum, index) => sum + digest.charCodeAt(index), 0)
    + rules.checksum_constant;
  assert.equal(headers.sign, [rules.prefix, digest, checksum.toString(16), rules.suffix].join(':'));
  assert.equal(headers.time, String(time));
  assert.equal(headers['user-id'], auth.userId);
  assert.equal(headers['x-bc'], auth.xbc);
  assert.equal(headers['content-type'], 'application/octet-stream');
  assert.equal(headers.cookie, undefined);
  assert.equal(headers['user-agent'], undefined);
});

test('license POST passes the signed request and bytes, and reports HTTP denials', async () => {
  const url = buildOnlyFansLicenseUrl({ mid: 123, id: 456, responseType: 'post' });
  const challenge = Uint8Array.of(9, 8, 7);
  let seen;
  const fetchOk = async (target, init) => {
    seen = { target, init };
    return new Response(Uint8Array.of(4, 5, 6), { status: 200 });
  };
  const license = await requestOnlyFansLicense({
    url, challenge, auth, rules, fetchImpl: fetchOk, now: 1700000000000,
  });
  assert.deepEqual([...license], [4, 5, 6]);
  assert.equal(seen.target, url);
  assert.equal(seen.init.method, 'POST');
  assert.equal(seen.init.credentials, 'include');
  assert.equal(seen.init.redirect, 'error');
  assert.equal(seen.init.body, challenge);
  assert.equal(seen.init.headers['content-type'], 'application/octet-stream');
  assert.ok(seen.init.headers.sign);

  await assert.rejects(requestOnlyFansLicense({
    url, challenge, auth, rules, now: 1700000000000,
    fetchImpl: async () => new Response('{"error":"User have no permissions"}', { status: 403 }),
  }), (error) => error.code === 'DRM_LICENSE_REQUEST_FAILED' && /HTTP 403/.test(error.message));
  await assert.rejects(requestOnlyFansLicense({
    url: 'https://example.com/license', challenge, auth, rules,
  }), (error) => error.code === 'DRM_LICENSE_URL_INVALID');
});

test('local key provider completes the challenge → license → content keys flow', async () => {
  const syntheticKeyId = '00112233445566778899aabbccddeeff';
  const box = psshBox(WIDEVINE_SYSTEM_ID, psshData, [syntheticKeyId]);
  const device = await importWvd(syntheticWvd(2));
  let requested = null;
  const result = await acquireOnlyFansKeys({
    request: {
      siteId: 'onlyfans',
      task: { siteId: 'onlyfans', mid: '123', id: '456', responseType: 'message' },
      psshList: [Buffer.from(box).toString('base64')],
      encryptionScheme: 'cenc',
    },
  }, {
    getAuth: async () => auth,
    getDevice: async () => device,
    getRules: async () => rules,
    requestLicense: async ({ url, challenge }) => {
      const signed = parseFields(challenge);
      assert.equal(oneField(signed, 1, 0), 1);
      assert.ok(oneField(signed, 2, 2).length > 100);
      requested = { url, challengeLength: challenge.length };
      return syntheticLicense(challenge);
    },
  });
  assert.equal(requested.url, 'https://onlyfans.com/api2/v2/users/media/123/drm/message/456?type=widevine');
  assert.ok(requested.challengeLength > 300);
  assert.deepEqual(
    Object.fromEntries(result.keys.map(({ keyId, key }) => [keyId, key])),
    syntheticKeys,
  );
  assert.ok(result.keys.every(({ encryptionScheme }) => encryptionScheme === 'cenc'));
});
