import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-auth.js';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  orderBy,
  serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js';

export const BOOTSTRAP_SUPER_ADMIN_EMAIL = 'jishnuk100@gmail.com';

export const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

export const POWER_KEYS = [
  'editContent',
  'editStyles',
  'manageImages',
  'editCss',
  'manageUsers',
  'publishLive',
];

export const BUILTIN_ROLES = {
  super_admin: {
    label: 'Super Admin',
    description: 'Unrestricted access to all visual controls, CSS snippets, media, publishing, and user roles.',
    powers: {
      editContent: true,
      editStyles: true,
      manageImages: true,
      editCss: true,
      manageUsers: true,
      publishLive: true,
    },
  },
  admin: {
    label: 'Site Manager',
    description: 'Full content, design, image, CSS, and live publishing access (cannot grant Super Admin).',
    powers: {
      editContent: true,
      editStyles: true,
      manageImages: true,
      editCss: true,
      manageUsers: true,
      publishLive: true,
    },
  },
  editor: {
    label: 'Content Editor',
    description: 'Click-and-edit copy, headings, links, SEO text, and insert content blocks.',
    powers: {
      editContent: true,
      editStyles: false,
      manageImages: false,
      editCss: false,
      manageUsers: false,
      publishLive: false,
    },
  },
  designer: {
    label: 'Design & Media',
    description: 'Customize block typography, colors, spacing, global theme, images, and aspect ratios.',
    powers: {
      editContent: true,
      editStyles: true,
      manageImages: true,
      editCss: false,
      manageUsers: false,
      publishLive: false,
    },
  },
  developer: {
    label: 'CSS Developer',
    description: 'Write, toggle, and manage global or page-scoped custom CSS snippets.',
    powers: {
      editContent: false,
      editStyles: true,
      manageImages: false,
      editCss: true,
      manageUsers: false,
      publishLive: false,
    },
  },
  viewer: {
    label: 'Reviewer (Read-Only)',
    description: 'Preview the visual studio, inspect blocks, and view settings without publishing changes.',
    powers: {
      editContent: false,
      editStyles: false,
      manageImages: false,
      editCss: false,
      manageUsers: false,
      publishLive: false,
    },
  },
};

let initPromise = null;
let cachedAuth = null;
let connectionTested = false;

export async function initCmsFirebase() {
  if (!initPromise) {
    initPromise = (async () => {
      const res = await fetch('/firebase-applet-config.json', { cache: 'no-cache' });
      if (!res.ok) {
        throw new Error('Could not load /firebase-applet-config.json');
      }
      const cfg = await res.json();
      const app = getApps().length ? getApp() : initializeApp(cfg);
      const auth = getAuth(app);
      const db = getFirestore(app, cfg.firestoreDatabaseId);
      const googleProvider = new GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });
      cachedAuth = auth;
      if (!connectionTested && typeof window !== 'undefined') {
        connectionTested = true;
        testConnection(db);
      }
      return { app, auth, db, googleProvider, config: cfg };
    })();
  }
  return initPromise;
}

async function testConnection(db) {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function handleFirestoreError(error, operationType, path) {
  const user = cachedAuth?.currentUser || null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid ?? null,
      email: user?.email ?? null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId ?? null,
      providerInfo:
        user?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function emailToMemberId(email) {
  return String(email || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '_');
}

export function pathToPageId(pathname) {
  let clean = String(pathname || '/')
    .split('?')[0]
    .split('#')[0]
    .replace(/\.html$/i, '')
    .replace(/\/+$/, '');
  if (!clean || clean === '/' || clean === '/index') return 'home';
  clean = clean.replace(/^\/+/, '').replace(/\//g, '__').replace(/[^a-zA-Z0-9_\-]/g, '_');
  return clean.slice(0, 120) || 'home';
}

export function normalizePagePath(pathname) {
  let clean = String(pathname || '/')
    .split('?')[0]
    .split('#')[0]
    .replace(/\.html$/i, '')
    .replace(/\/+$/, '');
  if (!clean || clean === '/index') return '/';
  return clean.startsWith('/') ? clean : `/${clean}`;
}

export function isSafeUrl(raw, allowDataImage = false) {
  const value = String(raw || '').trim();
  if (!value) return false;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  if (value.startsWith('#')) return true;
  if (allowDataImage && /^data:image\/(webp|png|jpeg|jpg|avif|gif);base64,[A-Za-z0-9+/=]+$/i.test(value)) {
    return true;
  }
  try {
    const parsed = new URL(value, window.location.origin);
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function sanitizeCss(raw) {
  return String(raw || '')
    .replace(/<\/style/gi, '')
    .replace(/@import\s+url\(\s*['"]?\s*javascript:/gi, '/* blocked */')
    .slice(0, 30000);
}

export function normalizePowers(raw = {}) {
  const out = {};
  for (const key of POWER_KEYS) {
    out[key] = Boolean(raw[key]);
  }
  return out;
}

export {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  orderBy,
  serverTimestamp,
};
