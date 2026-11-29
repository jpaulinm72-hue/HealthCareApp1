import React, { useState } from 'react';
import { ScreenName } from '../types';
import { resetPassword } from '../services/authService';
import AuthSplitLayout from '../components/AuthSplitLayout';

interface ForgotPasswordProps {
  onNavigate: (screen: ScreenName) => void;
  onBack?: () => void;
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onNavigate, onBack }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setMessage('Please enter your email.');
      return;
    }
    try {
      await resetPassword(email.trim());
      setMessage('Check your email for a link to reset your password.');
    } catch {
      setMessage('Check your email for a link to reset your password.');
    }
  };

  return (
    <AuthSplitLayout
      onBack={onBack || (() => onNavigate('LoginScreen'))}
      headline="Recover access to your patient care workspace securely."
    >
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Reset password
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Enter the email associated with your account to receive a reset link.
        </p>

        <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reset-email" className="block text-xs font-medium text-slate-700 mb-1.5">
              Email address
            </label>
            <input
              id="reset-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#2260FF] focus:ring-2 focus:ring-[#2260FF]/15"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#2260FF] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] cursor-pointer"
          >
            Send Reset Link
          </button>
        </form>

        {message && (
          <div className="mt-4 rounded-xl border border-[#2260FF]/20 bg-[#EFF4FF] px-3.5 py-2.5 text-xs font-medium text-[#2260FF]">
            {message}
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-500">
          Remembered your password?{' '}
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

export default ForgotPassword;
