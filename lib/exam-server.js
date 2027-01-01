import { adminDatabase } from './firebase-admin.js';
import { verifyFirebaseIdToken, getEnv } from './firebase-web.js';

export function db() {
  return adminDatabase();
}

function parseAdminAllowlist() {
  const raw = [getEnv('ADMIN_EMAILS'), getEnv('DIAGNOSTICS_ADMIN_EMAILS')]
    .filter(Boolean)
    .join(',');
  return [...new Set(
    raw
      .split(/[,;\s]+/)
      .map((item) => item.trim().toLowerCase())
      .filter((item) => item.includes('@'))
  )];
}

export function hasConfiguredAdminAllowlist() {
  return parseAdminAllowlist().length > 0;
}

export function isAdminUser(user) {
  if (!user) return false;
  if (user.isAdmin === true) return true;
  const email = String(user.email || '').trim().toLowerCase();
  if (!email || user.emailVerified !== true) return false;
  return parseAdminAllowlist().includes(email);
}

export async function identity(req) {
  const bearer = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  if (!bearer) throw Object.assign(Error('Cần đăng nhập Google.'), { status: 401 });
  let decoded;
  try {
    decoded = await verifyFirebaseIdToken(bearer[1]);
  } catch (error) {
    const code = error?.code || 'AUTH_TOKEN_INVALID';
    const message = code === 'auth/id-token-expired'
      ? 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.'
      : code === 'auth/id-token-revoked'
        ? 'Phiên đăng nhập đã bị thu hồi. Hãy đăng nhập lại.'
        : error?.status === 500
          ? error.message
          : 'Không xác minh được token Firebase Authentication. Kiểm tra biến cấu hình Firebase phía máy chủ.';
    throw Object.assign(Error(message), { status: error?.status === 500 ? 500 : 401, code });
  }
  return {
    uid: decoded.uid,
    name: String(decoded.name || decoded.email || 'Người học').slice(0, 80),
    photoURL: typeof decoded.picture === 'string' && /^https:\/\//i.test(decoded.picture) ? decoded.picture.slice(0, 1024) : '',
    email: String(decoded.email || '').trim().toLowerCase(),
    emailVerified: decoded.email_verified === true,
    isAdmin: decoded.admin === true,
    role: decoded.admin === true ? 'admin' : 'user'
  };
}

export function fail(res, err) {
  console.error('HTVVM API:', { code: err?.code || 'UNCLASSIFIED', status: err?.status || 500, message: err?.message || 'unknown' });
  const status = err.status || 400;
  const firebaseError = typeof err.code === 'string' && (err.code.startsWith('FIREBASE_') || err.code.startsWith('auth/'));
  const message = firebaseError || status < 500 ? err.message || 'Yêu cầu không hợp lệ.' : 'Lỗi máy chủ. Kiểm tra lại cấu hình biến môi trường hoặc thử lại sau.';
  return res.status(status).json({ error: message, ...(err.code ? { code: err.code } : {}) });
}

export function assert(condition, message, status = 400) {
  if (!condition) throw Object.assign(Error(message), { status });
}

export function newId() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase();
}
