import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  ensureUserProfile: (currentUser: User) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  authReady: false,
  ensureUserProfile: async () => {},
});

export async function ensureUserProfileDoc(currentUser: User): Promise<void> {
  if (!currentUser.emailVerified) return;
  const userPath = `users/${currentUser.uid}`;
  const userRef = doc(db, 'users', currentUser.uid);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        ownerId: currentUser.uid,
        name: (currentUser.displayName || 'User').slice(0, 120),
        email: (currentUser.email || '').slice(0, 200),
        gender: '',
        dateOfBirth: '',
        phone: '',
        height: '',
        weight: '',
        smokes: false,
        drinksAlcohol: false,
        avatar: (currentUser.photoURL || '').slice(0, 2048),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser && firebaseUser.emailVerified) {
        try {
          await ensureUserProfileDoc(firebaseUser);
        } catch (err) {
          console.error('Failed to ensure user profile doc:', err);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        ensureUserProfile: ensureUserProfileDoc,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export function useFirebase() {
  return useContext(FirebaseContext);
}
