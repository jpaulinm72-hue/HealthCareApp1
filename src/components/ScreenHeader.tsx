import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface ScreenHeaderProps {
  title: string;
  onBack: () => void;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({ title, onBack }) => {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 bg-white px-4 py-3.5 shadow-sm border-b border-gray-100">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
    </header>
  );
};

export default ScreenHeader;
