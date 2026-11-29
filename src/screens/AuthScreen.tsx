import React from 'react';
import { ArrowRight, Calendar, MessageSquare, Shield } from 'lucide-react';
import { ScreenName } from '../types';
import AuthSplitLayout from '../components/AuthSplitLayout';

interface AuthScreenProps {
  onNavigate: (screen: ScreenName) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onNavigate }) => {
  return (
    <AuthSplitLayout>
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EFF4FF] p-2">
            <img src="/logo.png" alt="Dr. GPT Logo" className="h-full w-full object-contain" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Welcome to Dr. GPT
            </h1>
            <p className="text-sm text-slate-500">Clinical advice & personal health records</p>
          </div>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-slate-600">
          Sign in to sync your appointments, health intake, and consultations across devices, or
          explore the care portal right away as a guest.
        </p>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => onNavigate('LoginScreen')}
            className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] cursor-pointer"
          >
            <span>Log In to Account</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('CreateAccount')}
            className="flex w-full min-h-[48px] items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 cursor-pointer"
          >
            Create New Account
          </button>
        </div>

        <div className="my-6 border-t border-slate-200/80 pt-5">
          <button
            type="button"
            onClick={() => onNavigate('HomeScreen')}
            className="flex w-full min-h-[44px] items-center justify-center rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200/70 hover:text-slate-900 cursor-pointer"
          >
            Proceed Without an Account
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 border-t border-slate-100 pt-5 text-xs text-slate-500">
          <div className="flex flex-col gap-1">
            <MessageSquare className="h-4 w-4 text-[#2260FF]" />
            <span className="font-medium text-slate-700">24/7 Consult</span>
          </div>
          <div className="flex flex-col gap-1">
            <Calendar className="h-4 w-4 text-[#2260FF]" />
            <span className="font-medium text-slate-700">Visit Planner</span>
          </div>
          <div className="flex flex-col gap-1">
            <Shield className="h-4 w-4 text-[#2260FF]" />
            <span className="font-medium text-slate-700">Cloud Sync</span>
          </div>
        </div>
      </div>
    </AuthSplitLayout>
  );
};

export default AuthScreen;
