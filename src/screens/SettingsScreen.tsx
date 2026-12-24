import React, { useState } from 'react';
import { ChevronRight, Lock, LogOut, Shield } from 'lucide-react';
import { ScreenName } from '../types';
import { logoutUser } from '../services/authService';
import { useFirebase } from '../context/FirebaseContext';

interface SettingsScreenProps {
  onNavigate: (screen: ScreenName) => void;
  onLogout?: () => Promise<void> | void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onNavigate, onLogout }) => {
  const { user } = useFirebase();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  const handleLogout = async () => {
    try {
      if (onLogout) {
        await onLogout();
      } else {
        await logoutUser();
        onNavigate('LoginScreen');
      }
    } catch {
      setStatusMessage('Failed to log out. Please try again.');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Notification preferences, password security, and data privacy
        </p>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-[#2260FF]/20 bg-[#EFF4FF] px-4 py-3 text-xs font-medium text-[#2260FF]">
          {statusMessage}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80 overflow-hidden">
        <label className="flex min-h-[60px] items-center justify-between gap-4 px-5 py-4 cursor-pointer">
          <div>
            <span className="block text-sm font-semibold text-slate-900">
              Enable Notifications
            </span>
            <span className="block text-xs text-slate-500">
              Receive appointment reminders and lab availability alerts
            </span>
          </div>
          <input
            type="checkbox"
            checked={notificationsEnabled}
            onChange={(e) => setNotificationsEnabled(e.target.checked)}
            className="h-5 w-5 accent-[#2260FF] cursor-pointer"
          />
        </label>

        <button
          type="button"
          onClick={() => onNavigate('ForgotPassword')}
          className="flex w-full min-h-[60px] items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <Lock className="h-4 w-4 text-slate-400" />
            <span>
              <span className="block text-sm font-semibold text-slate-900">Change Password</span>
              <span className="block text-xs text-slate-500">
                Send a password reset link to your email
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusMessage(
              user
                ? `Signed in as ${user.email || 'Firebase user'}. Your appointments, profile, and intake sync securely to Firestore.`
                : 'Your health data is stored locally in this browser session.'
            )
          }
          className="flex w-full min-h-[60px] items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50 cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <Shield className="h-4 w-4 text-slate-400" />
            <span>
              <span className="block text-sm font-semibold text-slate-900">
                Privacy &amp; Storage
              </span>
              <span className="block text-xs text-slate-500">
                Check how your clinical records are stored
              </span>
            </span>
          </span>
          <ChevronRight className="h-4 w-4 text-slate-400" />
        </button>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-6 py-3 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 cursor-pointer"
      >
        <LogOut className="h-4 w-4" />
        <span>Log Out</span>
      </button>
    </div>
  );
};

export default SettingsScreen;
