// Pure Web-Standard Firebase Auth JWT Verifier & Google Service Account OAuth2 Signer
// Zero firebase-admin / Node-only SDK dependencies — runs natively on Cloudflare Pages Functions (Workers) AND Node.js 20+ (< 2 ms CPU/req).

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const OAUTH_SCOPES = 'https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/firebase.database';

const te = new TextEncoder();
const td = new TextDecoder();

let jwksCache = { keys: null, expiresAt: 0 };
let jwksInFlight = null;
const importedPublicKeys = new Map();

let saKeyCache = { pemHash: '', key: null };
let oauthCache = { keyId: '', token: '', expiresAt: 0 };
let oauthInFlight = null;

export function getEnv(name) {
  const cfEnv = globalThis.__HTVVM_ENV;
  if (cfEnv && typeof cfEnv === 'object' && cfEnv[name] !== undefined) {
    return String(cfEnv[name]);
  }
  if (typeof process !== 'undefined' && process.env && process.env[name] !== undefined) {
    return String(process.env[name]);
  }
  return '';
}

function b64UrlEncodeBytes(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlEncodeJson(obj) {
  return b64UrlEncodeBytes(te.encode(JSON.stringify(obj)));
}

function b64UrlDecodeBytes(str) {
  const padded = String(str).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((String(str).length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function pemToDer(pem) {
  const clean = String(pem || '')
    .replace(/\\n/g, '\n')
    .replace(/-----BEGIN [A-Z ]+-----/g, '')
    .replace(/-----END [A-Z ]+-----/g, '')
    .replace(/\s+/g, '');
  if (!clean) throw Object.assign(Error('FIREBASE_PRIVATE_KEY trống hoặc sai định dạng PEM.'), { code: 'FIREBASE_CREDENTIAL_JSON_INVALID', status: 500 });
  const bin = atob(clean);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

export function readDatabaseUrl() {
  const raw = getEnv('FIREBASE_DATABASE_URL').trim();
  if (!raw) return '';
  try {
    const url = new URL(raw);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    return url.href.replace(/\/$/, '');
  } catch {
    return '';
  }
}

export function readServiceAccount() {
  const raw = getEnv('FIREBASE_SERVICE_ACCOUNT_JSON').trim();
  if (raw) {
    let credentials;
    try { credentials = JSON.parse(raw); }
    catch {
      throw Object.assign(
        Error('FIREBASE_SERVICE_ACCOUNT_JSON không phải JSON hợp lệ. Hãy dán nguyên nội dung service account JSON vào Environment Variables.'),
        { code: 'FIREBASE_CREDENTIAL_JSON_INVALID', status: 500 }
      );
    }
    if (!credentials.project_id || !credentials.client_email || !credentials.private_key) {
      throw Object.assign(
        Error('FIREBASE_SERVICE_ACCOUNT_JSON thiếu project_id, client_email hoặc private_key.'),
        { code: 'FIREBASE_CREDENTIAL_JSON_INVALID', status: 500 }
      );
    }
    return {
      projectId: String(credentials.project_id).trim(),
      clientEmail: String(credentials.client_email).trim(),
      privateKey: String(credentials.private_key).replace(/\\n/g, '\n').trim(),
      source: 'FIREBASE_SERVICE_ACCOUNT_JSON'
    };
  }

  const projectId = getEnv('FIREBASE_PROJECT_ID').trim();
  const clientEmail = getEnv('FIREBASE_CLIENT_EMAIL').trim();
  const privateKey = getEnv('FIREBASE_PRIVATE_KEY').replace(/\\n/g, '\n').trim();
  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey, source: 'FIREBASE_PROJECT_ID/CLIENT_EMAIL/PRIVATE_KEY' };
  }
  throw Object.assign(
    Error('Thiếu thông tin xác thực Firebase Service Account phía máy chủ (FIREBASE_SERVICE_ACCOUNT_JSON).'),
    { code: 'FIREBASE_ADMIN_CREDENTIALS_MISSING', status: 500 }
  );
}

export function resolveFirebaseProjectId() {
  try {
    return readServiceAccount().projectId;
  } catch {
    return getEnv('FIREBASE_PROJECT_ID').trim() || getEnv('VITE_FIREBASE_PROJECT_ID').trim();
  }
}

async function importServiceAccountKey(pem) {
  const tag = `${pem.length}:${pem.slice(28, 64)}:${pem.slice(-48)}`;
  if (saKeyCache.key && saKeyCache.pemHash === tag) return saKeyCache.key;
  const der = pemToDer(pem);
  const key = await crypto.subtle.importKey(
    'pkcs8',
    der,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign']
  );
  saKeyCache = { pemHash: tag, key };
  return key;
}

/**
 * Mint and cache a Google OAuth2 access token for Firebase RTDB REST API (~55 min in-memory cache).
 */
export async function getGoogleAccessToken() {
  const sa = readServiceAccount();
  const keyId = `${sa.projectId}:${sa.clientEmail}`;
  const now = Date.now();
  if (oauthCache.token && oauthCache.keyId === keyId && now < oauthCache.expiresAt - 300_000) {
    return oauthCache.token;
  }
  if (oauthInFlight) return oauthInFlight;

  oauthInFlight = (async () => {
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + 3600;
    const header = b64UrlEncodeJson({ alg: 'RS256', typ: 'JWT' });
    const claim = b64UrlEncodeJson({
      iss: sa.clientEmail,
      sub: sa.clientEmail,
      aud: OAUTH_TOKEN_URL,
      scope: OAUTH_SCOPES,
      iat,
      exp
    });
    const signingInput = `${header}.${claim}`;
    const cryptoKey = await importServiceAccountKey(sa.privateKey);
    const sigBuf = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', cryptoKey, te.encode(signingInput));
    const assertion = `${signingInput}.${b64UrlEncodeBytes(new Uint8Array(sigBuf))}`;

    const res = await fetch(OAUTH_TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=${encodeURIComponent('urn:ietf:params:oauth:grant-type:jwt-bearer')}&assertion=${encodeURIComponent(assertion)}`
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.access_token) {
      throw Object.assign(
        Error(`Không lấy được Google OAuth2 access token (HTTP ${res.status}).`),
        { code: 'FIREBASE_OAUTH_FAILED', status: 502 }
      );
    }
    const expiresInSec = Math.max(300, Number(data.expires_in) || 3600);
    oauthCache = {
      keyId,
      token: String(data.access_token),
      expiresAt: Date.now() + expiresInSec * 1000
    };
    return oauthCache.token;
  })().finally(() => {
    oauthInFlight = null;
  });

  return oauthInFlight;
}

async function fetchGoogleJwks(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && jwksCache.keys && now < jwksCache.expiresAt) {
    return jwksCache.keys;
  }
  if (jwksInFlight) return jwksInFlight;

  jwksInFlight = (async () => {
    const res = await fetch(JWKS_URL);
    if (!res.ok) {
      throw Object.assign(Error(`Không tải được khóa công khai Firebase Auth (HTTP ${res.status}).`), { code: 'auth/jwks-fetch-failed', status: 503 });
    }
    const cc = String(res.headers.get('cache-control') || '');
    const maxAgeMatch = /max-age=(\d+)/i.exec(cc);
    const ttlSec = maxAgeMatch ? Math.max(300, Math.min(21600, Number(maxAgeMatch[1]))) : 3600;
    const data = await res.json();
    const keys = Array.isArray(data?.keys) ? data.keys : [];
    jwksCache = { keys, expiresAt: Date.now() + ttlSec * 1000 };
    return keys;
  })().finally(() => {
    jwksInFlight = null;
  });

  return jwksInFlight;
}

async function getPublicVerifyKey(kid) {
  if (importedPublicKeys.has(kid)) return importedPublicKeys.get(kid);
  let keys = await fetchGoogleJwks(false);
  let jwk = keys.find((k) => k.kid === kid);
  if (!jwk) {
    keys = await fetchGoogleJwks(true);
    jwk = keys.find((k) => k.kid === kid);
  }
  if (!jwk) {
    throw Object.assign(Error('Không tìm thấy khóa xác minh chữ ký Firebase token.'), { code: 'auth/argument-error', status: 401 });
  }
  const key = await crypto.subtle.importKey(
    'jwk',
    jwk,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  );
  if (importedPublicKeys.size > 24) importedPublicKeys.clear();
  importedPublicKeys.set(kid, key);
  return key;
}

/**
 * Pure Web Crypto Firebase ID Token verification (RFC 7515 RS256 + Firebase claim checks).
 * Executes in < 1 ms CPU with cached JWKS — zero per-request external Auth RPC!
 */
export async function verifyFirebaseIdToken(idToken) {
  const token = String(idToken || '').trim();
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw Object.assign(Error('Token đăng nhập không đúng định dạng JWT.'), { code: 'auth/argument-error', status: 401 });
  }
  let header;
  let payload;
  try {
    header = JSON.parse(td.decode(b64UrlDecodeBytes(parts[0])));
    payload = JSON.parse(td.decode(b64UrlDecodeBytes(parts[1])));
  } catch {
    throw Object.assign(Error('Không giải mã được token đăng nhập.'), { code: 'auth/argument-error', status: 401 });
  }

  if (header?.alg !== 'RS256' || typeof header?.kid !== 'string' || !header.kid) {
    throw Object.assign(Error('Thuật toán ký token không hợp lệ.'), { code: 'auth/argument-error', status: 401 });
  }

  const projectId = resolveFirebaseProjectId();
  if (!projectId) {
    throw Object.assign(Error('Thiếu FIREBASE_PROJECT_ID để xác minh token.'), { code: 'FIREBASE_ADMIN_CREDENTIALS_MISSING', status: 500 });
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (typeof payload?.exp !== 'number' || payload.exp <= nowSec) {
    throw Object.assign(Error('Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.'), { code: 'auth/id-token-expired', status: 401 });
  }
  if (typeof payload?.iat !== 'number' || payload.iat > nowSec + 300) {
    throw Object.assign(Error('Thời gian phát hành token không hợp lệ.'), { code: 'auth/argument-error', status: 401 });
  }
  if (payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw Object.assign(Error('Token không thuộc dự án Firebase hiện tại.'), { code: 'auth/argument-error', status: 401 });
  }
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) {
    throw Object.assign(Error('Token thiếu định danh người dùng (sub).'), { code: 'auth/argument-error', status: 401 });
  }
  if (typeof payload.auth_time === 'number' && payload.auth_time > nowSec + 300) {
    throw Object.assign(Error('Thời gian xác thực token không hợp lệ.'), { code: 'auth/argument-error', status: 401 });
  }

  const pubKey = await getPublicVerifyKey(header.kid);
  const sigBytes = b64UrlDecodeBytes(parts[2]);
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    pubKey,
    sigBytes,
    te.encode(`${parts[0]}.${parts[1]}`)
  );
  if (!valid) {
    throw Object.assign(Error('Chữ ký token Firebase không hợp lệ.'), { code: 'auth/argument-error', status: 401 });
  }

  return {
    ...payload,
    uid: payload.sub
  };
}

export function firebaseAdminConfiguration() {
  const serviceJson = getEnv('FIREBASE_SERVICE_ACCOUNT_JSON').trim();
  const individualCredentialParts = [
    getEnv('FIREBASE_PROJECT_ID'),
    getEnv('FIREBASE_CLIENT_EMAIL'),
    getEnv('FIREBASE_PRIVATE_KEY')
  ].map((v) => Boolean(v.trim()));
  let serviceJsonValid = false;
  let serviceProjectId = '';
  if (serviceJson) {
    try {
      const parsed = JSON.parse(serviceJson);
      serviceJsonValid = Boolean(parsed?.project_id && parsed?.client_email && parsed?.private_key);
      serviceProjectId = String(parsed?.project_id || '');
    } catch {
      serviceJsonValid = false;
    }
  }
  const databaseURL = getEnv('FIREBASE_DATABASE_URL').trim();
  let databaseURLValid = false;
  let databaseHost = null;
  if (databaseURL) {
    try {
      const parsed = new URL(databaseURL);
      databaseURLValid = ['https:', 'http:'].includes(parsed.protocol);
      databaseHost = parsed.host;
    } catch {
      databaseURLValid = false;
    }
  }
  const webProjectId = getEnv('VITE_FIREBASE_PROJECT_ID').trim();
  const explicitBackendProjectId = getEnv('FIREBASE_PROJECT_ID').trim();
  const backendProjectId = serviceProjectId || explicitBackendProjectId;
  return {
    databaseURLPresent: Boolean(databaseURL),
    databaseURLValid,
    databaseHost,
    serviceAccountJsonPresent: Boolean(serviceJson),
    serviceAccountJsonValid: serviceJson ? serviceJsonValid : null,
    individualCredentialParts,
    backendCredentialSource: serviceJson
      ? 'FIREBASE_SERVICE_ACCOUNT_JSON'
      : individualCredentialParts.every(Boolean)
        ? 'FIREBASE_PROJECT_ID/CLIENT_EMAIL/PRIVATE_KEY'
        : 'none',
    webProjectConfigured: Boolean(webProjectId),
    backendProjectConfigured: Boolean(backendProjectId),
    projectIdsMatch: webProjectId && backendProjectId ? webProjectId === backendProjectId : null,
    explicitProjectMatchesServiceAccount:
      explicitBackendProjectId && serviceProjectId ? explicitBackendProjectId === serviceProjectId : null
  };
}
