import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import ResilientImage from './ResilientImage';
import heroCareImg from '../assets/images/hero_care_portal_1795973035090.jpg';

interface AuthSplitLayoutProps {
  onBack?: () => void;
  eyebrow?: string;
  headline?: string;
  children: React.ReactNode;
}

const AuthSplitLayout: React.FC<AuthSplitLayoutProps> = ({
  onBack,
  eyebrow = 'Patient Care Portal',
  headline = 'Connected care for consultations, visits, and health records.',
  children,
}) => {
  return (
    <div className="min-h-screen bg-[#F6F8FB] lg:grid lg:grid-cols-12">
      {/* Editorial Clinical Showcase Panel (Desktop) */}
      <div className="relative hidden lg:col-span-5 lg:flex lg:flex-col lg:justify-between overflow-hidden bg-slate-900 p-10 text-white">
        <ResilientImage
          src={heroCareImg}
          alt="Sunlit outpatient medical clinic reception lounge"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/55 to-slate-900/35"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Kimia Health"
            className="h-9 w-9 rounded-xl bg-white/95 p-1 object-contain"
          />
          <span className="font-display text-xl font-bold tracking-tight text-white whitespace-nowrap">
            Kimia Health
          </span>
        </div>

        <div className="relative z-10 max-w-md space-y-4">
          <p className="text-sm font-medium text-blue-200">{eyebrow}</p>
          <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight text-white">
            {headline}
          </h2>
          <div className="flex items-center gap-2.5 pt-2 text-sm text-slate-200">
            <ShieldCheck className="h-4 w-4 shrink-0 text-blue-300" />
            <span>Private patient sync · Appointments · Prescriptions · Lab summaries</span>
          </div>
        </div>
      </div>

      {/* Form / Action Workspace */}
      <div className="flex min-h-screen flex-col lg:col-span-7 bg-[#F6F8FB]">
        <div className="flex items-center justify-between px-5 py-4 lg:px-10 lg:py-6">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl px-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-white hover:text-slate-900 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
          ) : (
            <div className="flex items-center gap-2.5 lg:hidden">
              <img src="/logo.png" alt="Kimia Health" className="h-8 w-8 rounded-lg object-contain" />
              <span className="font-display text-base font-bold text-slate-900">Kimia Health</span>
            </div>
          )}
          <span className="text-xs font-medium text-slate-500">Personal Health Companion</span>
        </div>

        <div className="flex flex-1 items-center justify-center px-5 py-6 lg:px-12">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default AuthSplitLayout;
