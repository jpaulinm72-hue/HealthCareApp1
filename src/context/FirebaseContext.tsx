import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

export const PROFILE_STORAGE_KEY = 'drgpt_profile_info';
const PENDING_PROFILE_PREFIX = 'drgpt_pending_profile_';

export interface PendingSignupProfile {
  name?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  height?: string;
  weight?: string;
  smokes?: boolean;
  drinksAlcohol?: boolean;
  avatar?: string;
}

export function savePendingSignupProfile(uid: string, profile: PendingSignupProfile): void {
  try {
    const existingPending = readPendingSignupProfile(uid) || {};
    const mergedPending: PendingSignupProfile = {
      ...existingPending,
      ...profile,
    };
    localStorage.setItem(`${PENDING_PROFILE_PREFIX}${uid}`, JSON.stringify(mergedPending));

    const existingRaw = localStorage.getItem(PROFILE_STORAGE_KEY);
    const existingLocal = existingRaw ? (JSON.parse(existingRaw) as Record<string, unknown>) : {};
    const matchesCurrent =
      !existingLocal.userId ||
      existingLocal.userId === uid ||
      (profile.email &&
        typeof existingLocal.email === 'string' &&
        existingLocal.email.toLowerCase() === profile.email.toLowerCase());

    const base = matchesCurrent ? existingLocal : {};
    const updatedLocal = {
      ...base,
      userId: uid,
      name: (mergedPending.name || String(base.name || '')).slice(0, 120),
      email: (mergedPending.email || String(base.email || '')).slice(0, 200),
      phone: (mergedPending.phone ?? String(base.phone || '')).slice(0, 40),
      dateOfBirth: (mergedPending.dateOfBirth ?? String(base.dateOfBirth || '')).slice(0, 32),
      gender: (mergedPending.gender ?? String(base.gender || '')).slice(0, 32),
      height: (mergedPending.height ?? String(base.height || '')).slice(0, 32),
      weight: (mergedPending.weight ?? String(base.weight || '')).slice(0, 32),
      smokes:
        typeof mergedPending.smokes === 'boolean' ? mergedPending.smokes : Boolean(base.smokes),
      drinksAlcohol:
        typeof mergedPending.drinksAlcohol === 'boolean'
          ? mergedPending.drinksAlcohol
          : Boolean(base.drinksAlcohol),
      avatar: (mergedPending.avatar ?? String(base.avatar || '')).slice(0, 2048),
    };
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(updatedLocal));
    window.dispatchEvent(new CustomEvent('drgpt-local-sync'));
  } catch {
    // ignore storage errors
  }
}

export function readPendingSignupProfile(uid: string): PendingSignupProfile | null {
  try {
    const raw = localStorage.getItem(`${PENDING_PROFILE_PREFIX}${uid}`);
    if (raw) {
      return JSON.parse(raw) as PendingSignupProfile;
    }
    return null;
  } catch {
    return null;
  }
}

function clearPendingSignupProfile(uid: string): void {
  try {
    localStorage.removeItem(`${PENDING_PROFILE_PREFIX}${uid}`);
  } catch {
    // ignore storage errors
  }
}

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  emailVerified: boolean;
  ensureUserProfile: (currentUser: User) => Promise<void>;
  refreshUser: () => Promise<boolean>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  emailVerified: false,
  ensureUserProfile: async () => {},
  refreshUser: async () => false,
});

export async function ensureUserProfileDoc(currentUser: User): Promise<void> {
  if (!currentUser.emailVerified) return;
  const userPath = `users/${currentUser.uid}`;
  const userRef = doc(db, 'users', currentUser.uid);
  const pending = readPendingSignupProfile(currentUser.uid);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        ownerId: currentUser.uid,
        name: (pending?.name || currentUser.displayName || 'User').slice(0, 120),
        email: (pending?.email || currentUser.email || '').slice(0, 200),
        gender: (pending?.gender || '').slice(0, 32),
        dateOfBirth: (pending?.dateOfBirth || '').slice(0, 32),
        phone: (pending?.phone || '').slice(0, 40),
        height: (pending?.height || '').slice(0, 32),
        weight: (pending?.weight || '').slice(0, 32),
        smokes: Boolean(pending?.smokes),
        drinksAlcohol: Boolean(pending?.drinksAlcohol),
        avatar: (pending?.avatar || currentUser.photoURL || '').slice(0, 2048),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (pending) clearPendingSignupProfile(currentUser.uid);
    } else if (pending) {
      const data = snap.data();
      const patch: Record<string, unknown> = {};
      if ((!data.name || data.name === 'User') && pending.name) {
        patch.name = pending.name.slice(0, 120);
      }
      if (!data.phone && pending.phone) {
        patch.phone = pending.phone.slice(0, 40);
      }
      if (!data.dateOfBirth && pending.dateOfBirth) {
        patch.dateOfBirth = pending.dateOfBirth.slice(0, 32);
      }
      if (!data.gender && pending.gender) {
        patch.gender = pending.gender.slice(0, 32);
      }
      if (!data.height && pending.height) {
        patch.height = pending.height.slice(0, 32);
      }
      if (!data.weight && pending.weight) {
        patch.weight = pending.weight.slice(0, 32);
      }
      if (Object.keys(patch).length > 0) {
        patch.updatedAt = serverTimestamp();
        await updateDoc(userRef, patch);
      }
      clearPendingSignupProfile(currentUser.uid);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      const verified = Boolean(firebaseUser?.emailVerified);
      setEmailVerified(verified);
      setAuthReady(true);
      if (firebaseUser && verified) {
        try {
          await ensureUserProfileDoc(firebaseUser);
        } catch (err) {
          console.error('Failed to ensure user profile doc:', err);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshUser = useCallback(async (): Promise<boolean> => {
    const current = auth.currentUser;
    if (!current) return false;
    await current.reload();
    const verified = Boolean(current.emailVerified);
    if (verified) {
      await current.getIdToken(true);
      await ensureUserProfileDoc(current);
    }
    setUser(current);
    setEmailVerified(verified);
    return verified;
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        emailVerified,
        ensureUserProfile: ensureUserProfileDoc,
        refreshUser,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase() {
  return useContext(FirebaseContext);
}
