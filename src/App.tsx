import React, { useCallback, useState } from 'react';
import { ScreenName } from './types';
import ErrorBoundary from './components/ErrorBoundary';
import { FirebaseProvider } from './context/FirebaseContext';
import AppShell from './components/AppShell';
import WelcomeScreen from './screens/WelcomeScreen';
import AuthScreen from './screens/AuthScreen';
import LoginScreen from './screens/LoginScreen';
import ForgotPassword from './screens/ForgotPassword';
import CreateAccount from './screens/CreateAccount';
import NotificationScreen from './screens/NotificationScreen';
import UserDataScreen from './screens/UserDataScreen';
import HomeScreen from './screens/HomeScreen';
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
  ChatScreen: 'Dr. GPT Consult',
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
        return <HomeScreen onNavigate={navigate} />;
      case 'AppointmentsScreen':
        return <AppointmentsScreen />;
      case 'ChatScreen':
        return <ChatScreen />;
      case 'FindDoctorScreen':
        return <FindDoctorScreen onNavigate={navigate} />;
      case 'ProfileScreen':
        return <ProfileScreen onNavigate={navigate} />;
      case 'PrescriptionsScreen':
        return <PrescriptionsScreen />;
      case 'LabResultsScreen':
        return <LabResultsScreen />;
      case 'InsuranceScreen':
        return <InsuranceScreen />;
      case 'EmergencyScreen':
        return <EmergencyScreen onGoBack={goBack} />;
      case 'HealthTipsScreen':
        return <HealthTipsScreen />;
      case 'HealthHistoryScreen':
        return <HealthHistoryScreen onNavigate={navigate} />;
      case 'NotificationsScreen':
        return <NotificationScreen />;
      case 'SettingsScreen':
        return <SettingsScreen onNavigate={navigate} />;
      case 'UserDataScreen':
        return <UserDataScreen onNavigate={navigate} />;
      default:
        return <HomeScreen onNavigate={navigate} />;
    }
  };

  return (
    <ErrorBoundary>
      <FirebaseProvider>
        {STANDALONE_SCREENS.has(currentScreen) ? (
          renderStandalone()
        ) : (
          <AppShell
            currentScreen={currentScreen}
            title={title}
            canGoBack={history.length > 1}
            onNavigate={navigate}
            onBack={goBack}
          >
            {renderPortalScreen()}
          </AppShell>
        )}
      </FirebaseProvider>
    </ErrorBoundary>
  );
};

export default App;
