import {
  createUserWithEmailAndPassword,
  deleteUser,
  GoogleAuthProvider,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import { ensureUserProfileDoc } from '../context/FirebaseContext';

export async function loginWithEmail(email: string, password: string): Promise<void> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  if (cred.user.emailVerified) {
    await ensureUserProfileDoc(cred.user);
  }
}

export async function registerWithEmail(
  email: string,
  password: string,
  fullName?: string
): Promise<void> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (fullName) {
    await updateProfile(cred.user, { displayName: fullName });
  }
  await sendEmailVerification(cred.user);
}

export async function loginWithGoogle(): Promise<void> {
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  await ensureUserProfileDoc(cred.user);
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function deleteCurrentAccount(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('No user is currently logged in.');
  }
  await deleteUser(auth.currentUser);
}
