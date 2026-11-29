import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ScreenName } from '../types';
import { loginWithGoogle, registerWithEmail } from '../services/authService';

interface CreateAccountProps {
  onNavigate: (screen: ScreenName, params?: Record<string, string>) => void;
}

const COUNTRY_CODES = [
  { code: 'US', callingCode: '1', label: '🇺🇸 US (+1)' },
  { code: 'GB', callingCode: '44', label: '🇬🇧 UK (+44)' },
  { code: 'CA', callingCode: '1', label: '🇨🇦 CA (+1)' },
  { code: 'DE', callingCode: '49', label: '🇩🇪 DE (+49)' },
  { code: 'FR', callingCode: '33', label: '🇫🇷 FR (+33)' },
  { code: 'AE', callingCode: '971', label: '🇦🇪 AE (+971)' },
  { code: 'SA', callingCode: '966', label: '🇸🇦 SA (+966)' },
  { code: 'EG', callingCode: '20', label: '🇪🇬 EG (+20)' },
  { code: 'IN', callingCode: '91', label: '🇮🇳 IN (+91)' },
];

const CreateAccount: React.FC<CreateAccountProps> = ({ onNavigate }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [birthDate, setBirthDate] = useState({ day: '', month: '', year: '' });
  const [countryCode, setCountryCode] = useState('US');
  const [phoneCode, setPhoneCode] = useState('1');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [loading, setLoading] = useState(false);

  const validateFields = () => {
    const newErrors: Record<string, string> = {};
    if (!fullName.trim()) newErrors.fullName = 'Full Name is required';
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) newErrors.email = 'Enter a valid email address';
    if (!password || password.length < 8)
      newErrors.password = 'Password must be at least 8 characters';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!mobileNumber.trim()) newErrors.mobileNumber = 'Enter a valid mobile number';
    if (!birthDate.day || !birthDate.month || !birthDate.year) {
      newErrors.dateOfBirth = 'Date of Birth is required';
    } else {
      const dayNum = Number(birthDate.day);
      const monthNum = Number(birthDate.month);
      const yearNum = Number(birthDate.year);
      const birthDateObj = new Date(`${yearNum}-${String(monthNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`);
      const today = new Date();
      if (Number.isNaN(birthDateObj.getTime()) || birthDateObj >= today) {
        newErrors.dateOfBirth = 'Date of Birth must be in the past';
      }
      if (dayNum <= 0 || dayNum > 31) newErrors.dateOfBirth = 'Invalid day';
      if (monthNum <= 0 || monthNum > 12) newErrors.dateOfBirth = 'Invalid month';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCreateAccount = async () => {
    if (!validateFields()) return;
    setLoading(true);
    setErrors({});
    try {
      await registerWithEmail(email, password, fullName);
      onNavigate('HomeScreen');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/email-already-in-use') {
        setErrors({ email: 'This email is already registered.' });
      } else if (code === 'auth/invalid-email') {
        setErrors({ email: 'Please provide a valid email address.' });
      } else if (code === 'auth/weak-password') {
        setErrors({ password: 'Password should be stronger.' });
      } else if (code === 'auth/operation-not-allowed') {
        setErrors({
          email:
            'Email/Password sign-up is not enabled in Firebase Console yet. Please sign up with Google below or enable Email/Password in Authentication > Sign-in method.',
        });
      } else {
        setErrors({ email: 'An unexpected error occurred. Please try again.' });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      onNavigate('HomeScreen');
    } catch {
      setErrors((prev) => ({ ...prev, google: 'Google Sign-In failed. Please try again.' }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F7FA] px-5 py-6">
      <h2 className="text-[26px] font-bold text-[#2260FF] text-center mb-4">
        Create New Account
      </h2>

      {/* Full Name */}
      <div className="mb-3">
        <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => {
            setFullName(e.target.value);
            setErrors((p) => ({ ...p, fullName: '' }));
          }}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2260FF] ${
            errors.fullName ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
      </div>

      {/* Email */}
      <div className="mb-3">
        <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErrors((p) => ({ ...p, email: '' }));
          }}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2260FF] ${
            errors.email ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
      </div>

      {/* Password */}
      <div className="mb-3">
        <label className="block text-xs font-medium text-gray-600 mb-1">Password</label>
        <div className="relative">
          <input
            type={secureTextEntry ? 'password' : 'text'}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setErrors((p) => ({ ...p, password: '' }));
            }}
            className={`w-full rounded-lg border bg-white px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-[#2260FF] ${
              errors.password ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <button
            type="button"
            onClick={() => setSecureTextEntry(!secureTextEntry)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer"
          >
            {secureTextEntry ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
      </div>

      {/* Confirm Password */}
      <div className="mb-3">
        <label className="block text-xs font-medium text-gray-600 mb-1">Confirm Password</label>
        <input
          type={secureTextEntry ? 'password' : 'text'}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            setErrors((p) => ({ ...p, confirmPassword: '' }));
          }}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2260FF] ${
            errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {errors.confirmPassword && (
          <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
        )}
      </div>

      {/* Mobile Number with Country Picker */}
      <div className="mb-3">
        <label className="block text-xs font-medium text-gray-600 mb-1">Mobile Number</label>
        <div className="flex items-center gap-2 rounded-xl border border-[#D1D1D1] bg-[#F5F7FA] p-1.5">
          <select
            value={countryCode}
            onChange={(e) => {
              const selected = COUNTRY_CODES.find((c) => c.code === e.target.value);
              if (selected) {
                setCountryCode(selected.code);
                setPhoneCode(selected.callingCode);
              }
            }}
            className="rounded-lg bg-white px-2 py-1.5 text-xs font-medium text-gray-700 border border-gray-200 outline-none"
          >
            {COUNTRY_CODES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.label}
              </option>
            ))}
          </select>
          <span className="text-base font-bold text-[#2260FF]">+{phoneCode}</span>
          <input
            type="tel"
            value={mobileNumber}
            onChange={(e) => {
              setMobileNumber(e.target.value);
              setErrors((p) => ({ ...p, mobileNumber: '' }));
            }}
            placeholder="Phone Number"
            className="flex-1 rounded-xl border border-[#D1D1D1] bg-[#D5E9FF] px-3 py-1.5 text-sm text-[#333] outline-none focus:border-[#2260FF]"
          />
        </div>
        {errors.mobileNumber && <p className="mt-1 text-xs text-red-600">{errors.mobileNumber}</p>}
      </div>

      {/* Date of Birth */}
      <div className="mb-4">
        <label className="block text-xs font-medium text-gray-600 mb-1">Date of Birth</label>
        <div className="grid grid-cols-3 gap-2">
          <input
            type="number"
            placeholder="Day"
            value={birthDate.day}
            onChange={(e) => setBirthDate({ ...birthDate, day: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#2260FF]"
          />
          <input
            type="number"
            placeholder="Month"
            value={birthDate.month}
            onChange={(e) => setBirthDate({ ...birthDate, month: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#2260FF]"
          />
          <input
            type="number"
            placeholder="Year"
            value={birthDate.year}
            onChange={(e) => setBirthDate({ ...birthDate, year: e.target.value })}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#2260FF]"
          />
        </div>
        {errors.dateOfBirth && <p className="mt-1 text-xs text-red-600">{errors.dateOfBirth}</p>}
      </div>

      {/* Sign Up Button */}
      <button
        type="button"
        onClick={handleCreateAccount}
        disabled={loading}
        className="w-full rounded-full bg-[#2260FF] py-3 text-sm font-semibold text-white shadow-md hover:bg-[#1a4fd6] disabled:opacity-60 transition-colors mb-3 cursor-pointer"
      >
        {loading ? 'Creating Account...' : 'Sign Up'}
      </button>

      {/* Fill Additional Details */}
      <button
        type="button"
        onClick={() => onNavigate('UserDataScreen', { email, fullName })}
        className="w-full rounded-full bg-[#2260FF] py-3 text-sm font-semibold text-white shadow-md hover:bg-[#1a4fd6] transition-colors mb-5 cursor-pointer"
      >
        Fill Additional Details
      </button>

      {errors.google && <p className="mb-2 text-center text-xs text-red-600">{errors.google}</p>}

      <p className="text-center text-sm text-gray-500 mb-3">or sign up with</p>
      <div className="flex justify-center mb-5">
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9BBFFF] text-white font-bold text-lg shadow-sm hover:bg-[#82aeff] transition-colors cursor-pointer"
        >
          G
        </button>
      </div>

      <p className="text-center text-xs text-gray-500">
        Already have an account?{' '}
        <button
          type="button"
          onClick={() => onNavigate('LoginScreen')}
          className="text-[#2260FF] font-bold hover:underline cursor-pointer"
        >
          Log in
        </button>
      </p>
    </div>
  );
};

export default CreateAccount;
