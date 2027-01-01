// Pure REST Firebase Realtime Database client using cached Web Crypto OAuth2 access tokens.
// Works identically on Cloudflare Pages Functions (Workers) and Node.js / Vercel with < 2 ms CPU overhead.

import { getGoogleAccessToken, readDatabaseUrl } from './firebase-web.js';

const DEFAULT_TIMEOUT_MS = 6000;
const ABORT = Symbol('ABORT');

export function abortTx(errorMessage, status = 409) {
  return { [ABORT]: true, error: errorMessage, status };
}

async function authEndpoint(path) {
  const baseUrl = readDatabaseUrl();
  if (!baseUrl) {
    throw Object.assign(
      Error('Thiếu FIREBASE_DATABASE_URL. Hãy sao chép URL trong Firebase Console → Realtime Database → Data và thêm vào Environment Variables.'),
      { status: 500, code: 'FIREBASE_DATABASE_URL_MISSING' }
    );
  }
  const accessToken = await getGoogleAccessToken();
  const cleanPath = String(path || '').replace(/^\/+|\/+$/g, '');
  const prefix = cleanPath ? `${baseUrl}/${cleanPath}.json` : `${baseUrl}/.json`;
  return `${prefix}?access_token=${encodeURIComponent(accessToken)}`;
}

export async function rtdbGet(path, { withEtag = false, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const url = await authEndpoint(path);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: withEtag ? { 'X-Firebase-ETag': 'true' } : undefined,
      signal: ctrl.signal
    });
    if (!res.ok) throw Object.assign(new Error(`RTDB GET ${res.status}`), { status: 502 });
    const etag = res.headers.get('ETag') || null;
    const val = await res.json();
    return withEtag ? { val, etag } : val;
  } finally {
    clearTimeout(timer);
  }
}

export async function rtdbPut(path, value, { etag = null, timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const url = await authEndpoint(path);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const headers = { 'Content-Type': 'application/json' };
    if (etag) headers['if-match'] = etag;
    const res = await fetch(url, {
      method: value === null ? 'DELETE' : 'PUT',
      headers,
      body: value === null ? undefined : JSON.stringify(value),
      signal: ctrl.signal
    });
    if (res.status === 412) return { ok: false, conflict: true, val: null };
    if (!res.ok) throw Object.assign(new Error(`RTDB PUT ${res.status}`), { status: 502 });
    const val = value === null ? null : await res.json();
    return { ok: true, conflict: false, val };
  } finally {
    clearTimeout(timer);
  }
}

export async function rtdbPatch(path, patch, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const url = await authEndpoint(path);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch || {}),
      signal: ctrl.signal
    });
    if (!res.ok) throw Object.assign(new Error(`RTDB PATCH ${res.status}`), { status: 502 });
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function rtdbTransaction(path, mutator, { maxRetries = 6 } = {}) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const { val, etag } = await rtdbGet(path, { withEtag: true });
    const next = await mutator(val);
    if (next && typeof next === 'object' && next[ABORT]) {
      throw Object.assign(new Error(next.error || 'Thao tác bị từ chối.'), { status: next.status || 409 });
    }
    if (next === undefined) {
      return { committed: false, val };
    }
    const writeRes = await rtdbPut(path, next, { etag: etag || 'null_etag' });
    if (writeRes.ok) {
      return { committed: true, val: writeRes.val };
    }
  }
  throw Object.assign(new Error('Hệ thống đang bận cập nhật đồng thời, hãy thử lại sau giây lát.'), { status: 409 });
}

function makeSnapshot(val) {
  return {
    exists: () => val !== null && val !== undefined,
    val: () => (val === undefined ? null : val)
  };
}

/**
 * Lightweight Firebase Admin Database-compatible facade backed 100% by REST + ETag transactions.
 * Supports .ref(path).get(), .set(), .update(), .remove(), and .transaction().
 */
export function createRestDatabase() {
  return {
    ref(path = '') {
      const cleanPath = String(path || '').replace(/^\/+|\/+$/g, '');
      return {
        async get() {
          const val = await rtdbGet(cleanPath);
          return makeSnapshot(val);
        },
        async set(value) {
          await rtdbPut(cleanPath, value === undefined ? null : value);
        },
        async update(patch) {
          if (!patch || typeof patch !== 'object' || Object.keys(patch).length === 0) return;
          await rtdbPatch(cleanPath, patch);
        },
        async remove() {
          await rtdbPut(cleanPath, null);
        },
        async transaction(mutator) {
          const res = await rtdbTransaction(cleanPath, mutator);
          return {
            committed: res.committed,
            snapshot: makeSnapshot(res.val)
          };
        }
      };
    }
  };
}
