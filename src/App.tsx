import React, { useCallback, useEffect, useState } from 'react';
import { AppointmentPrefill, ScreenName } from './types';
import ErrorBoundary from './components/ErrorBoundary';
import { FirebaseProvider } from './context/FirebaseContext';
import { CareDataProvider } from './context/CareDataContext';
import { logoutUser } from './services/authService';
import AppShell from './components/AppShell';
import WelcomeScreen from './screens/WelcomeScreen';
import AuthScreen from './screens/AuthScreen';
import LoginScreen from './screens/LoginScreen';
import ForgotPassword from './screens/ForgotPassword';
import CreateAccount from './screens/CreateAccount';
import NotificationScreen from './screens/NotificationScreen';
import UserDataScreen from './screens/UserDataScreen';
import HomeScreen from './screens/HomeScreen';
import NearbyHospitalsScreen from './screens/NearbyHospitalsScreen';
import FindDoctorScreen from './screens/FindDoctorScreen';
import ProfileScreen from './screens/ProfileScreen';
import PrescriptionsScreen from './screens/PrescriptionsScreen';
import LabResultsScreen from './screens/LabResultsScreen';
import InsuranceScreen from './screens/InsuranceScreen';
import EmergencyScreen from './screens/EmergencyScreen';
import ChatScreen from './screens/ChatScreen';
import HealthTipsScreen from './screens/HealthTipsScreen';
import HealthHistoryScreen from './screens/HealthHistoryScreen';
import SettingsScreen from './screens/SettingsScreen';
import AppointmentsScreen from './screens/AppointmentsScreen';

const SCREEN_TITLES: Partial<Record<ScreenName, string>> = {
  HomeScreen: 'Overview',
  NearbyHospitalsScreen: 'Nearby Hospitals',
  LoginScreen: 'Login',
  ForgotPassword: 'Reset Password',
  CreateAccount: 'Create Account',
  NotificationsScreen: 'Notifications',
  UserDataScreen: 'Health Intake',
  FindDoctorScreen: 'Find a Doctor',
  ProfileScreen: 'My Profile',
  PrescriptionsScreen: 'Prescriptions',
  LabResultsScreen: 'Lab Results',
  InsuranceScreen: 'Insurance',
  EmergencyScreen: 'Emergency',
  ChatScreen: 'Kimia Health Consult',
  HealthTipsScreen: 'Health Tips',
  HealthHistoryScreen: 'Health History',
  SettingsScreen: 'Settings',
  AppointmentsScreen: 'Appointments',
};

const STANDALONE_SCREENS: Set<ScreenName> = new Set([
  'WelcomeScreen',
  'AuthScreen',
  'LoginScreen',
  'CreateAccount',
  'ForgotPassword',
]);

const App: React.FC = () => {
  const [history, setHistory] = useState<ScreenName[]>(['WelcomeScreen']);
  const [bookingPrefill, setBookingPrefill] = useState<AppointmentPrefill | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const currentScreen = history[history.length - 1];

  const navigate = useCallback((screen: ScreenName) => {
    setHistory((prev) => [...prev, screen]);
  }, []);

  const replace = useCallback((screen: ScreenName) => {
    setHistory((prev) => [...prev.slice(0, -1), screen]);
  }, []);

  const goBack = useCallback(() => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : ['HomeScreen']));
  }, []);

  const handleBookWithPrefill = useCallback((prefill: AppointmentPrefill) => {
    setBookingPrefill(prefill);
    setHistory((prev) => [...prev, 'AppointmentsScreen']);
  }, []);

  const handleLogout = useCallback(async () => {
    await logoutUser();
    setBookingPrefill(null);
    setHistory(['AuthScreen', 'LoginScreen']);
  }, []);

  const title = SCREEN_TITLES[currentScreen] || 'Overview';

  const renderStandalone = () => {
    switch (currentScreen) {
      case 'WelcomeScreen':
        return <WelcomeScreen onReplace={replace} />;
      case 'AuthScreen':
        return <AuthScreen onNavigate={navigate} />;
      case 'LoginScreen':
        return <LoginScreen onNavigate={navigate} onBack={goBack} />;
      case 'ForgotPassword':
        return <ForgotPassword onNavigate={navigate} onBack={goBack} />;
      case 'CreateAccount':
        return <CreateAccount onNavigate={navigate} onBack={goBack} />;
      default:
        return null;
    }
  };

  const renderPortalScreen = () => {
    switch (currentScreen) {
      case 'HomeScreen':
        return <HomeScreen onNavigate={navigate} onBookWithPrefill={handleBookWithPrefill} />;
      case 'NearbyHospitalsScreen':
        return (
          <NearbyHospitalsScreen
            onNavigate={navigate}
            onBookAtHospital={(place) =>
              handleBookWithPrefill({
                title: `Visit at ${place.name}`,
                hospitalName: place.name,
                hospitalAddress: place.address,
                hospitalPlaceId: place.placeId,
              })
            }
          />
        );
      case 'AppointmentsScreen':
        return (
          <AppointmentsScreen
            prefill={bookingPrefill}
            onClearPrefill={() => setBookingPrefill(null)}
            onNavigate={navigate}
          />
        );
      case 'ChatScreen':
        return <ChatScreen onNavigate={navigate} />;
      case 'FindDoctorScreen':
        return (
          <FindDoctorScreen
            onNavigate={navigate}
            onBookWithPrefill={handleBookWithPrefill}
          />
        );
      case 'ProfileScreen':
        return <ProfileScreen onNavigate={navigate} onLogout={handleLogout} />;
      case 'PrescriptionsScreen':
        return <PrescriptionsScreen onNavigate={navigate} />;
      case 'LabResultsScreen':
        return <LabResultsScreen />;
      case 'InsuranceScreen':
        return <InsuranceScreen />;
      case 'EmergencyScreen':
        return <EmergencyScreen onGoBack={goBack} onNavigate={navigate} />;
      case 'HealthTipsScreen':
        return <HealthTipsScreen />;
      case 'HealthHistoryScreen':
        return <HealthHistoryScreen onNavigate={navigate} />;
      case 'NotificationsScreen':
        return <NotificationScreen />;
      case 'SettingsScreen':
        return <SettingsScreen onNavigate={navigate} onLogout={handleLogout} />;
      case 'UserDataScreen':
        return <UserDataScreen onNavigate={navigate} />;
      default:
        return <HomeScreen onNavigate={navigate} onBookWithPrefill={handleBookWithPrefill} />;
    }
  };

  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <CareDataProvider>
          {mapsQuotaExceeded && (
            <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
              <span>
                Google Maps Platform quota reached. If you are the app owner, visit{' '}
                <a
                  href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-amber-950 hover:text-amber-800"
                >
                  maps developer site
                </a>{' '}
                for instructions to update your account.
              </span>
            </div>
          )}

          {STANDALONE_SCREENS.has(currentScreen) ? (
            renderStandalone()
          ) : (
            <AppShell
              currentScreen={currentScreen}
              title={title}
              canGoBack={history.length > 1}
              onNavigate={navigate}
              onBack={goBack}
              onLogout={handleLogout}
            >
              {renderPortalScreen()}
            </AppShell>
          )}
        </CareDataProvider>
      </FirebaseProvider>
    </ErrorBoundary>
  );
};

export default App;
