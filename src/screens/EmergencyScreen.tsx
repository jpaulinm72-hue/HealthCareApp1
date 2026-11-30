import React from 'react';
import { ArrowLeft, MapPin, MessageSquare, Phone, ShieldAlert } from 'lucide-react';
import { ScreenName } from '../types';

interface EmergencyScreenProps {
  onGoBack: () => void;
  onNavigate?: (screen: ScreenName) => void;
}

const EmergencyScreen: React.FC<EmergencyScreenProps> = ({ onGoBack, onNavigate }) => {
  return (
    <div className="mx-auto max-w-xl py-4">
      <div className="rounded-2xl border border-red-200 bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <ShieldAlert className="h-6 w-6" />
            </span>
            <div>
              <p className="text-xs font-semibold text-red-600">Urgent Care Assistance</p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Emergency Support
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onGoBack}
            aria-label="Go back"
            className="hidden lg:inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-600 mb-6">
          If you are experiencing severe chest pain, difficulty breathing, or a life-threatening
          medical emergency, call emergency dispatch immediately or send an urgent SMS alert.
        </p>

        <div className="space-y-3">
          <a
            href="tel:112"
            className="flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-red-600 px-5 py-3.5 text-base font-semibold text-white transition-colors hover:bg-red-700"
          >
            <Phone className="h-5 w-5" />
            <span className="font-mono tabular-nums">Call Emergency Services (112)</span>
          </a>

          <a
            href="sms:112?body=I%20need%20urgent%20help.%20Please%20respond!"
            className="flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-5 py-3.5 text-base font-semibold text-slate-900 transition-colors hover:bg-slate-50"
          >
            <MessageSquare className="h-5 w-5 text-[#2260FF]" />
            <span>Send Urgent SMS Message</span>
          </a>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('NearbyHospitalsScreen')}
              className="flex w-full min-h-[52px] items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-[#F6F8FB] px-5 py-3.5 text-sm font-semibold text-slate-800 transition-colors hover:border-[#2260FF] hover:text-[#2260FF] cursor-pointer"
            >
              <MapPin className="h-5 w-5 text-[#2260FF]" />
              <span>View Nearby Hospitals Directory</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmergencyScreen;
