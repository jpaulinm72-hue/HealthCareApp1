import React, { useState } from 'react';
import { ScreenName } from '../types';
import { logoutUser } from '../services/authService';

interface SettingsScreenProps {
  onNavigate: (screen: ScreenName) => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onNavigate }) => {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  const handleLogout = async () => {
    try {
      await logoutUser();
      onNavigate('LoginScreen');
    } catch {
      setStatusMessage('Failed to log out. Please try again.');
    }
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F5F5F5] p-5">
      <h2 className="mb-5 text-2xl font-bold text-[#2260FF]">Settings</h2>

      {statusMessage && (
        <div className="mb-4 rounded-lg bg-blue-50 px-3 py-2 text-xs text-[#2260FF]">
          {statusMessage}
        </div>
      )}

      <div className="mb-5 divide-y divide-gray-200 rounded-xl bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-3.5">
          <span className="text-sm font-medium text-gray-800">Enable Notifications</span>
          <input
            type="checkbox"
            checked={notificationsEnabled}
            onChange={(e) => setNotificationsEnabled(e.target.checked)}
            className="h-4 w-4 accent-[#2260FF] cursor-pointer"
          />
        </div>
        <button
          type="button"
          onClick={() => onNavigate('ForgotPassword')}
          className="block w-full px-4 py-3.5 text-left text-sm font-medium text-gray-800 hover:bg-gray-50 cursor-pointer"
        >
          Change Password
        </button>
        <button
          type="button"
          onClick={() =>
            setStatusMessage('Your health data is stored locally in this browser session.')
          }
          className="block w-full px-4 py-3.5 text-left text-sm font-medium text-gray-800 hover:bg-gray-50 cursor-pointer"
        >
          Privacy Settings
        </button>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-4 w-full rounded-[10px] bg-[#FF5733] py-3 text-center text-sm font-bold text-white shadow hover:bg-[#e54925] transition-colors cursor-pointer"
      >
        Logout
      </button>
    </div>
  );
};

export default SettingsScreen;
