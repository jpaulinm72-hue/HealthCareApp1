import React, { useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Bell,
  Calendar,
  FileText,
  HeartPulse,
  Home,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Pill,
  Settings,
  Shield,
  Stethoscope,
  User,
  X,
} from 'lucide-react';
import { ScreenName } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { useCareData } from '../context/CareDataContext';

interface AppShellProps {
  currentScreen: ScreenName;
  title: string;
  canGoBack: boolean;
  onNavigate: (screen: ScreenName) => void;
  onBack: () => void;
  onLogout?: () => Promise<void> | void;
  children: React.ReactNode;
}

interface NavItem {
  label: string;
  screen: ScreenName;
  icon: React.ComponentType<{ className?: string }>;
  group: 'care' | 'records' | 'account';
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', screen: 'HomeScreen', icon: Home, group: 'care' },
  { label: 'Nearby Hospitals', screen: 'NearbyHospitalsScreen', icon: MapPin, group: 'care' },
  { label: 'Kimia Health Consult', screen: 'ChatScreen', icon: MessageSquare, group: 'care' },
  { label: 'Appointments', screen: 'AppointmentsScreen', icon: Calendar, group: 'care' },
  { label: 'Find a Doctor', screen: 'FindDoctorScreen', icon: Stethoscope, group: 'care' },
  { label: 'Prescriptions', screen: 'PrescriptionsScreen', icon: Pill, group: 'records' },
  { label: 'Lab Results', screen: 'LabResultsScreen', icon: Activity, group: 'records' },
  { label: 'Health History', screen: 'HealthHistoryScreen', icon: FileText, group: 'records' },
  { label: 'Insurance', screen: 'InsuranceScreen', icon: Shield, group: 'records' },
  { label: 'Health Tips', screen: 'HealthTipsScreen', icon: HeartPulse, group: 'records' },
  { label: 'My Profile', screen: 'ProfileScreen', icon: User, group: 'account' },
  { label: 'Notifications', screen: 'NotificationsScreen', icon: Bell, group: 'account' },
  { label: 'Settings', screen: 'SettingsScreen', icon: Settings, group: 'account' },
];

const MOBILE_TABS: Array<{
  label: string;
  screen: ScreenName;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { label: 'Home', screen: 'HomeScreen', icon: Home },
  { label: 'Hospitals', screen: 'NearbyHospitalsScreen', icon: MapPin },
  { label: 'Consult', screen: 'ChatScreen', icon: MessageSquare },
  { label: 'Visits', screen: 'AppointmentsScreen', icon: Calendar },
];

const AppShell: React.FC<AppShellProps> = ({
  currentScreen,
  title,
  canGoBack,
  onNavigate,
  onBack,
  onLogout,
  children,
}) => {
  const { user } = useFirebase();
  const { unreadNotificationsCount } = useCareData();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogoutClick = async () => {
    if (!onLogout || loggingOut) return;
    setLoggingOut(true);
    setDrawerOpen(false);
    try {
      await onLogout();
    } catch {
      // ignore sign-out error here; user remains on current screen
    } finally {
      setLoggingOut(false);
    }
  };

  const displayName = user?.displayName || 'Patient';
  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  const handleNav = (screen: ScreenName) => {
    setDrawerOpen(false);
    if (screen !== currentScreen) {
      onNavigate(screen);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] text-slate-900 lg:flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200/90 lg:bg-white lg:sticky lg:top-0 lg:h-screen">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200/80 px-5">
          <img src="/logo.png" alt="Kimia Health" className="h-8 w-8 rounded-lg object-contain" />
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Kimia Health
          </span>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          <div>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400">Care Workspace</p>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((i) => i.group === 'care').map((item) => {
                const Icon = item.icon;
                const active = currentScreen === item.screen;
                return (
                  <button
                    key={item.screen}
                    type="button"
                    onClick={() => handleNav(item.screen)}
                    className={`flex w-full min-h-[42px] items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#EFF4FF] text-[#2260FF] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#2260FF]' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400">Records &amp; Coverage</p>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((i) => i.group === 'records').map((item) => {
                const Icon = item.icon;
                const active = currentScreen === item.screen;
                return (
                  <button
                    key={item.screen}
                    type="button"
                    onClick={() => handleNav(item.screen)}
                    className={`flex w-full min-h-[42px] items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#EFF4FF] text-[#2260FF] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#2260FF]' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400">Account</p>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((i) => i.group === 'account').map((item) => {
                const Icon = item.icon;
                const active = currentScreen === item.screen;
                return (
                  <button
                    key={item.screen}
                    type="button"
                    onClick={() => handleNav(item.screen)}
                    className={`flex w-full min-h-[42px] items-center justify-between gap-2 rounded-xl px-3 text-sm font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#EFF4FF] text-[#2260FF] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#2260FF]' : 'text-slate-400'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.screen === 'NotificationsScreen' && unreadNotificationsCount > 0 && (
                      <span className="font-mono text-xs font-semibold text-[#2260FF] tabular-nums">
                        {unreadNotificationsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        <div className="border-t border-slate-200/80 p-3 space-y-2.5">
          <button
            type="button"
            onClick={() => handleNav('EmergencyScreen')}
            className={`flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              currentScreen === 'EmergencyScreen'
                ? 'border-red-600 bg-red-600 text-white'
                : 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
            }`}
          >
            <Phone className="h-4 w-4 shrink-0" />
            <span>Emergency Help</span>
          </button>

          <button
            type="button"
            onClick={() => handleNav('ProfileScreen')}
            className="flex w-full min-h-[44px] items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left transition-colors hover:bg-slate-50 cursor-pointer"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EFF4FF] text-xs font-semibold text-[#2260FF]">
                {initials || 'GP'}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-slate-900">{displayName}</span>
              <span className="block truncate text-xs text-slate-500">
                {user?.email || 'Local Session'}
              </span>
            </span>
          </button>

          {onLogout && (
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogoutClick}
              className="flex w-full min-h-[40px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>{loggingOut ? 'Logging out...' : 'Log Out'}</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 lg:h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 lg:px-8 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2.5">
            {canGoBack && currentScreen !== 'HomeScreen' ? (
              <button
                type="button"
                onClick={onBack}
                aria-label="Go back"
                className="flex min-h-[44px] min-w-[44px] -ml-2 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden cursor-pointer"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <img
                src="/logo.png"
                alt="Kimia Health"
                className="h-7 w-7 rounded-lg object-contain lg:hidden shrink-0"
              />
            )}

            <div className="flex min-w-0 items-center gap-2">
              <span className="hidden lg:inline text-sm text-slate-400 whitespace-nowrap">
                Care Portal
              </span>
              <span className="hidden lg:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <h1 className="truncate font-display text-base lg:text-lg font-semibold tracking-tight text-slate-900">
                {title || 'Overview'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleNav('NotificationsScreen')}
              aria-label="Notifications"
              className={`relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl transition-colors cursor-pointer ${
                currentScreen === 'NotificationsScreen'
                  ? 'bg-[#EFF4FF] text-[#2260FF]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Bell className="h-5 w-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#2260FF]" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNav('NearbyHospitalsScreen')}
              className="hidden md:inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 transition-colors hover:border-[#2260FF] hover:text-[#2260FF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MapPin className="h-4 w-4 text-[#2260FF]" />
              <span>Hospitals</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('AppointmentsScreen')}
              className="hidden sm:inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#2260FF] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1a4fd6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calendar className="h-4 w-4" />
              <span>Book Visit</span>
            </button>

            <button
              type="button"
              onClick={() => handleNav('ProfileScreen')}
              aria-label="My Profile"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl lg:hidden cursor-pointer"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={displayName}
                  referrerPolicy="no-referrer"
                  className="h-8 w-8 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EFF4FF] text-xs font-semibold text-[#2260FF]">
                  {initials || 'GP'}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Scrollable Content Viewport */}
        <main className="flex-1 px-4 py-5 pb-24 lg:px-8 lg:py-8 lg:pb-10">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-30 grid h-16 grid-cols-5 items-center border-t border-slate-200/90 bg-white/95 backdrop-blur-md lg:hidden"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = currentScreen === tab.screen;
          return (
            <button
              key={tab.screen}
              type="button"
              onClick={() => handleNav(tab.screen)}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                active ? 'text-[#2260FF]' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="More options"
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
            drawerOpen ? 'text-[#2260FF]' : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          <Menu className="h-5 w-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile More Bottom Sheet */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-slate-900/45 backdrop-blur-xs lg:hidden">
          <div
            className="absolute inset-0"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full rounded-t-3xl bg-white px-5 pb-7 pt-3 shadow-2xl max-h-[82vh] overflow-y-auto">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300" />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Care Services &amp; Account
              </h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {NAV_ITEMS.filter((i) => i.screen !== 'HomeScreen').map((item) => {
                const Icon = item.icon;
                const active = currentScreen === item.screen;
                return (
                  <button
                    key={item.screen}
                    type="button"
                    onClick={() => handleNav(item.screen)}
                    className={`flex min-h-[48px] items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-[#2260FF]/30 bg-[#EFF4FF] text-[#2260FF]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => handleNav('EmergencyScreen')}
              className="flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 transition-colors cursor-pointer"
            >
              <Phone className="h-4 w-4" />
              <span>Emergency Assistance (112)</span>
            </button>

            {onLogout && (
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogoutClick}
                className="mt-2.5 flex w-full min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>{loggingOut ? 'Logging out...' : 'Log Out'}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AppShell;
