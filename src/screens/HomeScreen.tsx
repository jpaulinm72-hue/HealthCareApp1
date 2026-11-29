import React, { useEffect, useRef, useState } from 'react';
import { Bell, Calendar, Home, Menu, Phone, Pill, User } from 'lucide-react';
import { ScreenName } from '../types';
import { useFirebase } from '../context/FirebaseContext';

interface HomeScreenProps {
  onNavigate: (screen: ScreenName) => void;
}

const HEALTH_TIPS = [
  'Drink 8 glasses of water daily',
  'Exercise for 30 minutes each day',
  'Get 7-8 hours of sleep each night',
  'Eat a balanced diet with fruits and vegetables',
];

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const { user } = useFirebase();
  const [menuVisible, setMenuVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const firstName = user?.displayName?.split(' ')[0] || 'John';

  useEffect(() => {
    const timer = setTimeout(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTo({ left: 300, behavior: 'smooth' });
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const filteredTips = HEALTH_TIPS.filter((tip) =>
    tip.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative flex flex-1 flex-col bg-[#F8F9FA] min-h-screen pb-32">
      {/* Header Section */}
      <div className="bg-[#2260FF] px-5 pt-7 pb-8 rounded-b-[20px]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={() => onNavigate('ProfileScreen')}
            aria-label="My Profile"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors cursor-pointer"
          >
            <User className="h-6 w-6" />
          </button>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search..."
            className="h-10 flex-1 rounded-[20px] bg-white px-4 text-sm text-gray-800 placeholder-gray-400 outline-none"
          />

          <button
            type="button"
            onClick={() => onNavigate('NotificationsScreen')}
            aria-label="Notifications"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors cursor-pointer"
          >
            <Bell className="h-6 w-6" />
          </button>
        </div>

        <h1 className="text-3xl font-bold text-white mt-2">Hello, {firstName}!</h1>
        <p className="text-sm text-[#D0D9FF] mt-1">Let’s prioritize your health today.</p>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        <div className="flex items-center justify-between mt-2">
          <h2 className="text-lg font-semibold text-gray-900">Health Tips</h2>
          <button
            type="button"
            onClick={() => onNavigate('HealthTipsScreen')}
            className="text-xs font-semibold text-[#2260FF] hover:underline cursor-pointer"
          >
            View all
          </button>
        </div>

        <div
          ref={scrollContainerRef}
          className="mt-3 flex gap-4 overflow-x-auto pb-3 scroll-smooth"
        >
          {(filteredTips.length > 0 ? filteredTips : HEALTH_TIPS).map((tip, idx) => (
            <div
              key={idx}
              onClick={() => onNavigate('HealthTipsScreen')}
              className="w-[250px] shrink-0 rounded-[10px] bg-white p-5 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition-shadow"
            >
              <p className="text-base text-[#2260FF] text-center font-medium">{tip}</p>
            </div>
          ))}
        </div>

        {/* Quick Navigation Menu Cards matching Menu items for easy access */}
        <div className="mt-6 grid grid-cols-2 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('ChatScreen')}
            className="flex flex-col items-center justify-center rounded-[15px] bg-white p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
          >
            <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F0FE] text-[#2260FF] font-bold text-sm">
              AI
            </span>
            <span className="text-sm font-semibold text-[#2260FF] text-center">
              Chat with Dr.GPT
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('FindDoctorScreen')}
            className="flex flex-col items-center justify-center rounded-[15px] bg-white p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
          >
            <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F0FE] text-[#2260FF]">
              <User className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold text-[#2260FF] text-center">Find a Doctor</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('LabResultsScreen')}
            className="flex flex-col items-center justify-center rounded-[15px] bg-white p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
          >
            <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F0FE] text-[#2260FF] font-bold text-sm">
              Lab
            </span>
            <span className="text-sm font-semibold text-[#2260FF] text-center">Lab Results</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('InsuranceScreen')}
            className="flex flex-col items-center justify-center rounded-[15px] bg-white p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
          >
            <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#E8F0FE] text-[#2260FF] font-bold text-sm">
              ID
            </span>
            <span className="text-sm font-semibold text-[#2260FF] text-center">
              Insurance Info
            </span>
          </button>
        </div>
      </div>

      {/* Emergency Floating Button */}
      <button
        type="button"
        onClick={() => onNavigate('EmergencyScreen')}
        className="fixed bottom-24 right-5 z-20 flex items-center gap-2 rounded-2xl bg-[#FF4D4D] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#e63e3e] transition-colors cursor-pointer sm:absolute"
      >
        <Phone className="h-4 w-4" />
        Emergency
      </button>

      {/* Floating Bottom Navigation */}
      <div className="fixed bottom-5 left-5 right-5 z-20 mx-auto max-w-[400px] sm:absolute">
        {menuVisible && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuVisible(false)}
            />
            <div className="absolute bottom-20 right-0 z-20 w-52 rounded-xl bg-white py-2 shadow-xl border border-gray-100">
              {[
                { label: 'Lab Results', screen: 'LabResultsScreen' as ScreenName },
                { label: 'Insurance Info', screen: 'InsuranceScreen' as ScreenName },
                { label: 'Find a Doctor', screen: 'FindDoctorScreen' as ScreenName },
                { label: 'Chat with Dr.GPT', screen: 'ChatScreen' as ScreenName },
                { label: 'Health History', screen: 'HealthHistoryScreen' as ScreenName },
                { label: 'Settings', screen: 'SettingsScreen' as ScreenName },
              ].map((item) => (
                <button
                  key={item.screen}
                  type="button"
                  onClick={() => {
                    setMenuVisible(false);
                    onNavigate(item.screen);
                  }}
                  className="block w-full px-4 py-2.5 text-left text-sm text-gray-800 hover:bg-gray-100 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="flex items-center justify-around rounded-[20px] bg-white py-2.5 px-3 shadow-lg border border-gray-100">
          <button
            type="button"
            onClick={() => onNavigate('HomeScreen')}
            aria-label="Home"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1E3A8A] hover:bg-blue-200 transition-colors cursor-pointer"
          >
            <Home className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('AppointmentsScreen')}
            aria-label="Appointments"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1E3A8A] hover:bg-blue-200 transition-colors cursor-pointer"
          >
            <Calendar className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('PrescriptionsScreen')}
            aria-label="Prescriptions"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1E3A8A] hover:bg-blue-200 transition-colors cursor-pointer"
          >
            <Pill className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => setMenuVisible((v) => !v)}
            aria-label="More menu"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DBEAFE] text-[#1E3A8A] hover:bg-blue-200 transition-colors cursor-pointer"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;
