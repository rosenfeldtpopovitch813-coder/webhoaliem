import { identity, fail, assert } from '../lib/exam-server.js';
import { rtdbGet, rtdbPut, rtdbTransaction } from '../lib/rtdb-rest.js';
import {
  sanitizeDisplayName,
  sanitizeAvatarUrl,
  sanitizeCalendarPayload,
  resolveEffectiveProfile
} from '../shared/user-sync.js';

const MAX_BODY = 200 * 1024;

async function syncPublicLeaderboardProfile(uid, state, profile) {
  if (!uid || !state || typeof state !== 'object' || state.sharing !== true) return;
  try {
    await rtdbPut(`leaderboard_public/${uid}`, {
      displayName: profile.displayName,
      photoURL: profile.photoURL || '',
      sharing: true,
      totalMs: Math.max(0, Math.floor(Number(state.totalMs) || 0)),
      dayIndex: Number.isInteger(state.dayIndex) ? state.dayIndex : null,
      dailyMs: Math.max(0, Math.floor(Number(state.dailyMs) || Number(state.todayMs) || 0)),
      todayKey: String(state.todayKey || ''),
      todayMs: Math.max(0, Math.floor(Number(state.dailyMs) || Number(state.todayMs) || 0)),
      streak: Math.max(0, Math.floor(Number(state.streak) || 0)),
      bestStreak: Math.max(0, Math.floor(Number(state.bestStreak) || 0)),
      lastStudyDay: Number.isInteger(state.lastStudyDay) ? state.lastStudyDay : null,
      updatedAt: Date.now()
    });
  } catch { /* non-blocking projection sync */ }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, private');
  if (!['GET', 'POST'].includes(req.method)) {
    return res.status(405).json({ error: 'Method không hợp lệ.' });
  }
  try {
    if (req.method === 'POST') {
      const bodyBytes = Buffer.byteLength(JSON.stringify(req.body || {}), 'utf8');
      assert(Number(req.headers['content-length'] || 0) <= MAX_BODY && bodyBytes <= MAX_BODY, 'Dữ liệu gửi lên quá lớn (tối đa 200 KB).', 413);
    }

    const user = await identity(req);
    const uid = user.uid;
    const profilePath = `users/${uid}/profile`;
    const calendarPath = `users/${uid}/calendar`;
    const trackingPath = `study_tracking/${uid}`;

    if (req.method === 'GET') {
      const [profileRaw, trackingRaw, calendarRaw] = await Promise.all([
        rtdbGet(profilePath),
        rtdbGet(trackingPath),
        rtdbGet(calendarPath)
      ]);
      const profile = resolveEffectiveProfile(profileRaw, trackingRaw, user);

      // Lazily populate missing avatar on study_tracking + leaderboard_public so existing opted-in users show avatars on BXH immediately.
      if (profile.photoURL && trackingRaw && typeof trackingRaw === 'object' && !trackingRaw.photoURL) {
        void (async () => {
          try {
            const tx = await rtdbTransaction(trackingPath, (raw) => {
              const cur = raw && typeof raw === 'object' ? raw : {};
              if (cur.photoURL) return cur;
              return { ...cur, photoURL: profile.photoURL };
            });
            await syncPublicLeaderboardProfile(uid, tx.val, profile);
          } catch {}
        })();
      }

      let calendar = null;
      if (calendarRaw && typeof calendarRaw === 'object' && Array.isArray(calendarRaw.events) && calendarRaw.events.length) {
        try {
          calendar = sanitizeCalendarPayload(calendarRaw, Date.now());
        } catch {
          calendar = null;
        }
      }

      return res.json({
        uid,
        profile,
        calendar
      });
    }

    const body = req.body || {};
    const action = String(body.action || '');

    if (action === 'update-profile') {
      const displayName = sanitizeDisplayName(body.displayName);
      let photoURL = '';
      let customAvatar = false;
      if (body.resetAvatarToGoogle === true) {
        photoURL = user.photoURL || '';
        customAvatar = false;
      } else if ('photoURL' in body) {
        photoURL = sanitizeAvatarUrl(body.photoURL);
        customAvatar = Boolean(photoURL !== (user.photoURL || ''));
      } else {
        const existingProf = (await rtdbGet(profilePath)) || {};
        photoURL = typeof existingProf.photoURL === 'string' ? existingProf.photoURL : (user.photoURL || '');
        customAvatar = Boolean(existingProf.customAvatar);
      }

      const now = Date.now();
      const existingProf = (await rtdbGet(profilePath)) || {};
      const nextProfileRecord = {
        ...existingProf,
        displayName,
        customDisplayName: true,
        photoURL,
        customAvatar,
        updatedAt: now
      };
      await rtdbPut(profilePath, nextProfileRecord);

      const txRes = await rtdbTransaction(trackingPath, (raw) => {
        const cur = raw && typeof raw === 'object' ? raw : {};
        return {
          ...cur,
          displayName,
          customDisplayName: true,
          photoURL,
          customAvatar,
          profileUpdatedAt: now
        };
      });

      const resolved = resolveEffectiveProfile(nextProfileRecord, txRes.val, user);
      await syncPublicLeaderboardProfile(uid, txRes.val, resolved);

      return res.json({
        ok: true,
        profile: resolved
      });
    }

    if (action === 'save-calendar') {
      const now = Date.now();
      const clean = sanitizeCalendarPayload({ ...body, updatedAt: now }, now);
      await rtdbPut(calendarPath, clean);
      return res.json({
        ok: true,
        calendar: clean
      });
    }

    assert(false, 'Thao tác không hợp lệ.');
  } catch (err) {
    return fail(res, err);
  }
}
