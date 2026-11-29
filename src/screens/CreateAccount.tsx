import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ScreenName } from '../types';
import { loginWithGoogle, registerWithEmail } from '../services/authService';
import AuthSplitLayout from '../components/AuthSplitLayout';

interface CreateAccountProps {
  onNavigate: (screen: ScreenName, params?: Record<string, string>) => void;
  onBack?: () => void;
}

const COUNTRY_CODES = [
  { code: 'US', callingCode: '1', label: 'US (+1)' },
  { code: 'GB', callingCode: '44', label: 'UK (+44)' },
  { code: 'CA', callingCode: '1', label: 'CA (+1)' },
  { code: 'DE', callingCode: '49', label: 'DE (+49)' },
  { code: 'FR', callingCode: '33', label: 'FR (+33)' },
  { code: 'AE', callingCode: '971', label: 'AE (+971)' },
  { code: 'SA', callingCode: '966', label: 'SA (+966)' },
  { code: 'EG', callingCode: '20', label: 'EG (+20)' },
  { code: 'IN', callingCode: '91', label: 'IN (+91)' },
];

const CreateAccount: React.FC<CreateAccountProps> = ({ onNavigate, onBack }) => {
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
      const birthDateObj = new Date(
        `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
      );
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
    <AuthSplitLayout
      onBack={onBack || (() => onNavigate('AuthScreen'))}
      headline="Create your patient profile to track visits, intake, and prescriptions."
    >
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Create new account
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Set up your personal care profile in less than a minute.
        </p>

        <div className="mt-5 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setErrors((p) => ({ ...p, fullName: '' }));
              }}
              placeholder="Jane Doe"
              className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF] focus:ring-2 focus:ring-[#2260FF]/15 ${
                errors.fullName ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="name@example.com"
              className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF] focus:ring-2 focus:ring-[#2260FF]/15 ${
                errors.email ? 'border-red-500' : 'border-slate-300'
              }`}
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
              <div className="relative">
                <input
                  type={secureTextEntry ? 'password' : 'text'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="Min 8 chars"
                  className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2 pr-10 text-sm text-slate-900 outline-none focus:border-[#2260FF] ${
                    errors.password ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setSecureTextEntry(!secureTextEntry)}
                  aria-label={secureTextEntry ? 'Show password' : 'Hide password'}
                  className="absolute right-1 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  {secureTextEntry ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Confirm Password
              </label>
              <input
                type={secureTextEntry ? 'password' : 'text'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setErrors((p) => ({ ...p, confirmPassword: '' }));
                }}
                placeholder="Repeat password"
                className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF] ${
                  errors.confirmPassword ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Mobile Number</label>
            <div className="flex items-center gap-2">
              <select
                value={countryCode}
                onChange={(e) => {
                  const selected = COUNTRY_CODES.find((c) => c.code === e.target.value);
                  if (selected) {
                    setCountryCode(selected.code);
                    setPhoneCode(selected.callingCode);
                  }
                }}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-slate-50 px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#2260FF]"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <div className="relative flex-1">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-xs font-medium text-slate-500 tabular-nums">
                  +{phoneCode}
                </span>
                <input
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => {
                    setMobileNumber(e.target.value);
                    setErrors((p) => ({ ...p, mobileNumber: '' }));
                  }}
                  placeholder="555 123 4567"
                  className={`min-h-[44px] w-full rounded-xl border bg-white py-2 pl-12 pr-3.5 font-mono text-sm text-slate-900 tabular-nums outline-none focus:border-[#2260FF] ${
                    errors.mobileNumber ? 'border-red-500' : 'border-slate-300'
                  }`}
                />
              </div>
            </div>
            {errors.mobileNumber && (
              <p className="mt-1 text-xs text-red-600">{errors.mobileNumber}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Date of Birth</label>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                placeholder="Day"
                value={birthDate.day}
                onChange={(e) => setBirthDate({ ...birthDate, day: e.target.value })}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-[#2260FF]"
              />
              <input
                type="number"
                placeholder="Month"
                value={birthDate.month}
                onChange={(e) => setBirthDate({ ...birthDate, month: e.target.value })}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-[#2260FF]"
              />
              <input
                type="number"
                placeholder="Year"
                value={birthDate.year}
                onChange={(e) => setBirthDate({ ...birthDate, year: e.target.value })}
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-[#2260FF]"
              />
            </div>
            {errors.dateOfBirth && (
              <p className="mt-1 text-xs text-red-600">{errors.dateOfBirth}</p>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={handleCreateAccount}
            disabled={loading}
            className="w-full min-h-[48px] rounded-xl bg-[#2260FF] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('UserDataScreen', { email, fullName })}
            className="w-full min-h-[44px] rounded-xl border border-[#2260FF]/25 bg-[#EFF4FF] py-2.5 text-sm font-semibold text-[#2260FF] transition-colors hover:bg-[#E0EAFF] cursor-pointer"
          >
            Fill Health Intake Details
          </button>
        </div>

        {errors.google && (
          <p className="mt-3 text-center text-xs text-red-600">{errors.google}</p>
        )}

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-slate-400">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="flex w-full min-h-[48px] items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Sign Up with Google</span>
        </button>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('LoginScreen')}
            className="font-semibold text-[#2260FF] hover:underline cursor-pointer"
          >
            Log in
          </button>
        </p>
      </div>
    </AuthSplitLayout>
  );
};

export default CreateAccount;
