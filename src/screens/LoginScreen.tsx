import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ScreenName } from '../types';
import { loginWithEmail, loginWithGoogle } from '../services/authService';

interface LoginScreenProps {
  onNavigate: (screen: ScreenName) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [secureTextEntry, setSecureTextEntry] = useState(true);

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setLoading(true);
    try {
      await loginWithGoogle();
      onNavigate('HomeScreen');
    } catch {
      setErrorMessage('Google login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please fill in both fields.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    try {
      await loginWithEmail(email, password);
      onNavigate('HomeScreen');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      switch (code) {
        case 'auth/wrong-password':
          setErrorMessage('Incorrect password. Please try again.');
          break;
        case 'auth/user-not-found':
          setErrorMessage('No account found with this email.');
          break;
        case 'auth/invalid-credential':
          setErrorMessage('Invalid credentials. Please check your email and password.');
          break;
        case 'auth/invalid-email':
          setErrorMessage('Please enter a valid email address.');
          break;
        case 'auth/operation-not-allowed':
          setErrorMessage(
            'Email/Password sign-in is not enabled in Firebase Console yet. Please sign in with Google below or enable Email/Password in Authentication > Sign-in method.'
          );
          break;
        default:
          setErrorMessage('Login failed. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col justify-center bg-[#F5F7FA] px-5 py-8">
      <h2 className="text-[26px] font-bold text-[#2260FF] text-center mb-2">Log In</h2>
      <p className="text-base text-[#2260FF] text-center mb-6">Welcome Back</p>

      {errorMessage && (
        <div className="mb-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-600">
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleLogin} className="flex flex-col">
        <label className="text-xs font-medium text-gray-600 mb-1">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="example@example.com"
          className={`mb-3 w-full rounded-lg border bg-white px-3.5 py-3 text-sm text-gray-900 outline-none focus:border-[#2260FF] ${
            errorMessage.toLowerCase().includes('email') ? 'border-red-500' : 'border-gray-300'
          }`}
        />

        <label className="text-xs font-medium text-gray-600 mb-1">Password</label>
        <div className="relative mb-2">
          <input
            type={secureTextEntry ? 'password' : 'text'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="********"
            className={`w-full rounded-lg border bg-white px-3.5 py-3 pr-10 text-sm text-gray-900 outline-none focus:border-[#2260FF] ${
              errorMessage.toLowerCase().includes('password') ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <button
            type="button"
            onClick={() => setSecureTextEntry(!secureTextEntry)}
            aria-label={secureTextEntry ? 'Show password' : 'Hide password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 cursor-pointer"
          >
            {secureTextEntry ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>

        <div className="flex justify-end mb-5">
          <button
            type="button"
            onClick={() => onNavigate('ForgotPassword')}
            className="text-xs text-[#2260FF] hover:underline cursor-pointer"
          >
            Forgot Password?
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#2260FF] py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1a4fd6] disabled:opacity-60 transition-colors mb-5 cursor-pointer"
        >
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>

      <p className="text-center text-sm text-gray-500 mb-3">or Sign in with</p>

      <div className="flex justify-center mb-5">
        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          title="Sign in with Google"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#9BBFFF] text-white font-bold text-lg shadow-sm hover:bg-[#82aeff] transition-colors cursor-pointer"
        >
          G
        </button>
      </div>

      <p className="text-center text-xs text-gray-500">
        Don’t have an account?{' '}
        <button
          type="button"
          onClick={() => onNavigate('CreateAccount')}
          className="text-[#2260FF] font-bold hover:underline cursor-pointer"
        >
          Sign Up
        </button>
      </p>
    </div>
  );
};

export default LoginScreen;
