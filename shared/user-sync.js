import { COUNTDOWN_UNITS } from './study-core.js';

export const MAX_DISPLAY_NAME_LEN = 50;
export const MIN_DISPLAY_NAME_LEN = 2;
export const MAX_AVATAR_URL_LEN = 2048;
export const MAX_AVATAR_DATA_URL_LEN = 95_000;
export const MAX_CALENDAR_EVENTS = 30;

const SAFE_DATA_IMAGE_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeDisplayName(raw) {
  const cleaned = String(raw ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (cleaned.length < MIN_DISPLAY_NAME_LEN || cleaned.length > MAX_DISPLAY_NAME_LEN) {
    throw Error(`Tên hiển thị phải từ ${MIN_DISPLAY_NAME_LEN} đến ${MAX_DISPLAY_NAME_LEN} ký tự.`);
  }
  return cleaned;
}

export function isSafeAvatarUrl(raw) {
  if (raw === null || raw === undefined || raw === '') return true;
  if (typeof raw !== 'string') return false;
  const s = raw.trim();
  if (!s) return true;
  if (/^https:\/\//i.test(s) && s.length <= MAX_AVATAR_URL_LEN) return true;
  if (SAFE_DATA_IMAGE_RE.test(s) && s.length <= MAX_AVATAR_DATA_URL_LEN) return true;
  return false;
}

export function sanitizeAvatarUrl(raw) {
  if (raw === null || raw === undefined) return '';
  const s = String(raw).trim();
  if (!s) return '';
  if (/^https:\/\//i.test(s)) {
    if (s.length > MAX_AVATAR_URL_LEN) throw Error('Liên kết ảnh đại diện quá dài.');
    return s;
  }
  if (SAFE_DATA_IMAGE_RE.test(s)) {
    if (s.length > MAX_AVATAR_DATA_URL_LEN) {
      throw Error('Ảnh đại diện sau nén vượt quá giới hạn 90 KB. Hãy chọn ảnh khác.');
    }
    return s;
  }
  throw Error('Ảnh đại diện phải là liên kết HTTPS hoặc ảnh PNG/JPEG/WebP hợp lệ.');
}

export function resolveEffectiveProfile(profileRecord, trackingRecord, authUser = {}) {
  const prof = profileRecord && typeof profileRecord === 'object' ? profileRecord : {};
  const track = trackingRecord && typeof trackingRecord === 'object' ? trackingRecord : {};
  const googleName = String(authUser.name || authUser.displayName || 'Người học').slice(0, 80);
  const googlePhoto = isSafeAvatarUrl(authUser.photoURL) ? String(authUser.photoURL || '') : '';

  const hasCustomName = Boolean(prof.customDisplayName || track.customDisplayName);
  const displayName = String(
    (hasCustomName ? (prof.displayName || track.displayName) : (prof.displayName || track.displayName || googleName)) ||
      googleName ||
      'Người học'
  )
    .trim()
    .slice(0, MAX_DISPLAY_NAME_LEN);

  let photoURL = '';
  const hasCustomAvatar = Boolean(prof.customAvatar || track.customAvatar);
  const candidatePhoto = hasCustomAvatar
    ? (prof.photoURL ?? track.photoURL ?? '')
    : (prof.photoURL || track.photoURL || googlePhoto || '');
  if (typeof candidatePhoto === 'string' && isSafeAvatarUrl(candidatePhoto)) {
    photoURL = candidatePhoto.trim();
  }

  return {
    displayName: displayName || 'Người học',
    photoURL,
    customDisplayName: hasCustomName,
    customAvatar: hasCustomAvatar,
    googleName,
    googlePhotoURL: googlePhoto,
    updatedAt: Math.max(Number(prof.updatedAt) || 0, Number(track.profileUpdatedAt) || 0)
  };
}

export function sanitizeCalendarEvent(raw, fallbackIdx = 0) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
  if (!title) return null;

  const rawTarget = Number(raw.targetMs);
  const fromDate = Number.isFinite(rawTarget) ? new Date(rawTarget) : null;
  const year = Math.max(2024, Math.min(2100, Math.floor(Number(raw.year) || fromDate?.getFullYear() || new Date().getFullYear())));
  const month = Math.max(1, Math.min(12, Math.floor(Number(raw.month) || ((fromDate?.getMonth() ?? 0) + 1))));
  const maxDay = new Date(year, month, 0).getDate();
  const day = Math.max(1, Math.min(maxDay, Math.floor(Number(raw.day) || fromDate?.getDate() || 1)));
  const hour = Math.max(0, Math.min(23, Math.floor(Number.isFinite(Number(raw.hour)) ? Number(raw.hour) : (fromDate?.getHours() ?? 7))));
  const minute = Math.max(0, Math.min(59, Math.floor(Number.isFinite(Number(raw.minute)) ? Number(raw.minute) : (fromDate?.getMinutes() ?? 30))));

  const computedTarget = Number.isFinite(rawTarget)
    ? Math.floor(rawTarget)
    : Date.UTC(year, month - 1, day, hour - 7, minute, 0);

  const rawId = String(raw.id || `evt-${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}-${fallbackIdx}`)
    .replace(/[^A-Za-z0-9_-]/g, '')
    .slice(0, 64);

  return {
    id: rawId || `evt-${fallbackIdx + 1}`,
    title,
    year,
    month,
    day,
    hour,
    minute,
    targetMs: computedTarget
  };
}

export function sanitizeCalendarPayload(raw, now = Date.now()) {
  if (!raw || typeof raw !== 'object') {
    throw Error('Dữ liệu lịch sự kiện không hợp lệ.');
  }
  const rawList = Array.isArray(raw.events) ? raw.events : [];
  const seenIds = new Set();
  const events = [];
  for (let i = 0; i < rawList.length && events.length < MAX_CALENDAR_EVENTS; i++) {
    const clean = sanitizeCalendarEvent(rawList[i], i);
    if (!clean) continue;
    if (seenIds.has(clean.id)) clean.id = `${clean.id}-${i}`;
    seenIds.add(clean.id);
    events.push(clean);
  }
  if (!events.length) {
    throw Error('Lịch cần có ít nhất 1 sự kiện hợp lệ.');
  }

  const requestedActive = typeof raw.activeEventId === 'string' ? raw.activeEventId.trim() : '';
  const activeEventId = events.some((e) => e.id === requestedActive) ? requestedActive : events[0].id;

  const rawUnits = Array.isArray(raw.enabledUnits) ? raw.enabledUnits : COUNTDOWN_UNITS;
  const enabledUnits = COUNTDOWN_UNITS.filter((u) => rawUnits.includes(u));
  const finalUnits = enabledUnits.length ? enabledUnits : [...COUNTDOWN_UNITS];

  const clientUpdatedAt = Number(raw.updatedAt);
  const updatedAt = Number.isFinite(clientUpdatedAt) && clientUpdatedAt > 0
    ? Math.min(Math.floor(clientUpdatedAt), now + 60_000)
    : now;

  return {
    events,
    activeEventId,
    enabledUnits: finalUnits,
    updatedAt
  };
}

/**
 * Reconcile local device calendar state with server account state.
 * Server wins whenever it is equal or newer; local wins only when strictly newer
 * or when server has no saved calendar yet and the device has custom local events.
 */
export function reconcileCalendarState(localState, serverState) {
  const localTs = Math.max(0, Math.floor(Number(localState?.updatedAt) || 0));
  const serverTs = Math.max(0, Math.floor(Number(serverState?.updatedAt) || 0));
  const hasServer = Boolean(serverState && Array.isArray(serverState.events) && serverState.events.length > 0 && serverTs > 0);
  const hasLocal = Boolean(localState && Array.isArray(localState.events) && localState.events.length > 0);

  if (!hasServer) {
    if (hasLocal) {
      return { source: 'local', state: localState, shouldPush: true };
    }
    return { source: 'none', state: null, shouldPush: false };
  }

  if (hasLocal && localTs > serverTs) {
    return { source: 'local', state: localState, shouldPush: true };
  }

  return { source: 'server', state: serverState, shouldPush: false };
}
