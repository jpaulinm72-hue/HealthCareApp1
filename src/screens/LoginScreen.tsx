import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { ScreenName } from '../types';
import { loginWithEmail, loginWithGoogle } from '../services/authService';
import AuthSplitLayout from '../components/AuthSplitLayout';

interface LoginScreenProps {
  onNavigate: (screen: ScreenName) => void;
  onBack?: () => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onNavigate, onBack }) => {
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
    <AuthSplitLayout
      onBack={onBack || (() => onNavigate('AuthScreen'))}
      headline="Access your appointments, lab summaries, and consultation history."
    >
      <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Log in to your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Welcome back. Enter your credentials or continue with Google.
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs leading-relaxed text-red-700"
          >
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1.5">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-[#2260FF] focus:ring-2 focus:ring-[#2260FF]/15 ${
                errorMessage.toLowerCase().includes('email') ? 'border-red-500' : 'border-slate-300'
              }`}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="block text-xs font-medium text-slate-700">
                Password
              </label>
              <button
                type="button"
                onClick={() => onNavigate('ForgotPassword')}
                className="text-xs font-medium text-[#2260FF] hover:underline whitespace-nowrap cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={secureTextEntry ? 'password' : 'text'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className={`min-h-[44px] w-full rounded-xl border bg-white px-3.5 py-2.5 pr-12 text-sm text-slate-900 outline-none transition-colors focus:border-[#2260FF] focus:ring-2 focus:ring-[#2260FF]/15 ${
                  errorMessage.toLowerCase().includes('password') ? 'border-red-500' : 'border-slate-300'
                }`}
              />
              <button
                type="button"
                onClick={() => setSecureTextEntry(!secureTextEntry)}
                aria-label={secureTextEntry ? 'Show password' : 'Hide password'}
                className="absolute right-1 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                {secureTextEntry ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] rounded-xl bg-[#2260FF] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] disabled:opacity-60 cursor-pointer"
          >
            {loading ? 'Logging in...' : 'Log In'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs font-medium text-slate-400">or</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="flex w-full min-h-[48px] items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 cursor-pointer"
        >
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          <span>Continue with Google</span>
        </button>

        <p className="mt-6 text-center text-xs text-slate-500">
          Don’t have an account?{' '}
          <button
            type="button"
            onClick={() => onNavigate('CreateAccount')}
            className="font-semibold text-[#2260FF] hover:underline cursor-pointer"
          >
            Sign Up
          </button>
        </p>
      </div>
    </AuthSplitLayout>
  );
};

export default LoginScreen;
