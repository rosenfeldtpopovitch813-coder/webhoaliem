// Lightweight Web-Standard Firebase Admin facade (Cloudflare Pages Functions + Node/Vercel compatible).
// Replaces heavy firebase-admin SDK with pure Web Crypto JWT verification & REST RTDB calls.

import {
  verifyFirebaseIdToken,
  firebaseAdminConfiguration,
  readDatabaseUrl,
  readServiceAccount
} from './firebase-web.js';
import { createRestDatabase } from './rtdb-rest.js';

export function adminAuth() {
  return {
    verifyIdToken(token) {
      return verifyFirebaseIdToken(token);
    }
  };
}

export function adminDatabase() {
  const databaseURL = readDatabaseUrl();
  if (!databaseURL) {
    throw Object.assign(
      Error('Thiếu FIREBASE_DATABASE_URL. Hãy sao chép URL trong Firebase Console → Realtime Database → Data rồi thêm vào Environment Variables.'),
      { status: 500, code: 'FIREBASE_DATABASE_URL_MISSING' }
    );
  }
  // Ensure credentials are configured early with clear diagnostics
  readServiceAccount();
  return createRestDatabase();
}

export { firebaseAdminConfiguration };
