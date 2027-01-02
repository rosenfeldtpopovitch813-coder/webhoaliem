// Cloudflare Workers + Static Assets entrypoint for HTVVM Studio.
// Routes /api/* directly through the Web-Standard API adapter and delegates all static/SPA routes to env.ASSETS.

import { onRequest } from './functions/api/[[path]].js';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      const rawPath = url.pathname.replace(/^\/api\/?/, '');
      const pathSegments = rawPath ? rawPath.split('/').filter(Boolean) : [];
      return onRequest({
        request,
        env,
        params: { path: pathSegments },
        waitUntil: (promise) => ctx?.waitUntil?.(promise)
      });
    }
    if (env?.ASSETS && typeof env.ASSETS.fetch === 'function') {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not Found', { status: 404 });
  }
};
