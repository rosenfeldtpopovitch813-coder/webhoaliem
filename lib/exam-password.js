import { randomBytes, pbkdf2Sync, scryptSync, timingSafeEqual } from 'node:crypto';

const PBKDF2_ITERATIONS = 10000;

export function normalizeExamPasswordInput(raw) {
  if (raw === null || raw === undefined) return '';
  const trimmed = String(raw).trim();
  if (!trimmed) return '';
  if (trimmed.length < 4 || trimmed.length > 32) {
    throw Error('Mật khẩu phòng thi phải từ 4 đến 32 ký tự (hoặc để trống nếu mở tự do).');
  }
  return trimmed;
}

export function hashExamPassword(rawPassword) {
  const clean = normalizeExamPasswordInput(rawPassword);
  if (!clean) return null;
  const salt = randomBytes(16).toString('hex');
  // PBKDF2-SHA256 (10k rounds) stays under ~2 ms CPU so it never trips Cloudflare Workers Free 10 ms CPU cap.
  const hash = pbkdf2Sync(clean, salt, PBKDF2_ITERATIONS, 32, 'sha256').toString('hex');
  return { alg: 'pbkdf2-sha256', iterations: PBKDF2_ITERATIONS, hash, salt, updatedAt: Date.now() };
}

export function verifyExamPassword(candidate, secretRecord) {
  if (!secretRecord || typeof secretRecord !== 'object' || !secretRecord.hash || !secretRecord.salt) {
    return true;
  }
  if (typeof candidate !== 'string') return false;
  const clean = candidate.trim();
  if (!clean || clean.length > 64) return false;
  try {
    const derived = secretRecord.alg === 'pbkdf2-sha256'
      ? pbkdf2Sync(clean, String(secretRecord.salt), Math.min(100000, Math.max(1000, Number(secretRecord.iterations) || PBKDF2_ITERATIONS)), 32, 'sha256')
      : scryptSync(clean, String(secretRecord.salt), 32);
    const expected = Buffer.from(String(secretRecord.hash), 'hex');
    if (derived.length !== expected.length) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
