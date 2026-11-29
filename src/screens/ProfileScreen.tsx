import React, { useEffect, useRef, useState } from 'react';
import { Camera, User } from 'lucide-react';
import { doc, onSnapshot, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ProfileInfo, ScreenName } from '../types';
import { deleteCurrentAccount, loginWithGoogle } from '../services/authService';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface ProfileScreenProps {
  onNavigate: (screen: ScreenName) => void;
}

const STORAGE_KEY = 'drgpt_profile_info';

const defaultProfile: ProfileInfo = {
  name: 'Jane Doe',
  gender: 'Female',
  dateOfBirth: '1990-01-01',
  email: 'jane.doe@example.com',
  phone: '+123 456 7890',
  height: '170 cm',
  weight: '65 kg',
  smokes: false,
  drinksAlcohol: false,
  avatar: '',
  userId: '123456',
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

const ProfileScreen: React.FC<ProfileScreenProps> = ({ onNavigate }) => {
  const { user, authReady, ensureUserProfile } = useFirebase();
  const useFirestore = Boolean(authReady && user && user.emailVerified);

  const [isEditing, setIsEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [profileInfo, setProfileInfo] = useState<ProfileInfo>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : defaultProfile;
    } catch {
      return defaultProfile;
    }
  });

  useEffect(() => {
    if (!useFirestore || !user) return;
    const userPath = `users/${user.uid}`;
    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid),
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setProfileInfo((prev) => ({
            ...prev,
            name: String(data.name || user.displayName || prev.name),
            gender: String(data.gender ?? prev.gender),
            dateOfBirth: String(data.dateOfBirth ?? prev.dateOfBirth),
            email: String(data.email || user.email || prev.email),
            phone: String(data.phone ?? prev.phone),
            height: String(data.height ?? prev.height),
            weight: String(data.weight ?? prev.weight),
            smokes: Boolean(data.smokes),
            drinksAlcohol: Boolean(data.drinksAlcohol),
            avatar: String(data.avatar || user.photoURL || ''),
          }));
        }
      },
      (err) => {
        handleFirestoreError(err, OperationType.GET, userPath);
      }
    );

    return () => unsubscribe();
  }, [useFirestore, user]);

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
      } else {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(profileInfo));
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

  const personalFields: Array<{ key: keyof ProfileInfo; label: string; maxLength: number }> = [
    { key: 'name', label: 'name', maxLength: 120 },
    { key: 'gender', label: 'gender', maxLength: 32 },
    { key: 'dateOfBirth', label: 'date Of Birth', maxLength: 32 },
    { key: 'email', label: 'email', maxLength: 200 },
    { key: 'phone', label: 'phone', maxLength: 40 },
    { key: 'height', label: 'height', maxLength: 32 },
    { key: 'weight', label: 'weight', maxLength: 32 },
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-white p-5">
      {/* Avatar */}
      <div className="flex justify-center">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#E8F0FE] overflow-hidden">
          {profileInfo.avatar ? (
            <img
              src={profileInfo.avatar}
              alt="Profile Avatar"
              className="h-full w-full object-cover"
            />
          ) : (
            <User className="h-12 w-12 text-[#2260FF]" />
          )}
          {isEditing && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload avatar"
              className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-[#ddd] text-gray-800 shadow cursor-pointer"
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
      </div>

      {authReady && !useFirestore && (
        <div className="mt-4 flex items-center justify-between rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-xs text-[#2260FF]">
          <span>Sign in to sync profile to Firebase</span>
          <button
            type="button"
            onClick={() => loginWithGoogle().catch(() => {})}
            className="ml-2 shrink-0 rounded-full bg-[#2260FF] px-3 py-1 font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
          >
            Sign In
          </button>
        </div>
      )}

      {statusMessage && (
        <div className="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-center text-xs text-[#2260FF]">
          {statusMessage}
        </div>
      )}

      {/* Personal Information */}
      <div className="mt-5">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Personal Information</h2>
        {personalFields.map(({ key, label, maxLength }) => (
          <div key={key} className="mb-3">
            <label className="block text-xs font-bold capitalize text-[#333]">{label}</label>
            <input
              type="text"
              maxLength={maxLength}
              disabled={!isEditing}
              value={String(profileInfo[key])}
              onChange={(e) => handleInputChange(key, e.target.value)}
              className="mt-1 w-full border-b border-gray-300 pb-1.5 text-sm text-gray-800 disabled:bg-transparent disabled:text-gray-600 outline-none focus:border-[#2260FF]"
            />
          </div>
        ))}

        <div className="flex items-center justify-between py-2">
          <span className="text-sm font-bold text-[#333]">Smokes?</span>
          <input
            type="checkbox"
            disabled={!isEditing}
            checked={profileInfo.smokes}
            onChange={(e) => handleInputChange('smokes', e.target.checked)}
            className="h-4 w-4 accent-[#2260FF]"
          />
        </div>

        <div className="flex items-center justify-between py-2">
          <span className="text-sm font-bold text-[#333]">Drinks Alcohol?</span>
          <input
            type="checkbox"
            disabled={!isEditing}
            checked={profileInfo.drinksAlcohol}
            onChange={(e) => handleInputChange('drinksAlcohol', e.target.checked)}
            className="h-4 w-4 accent-[#2260FF]"
          />
        </div>
      </div>

      <div className="mt-6 space-y-2.5">
        <button
          type="button"
          onClick={handleToggleEdit}
          className="w-full rounded-full bg-[#2260FF] py-3 text-sm font-semibold text-white hover:bg-[#1a4fd6] transition-colors cursor-pointer"
        >
          {isEditing ? 'Save Changes' : 'Edit Profile'}
        </button>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="w-full rounded-full bg-[#FF5733] py-3 text-sm font-semibold text-white hover:bg-[#e54925] transition-colors cursor-pointer"
        >
          Delete Account
        </button>
      </div>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Account</h3>
            <p className="text-sm text-gray-600 mb-4">
              Are you sure you want to delete your account? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-4 py-2 text-sm font-medium text-gray-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="rounded-lg bg-[#FF5733] px-4 py-2 text-sm font-medium text-white cursor-pointer"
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
