import { identity, fail, assert } from '../lib/exam-server.js';
import { rtdbGet, rtdbPut } from '../lib/rtdb-rest.js';
import { summarizeStudyStats } from '../shared/study-core.js';
import { isSafeAvatarUrl, resolveEffectiveProfile } from '../shared/user-sync.js';

const CACHE_TTL_MS = 25_000;
let publicCache = null;

function buildBoardRows(sourceMap, now) {
  const rows = [];
  const streakRows = [];
  for (const [uid, s] of Object.entries(sourceMap || {})) {
    if (!s || typeof s !== 'object') continue;
    if (s.sharing !== true) continue;
    const st = summarizeStudyStats(s, now);
    const name = String(s.displayName || 'Người học').slice(0, 80);
    const photoURL = typeof s.photoURL === 'string' && isSafeAvatarUrl(s.photoURL) ? s.photoURL : '';
    rows.push({
      uid,
      name,
      photoURL,
      totalSeconds: st.totalSeconds,
      todaySeconds: st.todaySeconds,
      streak: st.streak,
      bestStreak: st.bestStreak,
      title: st.title
    });
    if (st.streak > 0 || st.totalSeconds > 0) {
      streakRows.push({
        uid,
        name,
        photoURL,
        streak: st.streak,
        bestStreak: st.bestStreak,
        totalSeconds: st.totalSeconds,
        todaySeconds: st.todaySeconds,
        title: st.title
      });
    }
  }
  // Study time leaderboard ranks by 1-day study time (todaySeconds), tie-breaking by totalSeconds
  rows.sort((a, b) => b.todaySeconds - a.todaySeconds || b.totalSeconds - a.totalSeconds || b.streak - a.streak);
  // Streak leaderboard ranks by consecutive days (streak), accompanied by total cumulative study time (totalSeconds)
  streakRows.sort((a, b) => b.streak - a.streak || b.totalSeconds - a.totalSeconds || b.bestStreak - a.bestStreak);
  return { rows: rows.slice(0, 100), streakRows: streakRows.slice(0, 100) };
}

async function backfillMissingAvatars(source) {
  if (!source || typeof source !== 'object') return;
  const missingUids = Object.entries(source)
    .filter(([, s]) => s && typeof s === 'object' && s.sharing === true && !('photoURL' in s))
    .slice(0, 40)
    .map(([uid]) => uid);
  if (!missingUids.length) return;
  await Promise.all(
    missingUids.map(async (uid) => {
      try {
        const prof = await rtdbGet(`users/${uid}/profile`);
        const photo = prof && typeof prof.photoURL === 'string' && isSafeAvatarUrl(prof.photoURL) ? prof.photoURL : '';
        const name = prof && prof.customDisplayName && typeof prof.displayName === 'string' && prof.displayName.trim()
          ? prof.displayName.trim().slice(0, 80)
          : source[uid].displayName;
        source[uid] = { ...source[uid], displayName: name, photoURL: photo };
        await rtdbPut(`leaderboard_public/${uid}`, source[uid]).catch(() => {});
      } catch {}
    })
  );
}

async function loadPublicBoard(now, forceFresh = false) {
  if (!forceFresh && publicCache && now - publicCache.fetchedAt < CACHE_TTL_MS) {
    return publicCache;
  }
  let source = await rtdbGet('leaderboard_public');
  if (!source || typeof source !== 'object' || Object.keys(source).length === 0) {
    // One-time lazy backfill from study_tracking so existing opted-in users remain visible.
    const legacy = (await rtdbGet('study_tracking')) || {};
    const seeded = {};
    for (const [uid, s] of Object.entries(legacy)) {
      if (!s || typeof s !== 'object' || s.sharing !== true) continue;
      seeded[uid] = {
        displayName: String(s.displayName || 'Người học').slice(0, 80),
        ...(typeof s.photoURL === 'string' && isSafeAvatarUrl(s.photoURL) ? { photoURL: s.photoURL } : {}),
        sharing: true,
        totalMs: Math.max(0, Math.floor(Number(s.totalMs) || 0)),
        dayIndex: Number.isInteger(s.dayIndex) ? s.dayIndex : null,
        dailyMs: Math.max(0, Math.floor(Number(s.dailyMs) || Number(s.todayMs) || 0)),
        todayKey: String(s.todayKey || ''),
        todayMs: Math.max(0, Math.floor(Number(s.dailyMs) || Number(s.todayMs) || 0)),
        streak: Math.max(0, Math.floor(Number(s.streak) || 0)),
        bestStreak: Math.max(0, Math.floor(Number(s.bestStreak) || 0)),
        lastStudyDay: Number.isInteger(s.lastStudyDay) ? s.lastStudyDay : null,
        updatedAt: now
      };
    }
    if (Object.keys(seeded).length) {
      await rtdbPut('leaderboard_public', seeded).catch(() => {});
    }
    source = seeded;
  }
  await backfillMissingAvatars(source);
  const built = buildBoardRows(source, now);
  publicCache = { ...built, fetchedAt: now };
  return publicCache;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    assert(req.method === 'GET', 'Method không hợp lệ.', 405);
    const user = await identity(req);
    const now = Date.now();
    const forceFresh = String(req.query?.fresh || '') === '1';
    const [board, myRaw, myProfileRaw] = await Promise.all([
      loadPublicBoard(now, forceFresh),
      rtdbGet(`study_tracking/${user.uid}`),
      rtdbGet(`users/${user.uid}/profile`)
    ]);
    const me = myRaw && typeof myRaw === 'object' ? myRaw : {};
    const myStats = summarizeStudyStats(me, now);
    const myProfile = resolveEffectiveProfile(myProfileRaw, me, user);

    // Ensure the requesting user's own edited name/avatar always appears fresh even within cache TTL.
    const patchSelf = (list) => list.map((row) =>
      row.uid === user.uid
        ? { ...row, name: myProfile.displayName, photoURL: myProfile.photoURL }
        : row
    );
    const rows = patchSelf(board.rows);
    const streakRows = patchSelf(board.streakRows);

    const myStudyIdx = rows.findIndex((r) => r.uid === user.uid);
    const myStreakIdx = streakRows.findIndex((r) => r.uid === user.uid);
    return res.json({
      uid: user.uid,
      rows,
      streakRows,
      myRank: {
        study: myStudyIdx >= 0 ? myStudyIdx + 1 : null,
        streak: myStreakIdx >= 0 ? myStreakIdx + 1 : null
      },
      myStats,
      myProfile
    });
  } catch (err) {
    return fail(res, err);
  }
}
