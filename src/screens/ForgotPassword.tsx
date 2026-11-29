import React, { useState } from 'react';
import { ScreenName } from '../types';
import { resetPassword } from '../services/authService';

interface ForgotPasswordProps {
  onNavigate: (screen: ScreenName) => void;
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({ onNavigate }) => {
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
    <div className="flex flex-1 flex-col justify-center bg-white px-5 py-8">
      <h2 className="text-2xl font-bold text-[#2260FF] text-center mb-2">Reset Password</h2>
      <p className="text-sm text-gray-500 text-center mb-6">
        Enter your email to receive a reset link
      </p>

      <form onSubmit={handleResetPassword} className="flex flex-col">
        <label className="text-xs font-medium text-gray-600 mb-1">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="example@example.com"
          className="mb-4 w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2260FF]"
        />

        <button
          type="submit"
          className="w-full rounded-full bg-[#2260FF] py-3 text-sm font-semibold text-white hover:bg-[#1a4fd6] transition-colors cursor-pointer"
        >
          Reset Password
        </button>
      </form>

      {message && (
        <p className="mt-3 text-center text-xs text-[#2260FF] font-medium">{message}</p>
      )}

      <p className="mt-6 text-center text-sm text-gray-500">
        Remembered your password?{' '}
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

export default ForgotPassword;
