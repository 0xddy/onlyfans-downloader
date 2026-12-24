import { SourceError } from './errors.js';

export const WIDEVINE_SYSTEM_ID = 'edef8ba979d64acea3c827dcd51d21ed';
const HEX = '0123456789abcdef';

function hexOf(bytes) {
  let out = '';
  for (const byte of bytes) out += HEX[byte >> 4] + HEX[byte & 15];
  return out;
}

function decodeBase64(value) {
  let text = String(value).trim();
  const comma = text.indexOf('base64,');
  if (comma >= 0) text = text.slice(comma + 7);
  text = text.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!text) return null;
  while (text.length % 4) text += '=';
  try {
    const binary = atob(text);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

// Returns the Widevine payload from one or more PSSH boxes (or bare PSSH data),
// as found in the base64 <cenc:pssh> elements of an MPD manifest.
function readPsshBox(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 0;
  while (offset + 32 <= bytes.length) {
    let size = view.getUint32(offset, false);
    let header = 8;
    if (size === 1) {
      if (offset + 16 > bytes.length) return null;
      const big = view.getBigUint64(offset + 8, false);
      if (big > BigInt(Number.MAX_SAFE_INTEGER)) return null;
      size = Number(big); header = 16;
    } else if (size === 0) {
      size = bytes.length - offset;
    }
    if (size < 32 || offset + size > bytes.length) return null;
    const type = String.fromCharCode(bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7]);
    if (type === 'pssh') {
      const version = bytes[offset + header];
      if (version > 1) return null;
      const systemId = hexOf(bytes.subarray(offset + header + 4, offset + header + 20));
      let cursor = offset + header + 20;
      const keyIds = [];
      if (version === 1) {
        if (cursor + 4 > offset + size) return null;
        const count = view.getUint32(cursor, false); cursor += 4;
        if (count > 1024 || cursor + count * 16 + 4 > offset + size) return null;
        for (let i = 0; i < count; i++) {
          keyIds.push(hexOf(bytes.subarray(cursor, cursor + 16)));
          cursor += 16;
        }
      }
      if (cursor + 4 > offset + size) return null;
      const dataSize = view.getUint32(cursor, false); cursor += 4;
      if (cursor + dataSize > offset + size) return null;
      return { systemId, keyIds, data: bytes.slice(cursor, cursor + dataSize) };
    }
    offset += size;
  }
  return null;
}

// Only the first Widevine entry is needed: the license for a single PSSH
// normally carries the keys for all audio/video tracks of that media.
export function getWidevinePssh(psshList) {
  if (!Array.isArray(psshList) || psshList.length === 0) {
    throw new SourceError('Manifest has no PSSH for Widevine.', 'DRM_PSSH_MISSING');
  }
  let bare = null;
  for (const value of psshList) {
    if (typeof value !== 'string' || !value.trim()) continue;
    const bytes = decodeBase64(value);
    if (!bytes || bytes.length === 0) continue;
    const box = readPsshBox(bytes);
    if (box) {
      if (box.systemId === WIDEVINE_SYSTEM_ID) {
        if (!box.data.length) throw new SourceError('Widevine PSSH has no data.', 'DRM_PSSH_MISSING');
        return { data: box.data, keyIds: box.keyIds };
      }
      continue;
    }
    // Some manifests inline only the Widevine init data instead of a pssh box.
    if (!bare) bare = bytes;
  }
  if (bare) return { data: bare, keyIds: [] };
  throw new SourceError('Manifest has no PSSH for Widevine.', 'DRM_PSSH_MISSING');
}
