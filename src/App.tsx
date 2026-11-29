import React, { useCallback, useState } from 'react';
import { ScreenName } from './types';
import ErrorBoundary from './components/ErrorBoundary';
import { FirebaseProvider } from './context/FirebaseContext';
import ScreenHeader from './components/ScreenHeader';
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
  LoginScreen: 'Login',
  ForgotPassword: 'Reset Password',
  CreateAccount: 'Create Account',
  NotificationsScreen: 'Notifications',
  UserDataScreen: 'User Data',
  FindDoctorScreen: 'Find a Doctor',
  ProfileScreen: 'My Profile',
  PrescriptionsScreen: 'Prescriptions',
  LabResultsScreen: 'Lab Results',
  InsuranceScreen: 'Insurance Info',
  EmergencyScreen: 'Emergency',
  ChatScreen: 'Chat with Dr. GPT',
  HealthTipsScreen: 'Health Tips',
  HealthHistoryScreen: 'Health History',
  SettingsScreen: 'Settings',
  AppointmentsScreen: 'Appointments',
};

const HEADER_HIDDEN_SCREENS: Set<ScreenName> = new Set([
  'WelcomeScreen',
  'AuthScreen',
  'HomeScreen',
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

  const showHeader = !HEADER_HIDDEN_SCREENS.has(currentScreen);
  const title = SCREEN_TITLES[currentScreen] || '';

  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <div className="min-h-screen bg-[#EEF2F7] flex justify-center">
          <div className="relative flex w-full max-w-[440px] min-h-screen flex-col bg-white shadow-xl overflow-hidden">
            {showHeader && <ScreenHeader title={title} onBack={goBack} />}

            {currentScreen === 'WelcomeScreen' && <WelcomeScreen onReplace={replace} />}
            {currentScreen === 'AuthScreen' && <AuthScreen onNavigate={navigate} />}
            {currentScreen === 'LoginScreen' && <LoginScreen onNavigate={navigate} />}
            {currentScreen === 'ForgotPassword' && <ForgotPassword onNavigate={navigate} />}
            {currentScreen === 'CreateAccount' && <CreateAccount onNavigate={navigate} />}
            {currentScreen === 'NotificationsScreen' && <NotificationScreen />}
            {currentScreen === 'UserDataScreen' && <UserDataScreen onNavigate={navigate} />}
            {currentScreen === 'HomeScreen' && <HomeScreen onNavigate={navigate} />}
            {currentScreen === 'FindDoctorScreen' && <FindDoctorScreen />}
            {currentScreen === 'ProfileScreen' && <ProfileScreen onNavigate={navigate} />}
            {currentScreen === 'PrescriptionsScreen' && <PrescriptionsScreen />}
            {currentScreen === 'LabResultsScreen' && <LabResultsScreen />}
            {currentScreen === 'InsuranceScreen' && <InsuranceScreen />}
            {currentScreen === 'EmergencyScreen' && <EmergencyScreen onGoBack={goBack} />}
            {currentScreen === 'ChatScreen' && <ChatScreen />}
            {currentScreen === 'HealthTipsScreen' && <HealthTipsScreen />}
            {currentScreen === 'HealthHistoryScreen' && <HealthHistoryScreen />}
            {currentScreen === 'SettingsScreen' && <SettingsScreen onNavigate={navigate} />}
            {currentScreen === 'AppointmentsScreen' && <AppointmentsScreen />}
          </div>
        </div>
      </FirebaseProvider>
    </ErrorBoundary>
  );
};

export default App;
