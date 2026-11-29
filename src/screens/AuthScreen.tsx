import React from 'react';
import { ScreenName } from '../types';

interface AuthScreenProps {
  onNavigate: (screen: ScreenName) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-1 flex-col items-center justify-center bg-white px-6 py-10 min-h-screen">
      <div className="flex flex-col items-center mb-12 mt-8">
        <img
          src="/logo.png"
          alt="Dr. GPT Logo"
          className="h-[150px] w-[150px] object-contain mb-5"
        />
        <h1 className="text-[32px] font-bold text-[#2260FF] text-center leading-tight">
          Mobile Health Care App
        </h1>
        <p className="text-sm text-[#2260FF] text-center mt-4">
          Health Advice Application
        </p>
      </div>

      <p className="text-xs text-[#070707] text-center mb-8 max-w-xs leading-relaxed">
        Your personal healthcare companion for health advice, appointment scheduling, prescriptions, and lab results.
      </p>

      <button
        type="button"
        onClick={() => onNavigate('LoginScreen')}
        className="w-4/5 rounded-full bg-[#2260FF] py-3 text-base font-bold text-white shadow-sm hover:bg-[#1a4fd6] transition-colors mb-4 cursor-pointer"
      >
        Log In
      </button>

      <button
        type="button"
        onClick={() => onNavigate('CreateAccount')}
        className="w-4/5 rounded-full bg-[#9BBFFF] py-3 text-base font-bold text-white shadow-sm hover:bg-[#82aeff] transition-colors mb-4 cursor-pointer"
      >
        Sign Up
      </button>

      <button
        type="button"
        onClick={() => onNavigate('HomeScreen')}
        className="mt-2 text-sm font-semibold text-[#2260FF] hover:underline cursor-pointer"
      >
        Proceed Without an account
      </button>
    </div>
  );
};

export default AuthScreen;
