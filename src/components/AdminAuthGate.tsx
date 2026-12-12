import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Shield,
} from 'lucide-react';
import {auth} from '../firebase';

export const AUTHORIZED_ADMIN_EMAIL = 'alexharmozi09@gmail.com';
export const ADMIN_LOGIN_TIME_KEY = 'bharat_center_admin_login_time';
const ADMIN_SESSION_MAX_AGE_MS = 24 * 60 * 60 * 1000;

export function isAuthorizedAdmin(user: User | null | undefined): boolean {
  return Boolean(user?.email && user.email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL);
}

let hasPerformedInitialSessionCheck = false;
let initialCheckInFlight: Promise<boolean> | null = null;

/**
 * Runs strictly ONCE per page/app load (never mid-session, no timers).
 * Applies ONLY to the authorized admin account (alexharmozi09@gmail.com) so regular
 * customers remain permanently logged in across sessions until explicit logout.
 */
export function checkAdminSessionOnInitialLoad(currentUser: User | null): Promise<boolean> {
  if (initialCheckInFlight) {
    return initialCheckInFlight;
  }
  if (hasPerformedInitialSessionCheck) {
    return Promise.resolve(false);
  }

  hasPerformedInitialSessionCheck = true;

  if (!currentUser || !isAuthorizedAdmin(currentUser)) {
    return Promise.resolve(false);
  }

  let loginTimeRaw: string | null = null;
  try {
    loginTimeRaw = window.localStorage.getItem(ADMIN_LOGIN_TIME_KEY);
  } catch {
    loginTimeRaw = null;
  }

  const loginTime = loginTimeRaw ? Number(loginTimeRaw) : NaN;
  const isExpired =
    !loginTimeRaw || !Number.isFinite(loginTime) || Date.now() - loginTime >= ADMIN_SESSION_MAX_AGE_MS;

  if (!isExpired) {
    return Promise.resolve(false);
  }

  initialCheckInFlight = (async () => {
    try {
      try {
        window.localStorage.removeItem(ADMIN_LOGIN_TIME_KEY);
      } catch {
        // Ignore storage error
      }
      await signOut(auth);
    } catch (err) {
      console.warn('[Bharat Center Auth] Initial 24h session expiry sign-out failed:', err);
    } finally {
      initialCheckInFlight = null;
    }
    return true;
  })();

  return initialCheckInFlight;
}

interface AdminAuthGateProps {
  children: (props: {user: User; onLogout: () => Promise<void>}) => React.ReactNode;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({children}) => {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState<boolean>(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      const expiredOnOpen = await checkAdminSessionOnInitialLoad(currentUser);
      if (!active) return;
      if (expiredOnOpen) {
        setUser(null);
        setAuthReady(true);
        return;
      }
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setErrorMsg('Please enter both admin email and password.');
      return;
    }
    if (trimmedEmail !== AUTHORIZED_ADMIN_EMAIL) {
      setErrorMsg('This account does not have Bharat Center administrator privileges.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, trimmedEmail, password);
      try {
        window.localStorage.setItem(ADMIN_LOGIN_TIME_KEY, Date.now().toString());
      } catch {
        // Ignore storage error
      }
      setPassword('');
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as {code?: string}).code)
          : '';
      if (code === 'auth/too-many-requests') {
        setErrorMsg('Too many failed attempts. Please wait a moment and try again.');
      } else if (code === 'auth/network-request-failed') {
        setErrorMsg('Network error. Please check your internet connection and retry.');
      } else {
        setErrorMsg('Invalid admin email or password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      try {
        window.localStorage.removeItem(ADMIN_LOGIN_TIME_KEY);
      } catch {
        // Ignore storage error
      }
      await signOut(auth);
      setEmail('');
      setPassword('');
      setErrorMsg(null);
    } catch (err) {
      console.warn('[Bharat Center Auth] Sign out error:', err);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm text-center space-y-3 max-w-sm w-full">
          <Loader2 className="mx-auto h-7 w-7 animate-spin text-[#1662D4]" aria-hidden="true" />
          <p className="text-xs font-semibold text-slate-600">
            Verifying administrator session...
          </p>
        </div>
      </div>
    );
  }

  if (!user || !isAuthorizedAdmin(user)) {
    return (
      <div className="min-h-screen bg-[#F5F8FC] flex items-center justify-center px-4 py-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md max-w-md mx-auto my-8 w-full space-y-5">
          {/* Shield / Lock Icon & Heading */}
          <div className="text-center space-y-2.5">
            <div className="mx-auto flex h-13 w-13 items-center justify-center rounded-2xl bg-blue-50 text-[#1662D4] border border-blue-100">
              <div className="relative flex items-center justify-center">
                <Shield className="h-6 w-6" aria-hidden="true" />
                <Lock
                  className="h-2.5 w-2.5 absolute translate-y-[0.5px]"
                  aria-hidden="true"
                />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#0D2554]">
                Bharat Center Admin Access
              </h1>
              <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-slate-600">
                Sign in with your authorized administrator credentials to manage orders and customer documents.
              </p>
            </div>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-email"
                className="block text-xs font-semibold text-slate-700"
              >
                Admin Email
              </label>
              <input
                id="admin-login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMsg(null);
                }}
                placeholder="admin@bharatcenter.com"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-[#0D2554] placeholder:text-slate-400 focus:border-[#1662D4] focus:outline-none transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-login-password"
                className="block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  placeholder="Enter admin password"
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-3.5 pr-11 text-sm text-[#0D2554] placeholder:text-slate-400 focus:border-[#1662D4] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-4 text-sm font-bold text-white shadow-md shadow-blue-600/20 hover:bg-[#124FAD] disabled:opacity-60 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Verifying...</span>
                </>
              ) : (
                <>
                  <span>Unlock Admin Dashboard</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Subtle Back to Customer App Link */}
          <div className="border-t border-slate-100 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#1662D4] transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Customer App</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children({user, onLogout: handleLogout})}</>;
};
