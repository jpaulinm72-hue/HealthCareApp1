import React, { useEffect, useState } from 'react';
import { ScreenName } from '../types';

interface WelcomeScreenProps {
  onReplace: (screen: ScreenName) => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onReplace }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setVisible(true), 50);
    const navTimer = setTimeout(() => {
      onReplace('AuthScreen');
    }, 2000);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(navTimer);
    };
  }, [onReplace]);

  return (
    <div
      onClick={() => onReplace('AuthScreen')}
      className="flex flex-1 flex-col items-center justify-between bg-[#2260FF] px-10 py-20 text-white cursor-pointer select-none min-h-screen"
    >
      <div
        className={`flex flex-col items-center mt-16 transition-opacity duration-1000 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <img
          src="/logo.png"
          alt="Mobile Health Care App Logo"
          className="h-[170px] w-[170px] object-contain mb-4"
        />
      </div>

      <h1 className="text-[28px] leading-9 font-bold text-center capitalize text-white my-8">
        Mobile Health Care App...◌
      </h1>

      <p className="text-xs font-bold text-center capitalize text-white mt-12">
        A Health Advice Application
      </p>
    </div>
  );
};

export default WelcomeScreen;
