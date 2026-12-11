import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { initializeApp } from 'firebase/app';
import {
  browserLocalPersistence,
  browserPopupRedirectResolver,
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  indexedDBLocalPersistence,
  initializeAuth,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

function createPersistentAuth() {
  try {
    return initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(app);
  }
}

export const auth = createPersistentAuth();
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export type GoogleAuthErrorReason =
  | 'CANCELLED'
  | 'POPUP_BLOCKED'
  | 'UNAUTHORIZED_DOMAIN'
  | 'WEBVIEW_BLOCKED'
  | 'NATIVE_CONFIG'
  | 'NETWORK'
  | 'REDIRECT_STARTED'
  | 'UNKNOWN';

export class GoogleAuthFailure extends Error {
  readonly reason: GoogleAuthErrorReason;
  readonly rawCode: string;

  constructor(reason: GoogleAuthErrorReason, rawCode = '', message = '') {
    super(message || reason);
    this.name = 'GoogleAuthFailure';
    this.reason = reason;
    this.rawCode = rawCode;
  }
}

/**
 * Returns true ONLY when running inside a legacy Android WebView without Capacitor native bridge.
 * On Capacitor Android/iOS native builds, `@capacitor-firebase/authentication` handles Google Sign-In
 * via Android Credential Manager instead of WebView OAuth.
 */
export function isAndroidWebViewRuntime(): boolean {
  if (typeof navigator === 'undefined') return false;
  if (Capacitor.isNativePlatform()) return false;
  const ua = navigator.userAgent || '';
  const isAndroid = /Android/i.test(ua);
  const isWebView =
    /; wv\)/i.test(ua) || /\bVersion\/[\d.]+\s+Chrome\/[\d.]+\s+Mobile\b/i.test(ua);
  const win = window as unknown as { cordova?: unknown };
  const isFileOrigin =
    typeof window !== 'undefined' &&
    (window.location.protocol === 'file:' || Boolean(win.cordova));
  return (isAndroid && isWebView) || isFileOrigin;
}

function isInsideIframe(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

function extractRawErrorCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code?: unknown }).code ?? '');
  }
  return '';
}

function mapNativeGoogleAuthError(err: unknown): GoogleAuthFailure {
  if (err instanceof GoogleAuthFailure) return err;
  const code = extractRawErrorCode(err);
  const msg = err instanceof Error ? err.message : String(err);
  const combined = `${code} ${msg}`.toLowerCase();

  if (
    combined.includes('cancel') ||
    combined.includes('abort') ||
    combined.includes('16:') ||
    code === 'auth/user-cancelled' ||
    code === 'auth/popup-closed-by-user'
  ) {
    return new GoogleAuthFailure('CANCELLED', code || 'cancelled', msg);
  }

  if (
    combined.includes('network') ||
    code === 'auth/network-request-failed' ||
    /\b7:\b/.test(combined)
  ) {
    return new GoogleAuthFailure('NETWORK', code || 'network', msg);
  }

  if (
    combined.includes('default_web_client_id') ||
    combined.includes('no credentials available') ||
    combined.includes('nocredentialexception') ||
    combined.includes('developer_error') ||
    combined.includes('developer error') ||
    combined.includes('provider is not enabled') ||
    combined.includes('google-services') ||
    /\b10:\b/.test(combined) ||
    code === 'auth/invalid-credential'
  ) {
    return new GoogleAuthFailure('NATIVE_CONFIG', code || 'native_config', msg);
  }

  return new GoogleAuthFailure('NATIVE_CONFIG', code || 'native_unknown', msg);
}

function mapWebFirebaseAuthError(err: unknown): GoogleAuthFailure {
  if (err instanceof GoogleAuthFailure) return err;
  const code = extractRawErrorCode(err);
  const msg = err instanceof Error ? err.message : String(err);

  if (code === 'auth/popup-closed-by-user' || code === 'auth/user-cancelled') {
    return new GoogleAuthFailure('CANCELLED', code, msg);
  }
  if (code === 'auth/unauthorized-domain') {
    return new GoogleAuthFailure('UNAUTHORIZED_DOMAIN', code, msg);
  }
  if (
    code === 'auth/popup-blocked' ||
    code === 'auth/cancelled-popup-request' ||
    code === 'auth/operation-not-supported-in-this-environment'
  ) {
    return new GoogleAuthFailure(
      isAndroidWebViewRuntime() ? 'WEBVIEW_BLOCKED' : 'POPUP_BLOCKED',
      code,
      msg
    );
  }
  if (code === 'auth/network-request-failed') {
    return new GoogleAuthFailure('NETWORK', code, msg);
  }
  if (/disallowed_useragent|webview/i.test(msg) || isAndroidWebViewRuntime()) {
    return new GoogleAuthFailure('WEBVIEW_BLOCKED', code || 'webview', msg);
  }
  return new GoogleAuthFailure('UNKNOWN', code, msg);
}

export async function consumeAuthRedirectResult(): Promise<User | null> {
  if (Capacitor.isNativePlatform()) {
    return null;
  }
  try {
    const result = await getRedirectResult(auth);
    return result?.user ?? null;
  } catch (err) {
    throw mapWebFirebaseAuthError(err);
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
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

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User> {
  // 1. Native Capacitor (Android / iOS): ALWAYS use native @capacitor-firebase/authentication
  //    via Android Credential Manager (never WebView OAuth), then bridge to Firebase JS SDK.
  if (Capacitor.isNativePlatform()) {
    try {
      const nativeResult = await FirebaseAuthentication.signInWithGoogle({
        skipNativeAuth: true,
        useCredentialManager: true,
      });
      const idToken = nativeResult.credential?.idToken;
      const accessToken = nativeResult.credential?.accessToken;
      if (!idToken) {
        throw new GoogleAuthFailure(
          'NATIVE_CONFIG',
          'missing_id_token',
          'Google Sign-In did not return an ID token.'
        );
      }
      const credential = GoogleAuthProvider.credential(idToken, accessToken);
      const userCred = await signInWithCredential(auth, credential);
      return userCred.user;
    } catch (nativeErr) {
      throw mapNativeGoogleAuthError(nativeErr);
    }
  }

  // 2. Non-Capacitor legacy Android WebView without native bridge
  if (isAndroidWebViewRuntime()) {
    throw new GoogleAuthFailure(
      'WEBVIEW_BLOCKED',
      'webview_no_native_plugin',
      'WebView without native bridge cannot run Google OAuth.'
    );
  }

  // 3. Standard Web Browser (desktop / mobile Chrome / preview iframe)
  try {
    const cred = await signInWithPopup(auth, googleProvider);
    return cred.user;
  } catch (popupErr) {
    const mapped = mapWebFirebaseAuthError(popupErr);
    const canTryRedirect =
      !isInsideIframe() &&
      typeof window !== 'undefined' &&
      (window.location.protocol === 'https:' || window.location.protocol === 'http:') &&
      (mapped.reason === 'POPUP_BLOCKED' ||
        mapped.rawCode === 'auth/operation-not-supported-in-this-environment');

    if (canTryRedirect) {
      await signInWithRedirect(auth, googleProvider);
      throw new GoogleAuthFailure('REDIRECT_STARTED', 'redirect', 'Redirecting to Google');
    }
    throw mapped;
  }
}

export async function signOutUser(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await FirebaseAuthentication.signOut();
    } catch {
      // Ensure Firebase JS SDK session still clears even if native Credential Manager clear fails
    }
  }
  await signOut(auth);
}
