import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ScreenName } from '../types';
import ResilientImage from '../components/ResilientImage';
import heroCareImg from '../assets/images/hero_care_portal_1795973035090.jpg';

interface WelcomeScreenProps {
  onReplace: (screen: ScreenName) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onReplace }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setVisible(true), 40);
    const navTimer = setTimeout(() => {
      onReplace('AuthScreen');
    }, 1600);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(navTimer);
    };
  }, [onReplace]);

  return (
    <div
      onClick={() => onReplace('AuthScreen')}
      className="relative flex min-h-screen w-full cursor-pointer select-none flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 py-16 text-white"
    >
      <ResilientImage
        src={heroCareImg}
        alt="Modern medical wellness lounge"
        className="absolute inset-0 h-full w-full object-cover opacity-40"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0F172A]/85 via-[#132968]/80 to-[#0F172A]/95"
        aria-hidden="true"
      />

      <div
        className={`relative z-10 flex max-w-lg flex-col items-center text-center transition-all duration-700 ease-settle ${
          visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
        }`}
      >
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-3xl bg-white p-3.5 shadow-xl">
          <img
            src="/logo.png"
            alt="Kimia Health Logo"
            className="h-full w-full object-contain"
          />
        </div>

        <p className="text-sm font-medium text-blue-200 mb-2">Personal Health Companion</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Kimia Health Care Portal
        </h1>
        <p className="mt-3 max-w-sm text-sm sm:text-base leading-relaxed text-slate-200">
          Consultations, appointments, prescriptions, and lab summaries organized in one calm place.
        </p>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onReplace('AuthScreen');
          }}
          className="mt-8 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#2260FF] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] whitespace-nowrap cursor-pointer"
        >
          <span>Continue to Portal</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default WelcomeScreen;
