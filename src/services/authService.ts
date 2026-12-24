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
import { ensureUserProfileDoc, savePendingSignupProfile } from '../context/FirebaseContext';

export interface SignupProfileDetails {
  phone?: string;
  dateOfBirth?: string;
}

export async function loginWithEmail(email: string, password: string): Promise<void> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  if (cred.user.emailVerified) {
    await ensureUserProfileDoc(cred.user);
  }
}

export async function registerWithEmail(
  email: string,
  password: string,
  fullName?: string,
  extra?: SignupProfileDetails
): Promise<void> {
  const trimmedEmail = email.trim();
  const trimmedName = fullName?.trim() || '';
  const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
  if (trimmedName) {
    await updateProfile(cred.user, { displayName: trimmedName });
  }
  savePendingSignupProfile(cred.user.uid, {
    name: trimmedName || cred.user.displayName || '',
    email: trimmedEmail,
    phone: extra?.phone?.trim() || '',
    dateOfBirth: extra?.dateOfBirth?.trim() || '',
  });
  await sendEmailVerification(cred.user);
}

export async function resendVerificationEmail(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('No user is currently logged in.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function loginWithGoogle(extra?: SignupProfileDetails): Promise<void> {
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  if (extra?.phone?.trim() || extra?.dateOfBirth?.trim()) {
    savePendingSignupProfile(cred.user.uid, {
      name: cred.user.displayName || '',
      email: cred.user.email || '',
      phone: extra.phone?.trim() || '',
      dateOfBirth: extra.dateOfBirth?.trim() || '',
      avatar: cred.user.photoURL || '',
    });
  }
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
