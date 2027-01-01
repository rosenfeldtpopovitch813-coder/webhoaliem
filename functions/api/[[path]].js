// Universal Cloudflare Pages Functions catch-all router for /api/*
// Adapts Web Standard (Request -> Response) cleanly to all 11 HTVVM API handlers.

import admissionsHandler from '../../api/admissions.js';
import aiTutorHandler from '../../api/ai-tutor.js';
import arenaHandler from '../../api/arena.js';
import authTokenHandler from '../../api/auth-token.js';
import diagnosticsFirebaseHandler from '../../api/diagnostics/firebase.js';
import examHandler from '../../api/exam.js';
import leaderboardsHandler from '../../api/leaderboards.js';
import libraryHandler from '../../api/library.js';
import profileHandler from '../../api/profile.js';
import studyTrackerHandler from '../../api/study-tracker.js';
import timeHandler from '../../api/time.js';

const ROUTES = {
  admissions: admissionsHandler,
  'ai-tutor': aiTutorHandler,
  arena: arenaHandler,
  'auth-token': authTokenHandler,
  'diagnostics/firebase': diagnosticsFirebaseHandler,
  exam: examHandler,
  leaderboards: leaderboardsHandler,
  library: libraryHandler,
  profile: profileHandler,
  'study-tracker': studyTrackerHandler,
  time: timeHandler
};

function syncRuntimeEnv(cfEnv) {
  if (!cfEnv || typeof cfEnv !== 'object') return;
  globalThis.__HTVVM_ENV = cfEnv;
  if (typeof process !== 'undefined' && process.env) {
    for (const [key, val] of Object.entries(cfEnv)) {
      if (typeof val === 'string') {
        try { process.env[key] = val; } catch {}
      }
    }
  }
}

export async function onRequest(context) {
  const { request, env, params } = context;
  syncRuntimeEnv(env);

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const rawPath = Array.isArray(params?.path) ? params.path.join('/') : String(params?.path || '');
  const routeKey = rawPath.replace(/^\/+|\/+$/g, '');
  const handler = ROUTES[routeKey];
  if (!handler) {
    return new Response(JSON.stringify({ error: 'API_NOT_FOUND' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }

  const url = new URL(request.url);
  const query = {};
  for (const [k, v] of url.searchParams.entries()) {
    query[k] = v;
  }

  const headers = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });
  const clientIp = headers['cf-connecting-ip'] || headers['x-forwarded-for'] || 'unknown';
  if (!headers['x-forwarded-for']) headers['x-forwarded-for'] = clientIp;

  let body = undefined;
  if (!['GET', 'HEAD'].includes(request.method.toUpperCase())) {
    const ct = headers['content-type'] || '';
    const text = await request.text();
    if (text) {
      if (ct.includes('application/json') || text.trim().startsWith('{') || text.trim().startsWith('[')) {
        try { body = JSON.parse(text); } catch { body = {}; }
      } else {
        body = text;
      }
    } else {
      body = {};
    }
  }

  const req = {
    method: request.method.toUpperCase(),
    headers,
    query,
    body,
    socket: { remoteAddress: clientIp }
  };

  let statusCode = 200;
  const outHeaders = new Headers();
  let responseObj = null;

  const finalize = (payload, defaultContentType = '') => {
    if (responseObj) return responseObj;
    if (defaultContentType && !outHeaders.has('Content-Type')) {
      outHeaders.set('Content-Type', defaultContentType);
    }
    responseObj = new Response(payload, { status: statusCode, headers: outHeaders });
    return responseObj;
  };

  const res = {
    setHeader(name, value) {
      outHeaders.set(String(name), String(value));
      return res;
    },
    status(code) {
      statusCode = Number(code) || 200;
      return res;
    },
    json(data) {
      return finalize(JSON.stringify(data), 'application/json; charset=utf-8');
    },
    send(payload) {
      if (payload === null || payload === undefined) {
        return finalize(null);
      }
      if (payload instanceof Uint8Array || payload instanceof ArrayBuffer) {
        return finalize(payload, 'application/octet-stream');
      }
      if (typeof payload === 'object') {
        return finalize(JSON.stringify(payload), 'application/json; charset=utf-8');
      }
      return finalize(String(payload), 'text/plain; charset=utf-8');
    },
    end(payload = null) {
      return finalize(payload);
    }
  };

  try {
    await handler(req, res);
    return responseObj || new Response(null, { status: statusCode, headers: outHeaders });
  } catch (err) {
    console.error('Cloudflare API adapter unhandled error:', routeKey, err?.message || err);
    return new Response(JSON.stringify({ error: 'Lỗi xử lý máy chủ API.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
    });
  }
}
