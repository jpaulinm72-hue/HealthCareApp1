import React, { useEffect, useRef, useState } from 'react';
import { Camera, LogOut, Trash2, User } from 'lucide-react';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ProfileInfo, ScreenName } from '../types';
import {
  deleteCurrentAccount,
  loginWithGoogle,
  logoutUser,
  resendVerificationEmail,
} from '../services/authService';
import {
  PROFILE_STORAGE_KEY,
  readPendingSignupProfile,
  savePendingSignupProfile,
  useFirebase,
} from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface ProfileScreenProps {
  onNavigate: (screen: ScreenName) => void;
  onLogout?: () => Promise<void> | void;
}

const emptyProfile: ProfileInfo = {
  name: '',
  gender: '',
  dateOfBirth: '',
  email: '',
  phone: '',
  height: '',
  weight: '',
  smokes: false,
  drinksAlcohol: false,
  avatar: '',
  userId: '',
  chronicDiseases: 'None',
  allergies: 'None',
  medications: 'None',
  surgicalHistory: 'None',
  familyHistory: 'None',
  exerciseFrequency: 'Daily',
  dietType: 'Balanced',
  lifestyleNotes: 'No additional notes',
  symptomList: 'None',
};

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onNavigate, onLogout }) => {
  const { user, authReady, emailVerified, ensureUserProfile, refreshUser } = useFirebase();
  const useFirestore = Boolean(authReady && user && emailVerified);

  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [checkingVerification, setCheckingVerification] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profileInfo, setProfileInfo] = useState<ProfileInfo>(() => {
    try {
      const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
      return saved ? { ...emptyProfile, ...JSON.parse(saved) } : emptyProfile;
    } catch {
      return emptyProfile;
    }
  });

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setProfileInfo(emptyProfile);
      return;
    }

    if (!useFirestore) {
      const pending = readPendingSignupProfile(user.uid);
      let matchedLocal: Partial<ProfileInfo> = {};
      try {
        const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<ProfileInfo>;
          const sameUser =
            parsed.userId === user.uid ||
            Boolean(
              parsed.email &&
                user.email &&
                parsed.email.toLowerCase() === user.email.toLowerCase()
            );
          if (sameUser) matchedLocal = parsed;
        }
      } catch {
        // ignore storage errors
      }

      setProfileInfo({
        ...emptyProfile,
        ...matchedLocal,
        userId: user.uid,
        name: pending?.name || matchedLocal.name || user.displayName || '',
        email: pending?.email || matchedLocal.email || user.email || '',
        phone: pending?.phone ?? matchedLocal.phone ?? '',
        dateOfBirth: pending?.dateOfBirth ?? matchedLocal.dateOfBirth ?? '',
        gender: pending?.gender ?? matchedLocal.gender ?? '',
        height: pending?.height ?? matchedLocal.height ?? '',
        weight: pending?.weight ?? matchedLocal.weight ?? '',
        smokes: typeof pending?.smokes === 'boolean' ? pending.smokes : Boolean(matchedLocal.smokes),
        drinksAlcohol:
          typeof pending?.drinksAlcohol === 'boolean'
            ? pending.drinksAlcohol
            : Boolean(matchedLocal.drinksAlcohol),
        avatar: pending?.avatar || matchedLocal.avatar || user.photoURL || '',
      });
      return;
    }

    const userPath = `users/${user.uid}`;
    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setProfileInfo((prev) => ({
            ...prev,
            userId: user.uid,
            name: String(data.name || user.displayName || prev.name || ''),
            gender: String(data.gender ?? ''),
            dateOfBirth: String(data.dateOfBirth ?? ''),
            email: String(data.email || user.email || prev.email || ''),
            phone: String(data.phone ?? ''),
            height: String(data.height ?? ''),
            weight: String(data.weight ?? ''),
            smokes: Boolean(data.smokes),
            drinksAlcohol: Boolean(data.drinksAlcohol),
            avatar: String(data.avatar || user.photoURL || ''),
          }));
        } else {
          setProfileInfo((prev) => ({
            ...prev,
            userId: user.uid,
            name: user.displayName || prev.name || '',
            email: user.email || prev.email || '',
            avatar: user.photoURL || prev.avatar || '',
          }));
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, userPath);
      }
    );

    return () => unsubscribe();
  }, [authReady, useFirestore, user]);

  const handleInputChange = <K extends keyof ProfileInfo>(key: K, value: ProfileInfo[K]) => {
    setProfileInfo((prev) => ({ ...prev, [key]: value }));
  };

  const handleToggleEdit = async () => {
    if (isEditing) {
      if (useFirestore && user) {
        const userPath = `users/${user.uid}`;
        try {
          await ensureUserProfile(user);
          const safeAvatar =
            profileInfo.avatar.length <= 2048 ? profileInfo.avatar : user.photoURL || '';
          await updateDoc(doc(db, 'users', user.uid), {
            name: profileInfo.name.slice(0, 120),
            gender: profileInfo.gender.slice(0, 32),
            dateOfBirth: profileInfo.dateOfBirth.slice(0, 32),
            email: profileInfo.email.slice(0, 200),
            phone: profileInfo.phone.slice(0, 40),
            height: profileInfo.height.slice(0, 32),
            weight: profileInfo.weight.slice(0, 32),
            smokes: Boolean(profileInfo.smokes),
            drinksAlcohol: Boolean(profileInfo.drinksAlcohol),
            avatar: safeAvatar.slice(0, 2048),
            updatedAt: serverTimestamp(),
          });
          setStatusMessage('Profile saved to cloud.');
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, userPath);
        }
      } else if (user) {
        const safeAvatar =
          profileInfo.avatar.length <= 2048 ? profileInfo.avatar : user.photoURL || '';
        savePendingSignupProfile(user.uid, {
          name: profileInfo.name,
          email: profileInfo.email,
          phone: profileInfo.phone,
          dateOfBirth: profileInfo.dateOfBirth,
          gender: profileInfo.gender,
          height: profileInfo.height,
          weight: profileInfo.weight,
          smokes: profileInfo.smokes,
          drinksAlcohol: profileInfo.drinksAlcohol,
          avatar: safeAvatar,
        });
        setStatusMessage('Profile changes saved locally. Verify your email to sync to cloud.');
      } else {
        try {
          localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileInfo));
          window.dispatchEvent(new CustomEvent('drgpt-local-sync'));
          setStatusMessage('Profile changes saved.');
        } catch {
          // ignore
        }
      }
    } else {
      setStatusMessage('');
    }
    setIsEditing(!isEditing);
  };

  const handleResendVerification = async () => {
    try {
      await resendVerificationEmail();
      setStatusMessage('Verification email sent. Please check your inbox and spam folder.');
    } catch {
      setStatusMessage('Could not resend verification email right now. Please try again shortly.');
    }
  };

  const handleCheckVerified = async () => {
    setCheckingVerification(true);
    try {
      const verified = await refreshUser();
      if (verified) {
        setStatusMessage('Email verified! Your profile is now synced to the cloud.');
      } else {
        setStatusMessage('Your email is not verified yet. Click the link in your inbox, then try again.');
      }
    } catch {
      setStatusMessage('Could not refresh verification status. Please try again.');
    } finally {
      setCheckingVerification(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleInputChange('avatar', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteAccount = async () => {
    try {
      await deleteCurrentAccount();
      setConfirmDelete(false);
      onNavigate('LoginScreen');
    } catch {
      setStatusMessage(
        'Failed to delete account. Please sign in again recently before deleting your account.'
      );
      setConfirmDelete(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (onLogout) {
        await onLogout();
      } else {
        await logoutUser();
        onNavigate('LoginScreen');
      }
    } catch {
      setStatusMessage('Failed to log out. Please try again.');
    }
  };

  const personalFields: Array<{
    key: keyof ProfileInfo;
    label: string;
    maxLength: number;
    mono?: boolean;
  }> = [
    { key: 'name', label: 'Full Name', maxLength: 120 },
    { key: 'gender', label: 'Gender', maxLength: 32 },
    { key: 'dateOfBirth', label: 'Date of Birth', maxLength: 32, mono: true },
    { key: 'email', label: 'Email', maxLength: 200 },
    { key: 'phone', label: 'Phone', maxLength: 40, mono: true },
    { key: 'height', label: 'Height', maxLength: 32, mono: true },
    { key: 'weight', label: 'Weight', maxLength: 32, mono: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            My Profile
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage personal details, biometrics, and account preferences
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleEdit}
          className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2260FF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          {isEditing ? 'Save Changes' : 'Edit Profile'}
        </button>
      </div>

      {authReady && user && !emailVerified && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <span>
            Verify your email address ({user.email}) to sync your profile to the cloud. Your signup
            details are saved locally in the meantime.
          </span>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResendVerification}
              className="min-h-[38px] rounded-xl border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 whitespace-nowrap cursor-pointer"
            >
              Resend Email
            </button>
            <button
              type="button"
              onClick={handleCheckVerified}
              disabled={checkingVerification}
              className="min-h-[38px] rounded-xl bg-[#2260FF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1a4fd6] disabled:opacity-60 whitespace-nowrap cursor-pointer"
            >
              {checkingVerification ? 'Checking...' : "I've Verified"}
            </button>
          </div>
        </div>
      )}

      {authReady && !user && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#2260FF]/20 bg-[#EFF4FF] px-4 py-3 text-sm text-slate-700">
          <span>Sign in with Google to sync your profile details across devices.</span>
          <button
            type="button"
            onClick={() => loginWithGoogle().catch(() => {})}
            className="min-h-[40px] self-start sm:self-auto rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a4fd6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign In
          </button>
        </div>
      )}

      {statusMessage && (
        <div className="rounded-xl border border-[#2260FF]/20 bg-[#EFF4FF] px-4 py-3 text-xs font-medium text-[#2260FF]">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Identity Summary Card */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200/90 bg-white p-6 flex flex-col items-center text-center">
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#EFF4FF] overflow-hidden border border-slate-200">
            {profileInfo.avatar ? (
              <img
                src={profileInfo.avatar}
                alt="Profile Avatar"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <User className="h-11 w-11 text-[#2260FF]" />
            )}
            {isEditing && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Upload avatar"
                className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-white shadow cursor-pointer"
              >
                <Camera className="h-4 w-4" />
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
            {profileInfo.name || 'Patient'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">{profileInfo.email}</p>

          <div className="mt-5 w-full grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-left">
            <div>
              <p className="text-[11px] text-slate-400">Height</p>
              <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {profileInfo.height || '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Weight</p>
              <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {profileInfo.weight || '—'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('UserDataScreen')}
            className="mt-5 w-full min-h-[42px] rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors cursor-pointer"
          >
            Update Health Intake
          </button>
        </aside>

        {/* Personal & Lifestyle Form */}
        <section className="lg:col-span-8 rounded-2xl border border-slate-200/90 bg-white p-6 space-y-6">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900 mb-4">
              Personal Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {personalFields.map(({ key, label, maxLength, mono }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">{label}</label>
                  <input
                    type="text"
                    maxLength={maxLength}
                    disabled={!isEditing}
                    value={String(profileInfo[key])}
                    onChange={(e) => handleInputChange(key, e.target.value)}
                    className={`min-h-[44px] w-full rounded-xl border px-3.5 py-2 text-sm outline-none transition-colors ${
                      mono ? 'font-mono tabular-nums' : ''
                    } ${
                      isEditing
                        ? 'border-slate-300 bg-white text-slate-900 focus:border-[#2260FF]'
                        : 'border-slate-200/70 bg-[#F6F8FB] text-slate-700'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200/80 pt-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Lifestyle Indicators
            </h3>
            <label className="flex min-h-[44px] items-center justify-between rounded-xl border border-slate-200/80 px-4 py-2.5 text-sm text-slate-800 cursor-pointer">
              <span className="font-medium">Smokes tobacco</span>
              <input
                type="checkbox"
                disabled={!isEditing}
                checked={profileInfo.smokes}
                onChange={(e) => handleInputChange('smokes', e.target.checked)}
                className="h-4 w-4 accent-[#2260FF]"
              />
            </label>

            <label className="flex min-h-[44px] items-center justify-between rounded-xl border border-slate-200/80 px-4 py-2.5 text-sm text-slate-800 cursor-pointer">
              <span className="font-medium">Drinks alcohol</span>
              <input
                type="checkbox"
                disabled={!isEditing}
                checked={profileInfo.drinksAlcohol}
                onChange={(e) => handleInputChange('drinksAlcohol', e.target.checked)}
                className="h-4 w-4 accent-[#2260FF]"
              />
            </label>
          </div>

          <div className="border-t border-slate-200/80 pt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Log Out</span>
              </button>

              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                <span>Delete Account</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleEdit}
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#2260FF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1a4fd6] transition-colors cursor-pointer"
            >
              {isEditing ? 'Save Changes' : 'Edit Profile'}
            </button>
          </div>
        </section>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <h3 className="font-display text-lg font-semibold text-slate-900 mb-2">
              Delete Account
            </h3>
            <p className="text-sm text-slate-600 mb-5">
              Are you sure you want to delete your account? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[42px] rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="min-h-[42px] rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileScreen;
