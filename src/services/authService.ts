import { initializeApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut as firebaseSignOut,
  deleteUser,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || '',
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
  } catch (err) {
    console.warn('Firebase initialization skipped, using local auth store:', err);
  }
}

interface StoredAccount {
  email: string;
  password: string;
  fullName: string;
}

const ACCOUNTS_KEY = 'drgpt_local_accounts';
const CURRENT_USER_KEY = 'drgpt_current_user';

function getStoredAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage errors
  }
}

export function getCurrentUserEmail(): string | null {
  if (auth?.currentUser?.email) {
    return auth.currentUser.email;
  }
  try {
    return localStorage.getItem(CURRENT_USER_KEY);
  } catch {
    return null;
  }
}

export async function loginWithEmail(email: string, password: string): Promise<void> {
  if (auth) {
    await signInWithEmailAndPassword(auth, email, password);
    localStorage.setItem(CURRENT_USER_KEY, email);
    return;
  }

  const accounts = getStoredAccounts();
  const existing = accounts.find((a) => a.email.toLowerCase() === email.toLowerCase());
  if (existing && existing.password !== password) {
    const err = new Error('Incorrect password. Please try again.') as Error & { code?: string };
    err.code = 'auth/wrong-password';
    throw err;
  }
  if (!existing) {
    // Allow demo login if email format is valid when Firebase is not configured
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      const err = new Error('Please enter a valid email address.') as Error & { code?: string };
      err.code = 'auth/invalid-email';
      throw err;
    }
    saveStoredAccounts([...accounts, { email, password, fullName: email.split('@')[0] }]);
  }
  localStorage.setItem(CURRENT_USER_KEY, email);
}

export async function registerWithEmail(
  email: string,
  password: string,
  fullName?: string
): Promise<void> {
  if (auth) {
    await createUserWithEmailAndPassword(auth, email, password);
    localStorage.setItem(CURRENT_USER_KEY, email);
    return;
  }

  const accounts = getStoredAccounts();
  if (accounts.some((a) => a.email.toLowerCase() === email.toLowerCase())) {
    const err = new Error('This email is already registered.') as Error & { code?: string };
    err.code = 'auth/email-already-in-use';
    throw err;
  }
  saveStoredAccounts([
    ...accounts,
    { email, password, fullName: fullName || email.split('@')[0] },
  ]);
  localStorage.setItem(CURRENT_USER_KEY, email);
}

export async function loginWithGoogle(): Promise<void> {
  if (auth) {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    if (result.user.email) {
      localStorage.setItem(CURRENT_USER_KEY, result.user.email);
    }
    return;
  }

  localStorage.setItem(CURRENT_USER_KEY, 'john.doe@gmail.com');
}

export async function resetPassword(email: string): Promise<void> {
  if (auth) {
    await sendPasswordResetEmail(auth, email);
    return;
  }
}

export async function logoutUser(): Promise<void> {
  if (auth) {
    await firebaseSignOut(auth);
  }
  localStorage.removeItem(CURRENT_USER_KEY);
}

export async function deleteCurrentAccount(): Promise<void> {
  if (auth?.currentUser) {
    await deleteUser(auth.currentUser);
  }
  const currentEmail = getCurrentUserEmail();
  if (currentEmail) {
    const accounts = getStoredAccounts().filter(
      (a) => a.email.toLowerCase() !== currentEmail.toLowerCase()
    );
    saveStoredAccounts(accounts);
  }
  localStorage.removeItem(CURRENT_USER_KEY);
}
