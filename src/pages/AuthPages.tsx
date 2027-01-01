import React, {useEffect, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import {AlertCircle, CheckCircle2, Eye, EyeOff, Info, Loader2, Lock, ShieldCheck} from 'lucide-react';
import {auth} from '../firebase';
import {INDIAN_STATES_AND_UTS} from '../data/indianStates';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {getUserProfileFromFirestore} from '../data/firestoreService';

function mobileToAuthEmail(tenDigitMobile: string): string {
  const digits = tenDigitMobile.replace(/\D/g, '').slice(-10);
  return `${digits}@bharatcenter.in`;
}

const BLOCKED_DUMMY_MOBILES = new Set([
  '9876543210',
  '1234567890',
  '6789012345',
  '7890123456',
  '8901234567',
  '9012345678',
  '6543210987',
  '7654321098',
  '8765432109',
  '9898989898',
  '9988776655',
  '9123456789',
  '8123456789',
  '7123456789',
  '6123456789',
]);

export function isValidIndianMobile(raw: string): boolean {
  const digits = raw.trim();
  if (!/^[6-9]\d{9}$/.test(digits)) return false;
  // Block all-same digits (e.g. 6666666666, 9999999999)
  if (/^(\d)\1{9}$/.test(digits)) return false;
  // Block known dummy/sequential numbers
  if (BLOCKED_DUMMY_MOBILES.has(digits)) return false;
  // Block strictly ascending or descending consecutive sequences (mod 10)
  let isAscending = true;
  let isDescending = true;
  for (let i = 1; i < digits.length; i++) {
    const prev = Number(digits[i - 1]);
    const curr = Number(digits[i]);
    if ((prev + 1) % 10 !== curr) isAscending = false;
    if ((prev + 9) % 10 !== curr) isDescending = false;
  }
  if (isAscending || isDescending) return false;
  return true;
}

const INVALID_MOBILE_MSG = 'Please enter a valid active 10-digit Indian mobile number.';

const GoogleGIcon: React.FC = () => (
  <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

const OrDividerAndGoogleButton: React.FC<{
  loading: boolean;
  onClick: () => void;
  orLabel?: string;
  continueLabel?: string;
  loadingLabel?: string;
}> = ({
  loading,
  onClick,
  orLabel = 'OR',
  continueLabel = 'Continue with Google',
  loadingLabel = 'Signing in with Google...',
}) => (
  <div className="space-y-4">
    <div className="relative flex items-center" role="separator" aria-label={orLabel}>
      <div className="flex-grow border-t border-slate-200" />
      <span className="mx-3 shrink-0 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {orLabel}
      </span>
      <div className="flex-grow border-t border-slate-200" />
    </div>

    <button
      type="button"
      disabled={loading}
      onClick={onClick}
      className="w-full flex items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white py-3 px-4 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition disabled:opacity-60 cursor-pointer"
    >
      {loading ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin text-slate-500" aria-hidden="true" />
          <span>{loadingLabel}</span>
        </>
      ) : (
        <>
          <GoogleGIcon />
          <span>{continueLabel}</span>
        </>
      )}
    </button>
  </div>
);

const PendingApplyNotice: React.FC<{serviceName: string}> = ({serviceName}) => (
  <div
    role="status"
    className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3.5 py-3 text-xs font-medium text-[#0D2554]"
  >
    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1662D4]" aria-hidden="true" />
    <span>Please create an account or sign in to apply for {serviceName}.</span>
  </div>
);

function isAuthRoutePath(path: string): boolean {
  return (
    path.startsWith('/login') ||
    path.startsWith('/signup') ||
    path.startsWith('/verify-otp') ||
    path.startsWith('/forgot-password') ||
    path.startsWith('/reset-password')
  );
}

function useGoogleAuthFlow() {
  const navigate = useNavigate();
  const {
    pendingServiceToApply,
    setPendingServiceToApply,
    returnPage,
    saveCustomerProfile,
    syncCustomerProfile,
  } = usePreviewState();

  const [googleLoading, setGoogleLoading] = useState(false);

  const finishAuthRedirect = () => {
    if (pendingServiceToApply?.applyPath) {
      const targetApplyPath = pendingServiceToApply.applyPath;
      setPendingServiceToApply(null);
      navigate(targetApplyPath, {replace: true});
      return;
    }
    const targetPath = returnPage && !isAuthRoutePath(returnPage) ? returnPage : '/';
    navigate(targetPath, {replace: true});
  };

  const handleContinueWithGoogle = async (onError: (msg: string) => void) => {
    onError('');
    setGoogleLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({prompt: 'select_account'});
      const credential = await signInWithPopup(auth, provider);
      const signedInUser = credential.user;

      // Check Firestore users/{uid}: create once for new Google users, keep existing fields intact otherwise
      const existingProfile = await getUserProfileFromFirestore(signedInUser.uid);

      if (!existingProfile) {
        await saveCustomerProfile(
          {
            fullName: signedInUser.displayName || 'Bharat Center User',
            email: signedInUser.email || '',
            photoURL: signedInUser.photoURL || '',
            mobile: '',
            state: '',
            district: '',
            whatsappOptIn: false,
            authProvider: 'google',
          },
          true,
          signedInUser
        );
      } else {
        await syncCustomerProfile(signedInUser);
      }

      finishAuthRedirect();
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as {code?: string}).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        onError('Google sign-in popup was closed before completing. Please try again.');
      } else if (code === 'auth/popup-blocked') {
        onError('Pop-up was blocked by your browser. Please allow pop-ups and try again.');
      } else if (code === 'auth/network-request-failed') {
        onError('Network error. Please check your internet connection and retry.');
      } else {
        onError('Unable to sign in with Google right now. Please try again or use Mobile Sign In.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return {
    googleLoading,
    handleContinueWithGoogle,
    finishAuthRedirect,
  };
}

export const LoginPage: React.FC = () => {
  const {t} = useLocalization();
  const {
    authUser,
    authInitialized,
    profileLoading,
    pendingServiceToApply,
    syncCustomerProfile,
  } = usePreviewState();
  const {
    googleLoading,
    handleContinueWithGoogle,
    finishAuthRedirect,
  } = useGoogleAuthFlow();

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // If already signed in and a pending service is waiting, proceed straight there
  useEffect(() => {
    if (authInitialized && !profileLoading && authUser && pendingServiceToApply) {
      finishAuthRedirect();
    }
  }, [authInitialized, profileLoading, authUser, pendingServiceToApply]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMobile = mobile.trim();
    if (!isValidIndianMobile(cleanMobile)) {
      setError(INVALID_MOBILE_MSG);
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const cred = await signInWithEmailAndPassword(
        auth,
        mobileToAuthEmail(cleanMobile),
        password
      );
      await syncCustomerProfile(cred.user);
      finishAuthRedirect();
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as {code?: string}).code)
          : '';
      if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a moment and try again.');
      } else if (code === 'auth/network-request-failed') {
        setError('Network error. Please check your internet connection and retry.');
      } else {
        setError('Invalid mobile number or password. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-5">
        {pendingServiceToApply && (
          <PendingApplyNotice serviceName={pendingServiceToApply.serviceName} />
        )}

        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.auth.loginTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.auth.loginSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="login-mobile" className="block text-sm font-medium text-slate-800 mb-1">
              {t.auth.mobile}
            </label>
            <div className="flex">
              <span className="inline-flex items-center rounded-l-xl border border-r-0 border-slate-300 bg-slate-100 px-3 font-mono text-sm text-slate-600">
                +91
              </span>
              <input
                id="login-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="9876543210"
                className="h-11 w-full rounded-r-xl border border-slate-300 bg-white px-3 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="login-password" className="text-sm font-medium text-slate-800">
                {t.auth.password}
              </label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[#2563EB] hover:underline">
                {t.auth.forgotPassword}
              </Link>
            </div>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white ps-3 pe-10 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t.resetPassword.hidePassword : t.resetPassword.showPassword}
                title={showPassword ? t.resetPassword.hidePassword : t.resetPassword.showPassword}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || googleLoading}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{t.auth.loginButton}</span>
              </>
            )}
          </button>
        </form>

        <OrDividerAndGoogleButton
          loading={googleLoading}
          onClick={() => void handleContinueWithGoogle(setError)}
        />

        <p className="text-center text-sm text-slate-600">
          {t.auth.noAccount}{' '}
          <Link to="/signup" className="font-semibold text-[#2563EB] hover:underline">
            {t.auth.createAccount}
          </Link>
        </p>

        <p className="border-t border-slate-100 pt-4 text-xs text-slate-500 flex items-start gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
          <span>{t.auth.securityReminder}</span>
        </p>
      </div>
    </div>
  );
};

export const SignupPage: React.FC = () => {
  const {t} = useLocalization();
  const {
    authUser,
    authInitialized,
    profileLoading,
    pendingServiceToApply,
    saveCustomerProfile,
    whatsappConsent,
    setWhatsappConsent,
  } = usePreviewState();
  const {
    googleLoading,
    handleContinueWithGoogle,
    finishAuthRedirect,
  } = useGoogleAuthFlow();

  const [fullName, setFullName] = useState('');
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authInitialized && !profileLoading && authUser && pendingServiceToApply) {
      finishAuthRedirect();
    }
  }, [authInitialized, profileLoading, authUser, pendingServiceToApply]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim();
    const cleanDistrict = district.trim();
    const cleanMobile = mobile.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!stateName || cleanDistrict.length < 2) {
      setError('Please select your State/UT and enter your District.');
      return;
    }
    if (!isValidIndianMobile(cleanMobile)) {
      setError(INVALID_MOBILE_MSG);
      return;
    }
    if (password.length < 8) {
      setError('Please choose a password of at least 8 characters.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const cred = await createUserWithEmailAndPassword(
        auth,
        mobileToAuthEmail(cleanMobile),
        password
      );
      await updateProfile(cred.user, {displayName: cleanName});
      await saveCustomerProfile(
        {
          fullName: cleanName,
          mobile: cleanMobile,
          state: stateName,
          district: cleanDistrict,
          whatsappOptIn: whatsappConsent,
          authProvider: 'mobile',
        },
        true,
        cred.user
      );
      finishAuthRedirect();
    } catch (err: unknown) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as {code?: string}).code)
          : '';
      if (code === 'auth/email-already-in-use') {
        setError('This mobile number is already registered. Please Sign In instead.');
      } else if (code === 'auth/weak-password') {
        setError('Please choose a stronger password (minimum 8 characters).');
      } else if (code === 'auth/network-request-failed') {
        setError('Network error. Please check your internet connection and retry.');
      } else {
        setError('Unable to create your account right now. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-5">
        {pendingServiceToApply && (
          <PendingApplyNotice serviceName={pendingServiceToApply.serviceName} />
        )}

        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.auth.signupTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.auth.signupSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="su-name" className="block text-sm font-medium text-slate-800 mb-1">
              {t.auth.fullName}
            </label>
            <input
              id="su-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Priya Verma"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="su-state" className="block text-sm font-medium text-slate-800 mb-1">
                {t.auth.state}
              </label>
              <select
                id="su-state"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="">{t.auth.selectState}</option>
                {INDIAN_STATES_AND_UTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="su-district" className="block text-sm font-medium text-slate-800 mb-1">
                {t.auth.district}
              </label>
              <input
                id="su-district"
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Lucknow"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="su-mobile" className="block text-sm font-medium text-slate-800 mb-1">
              {t.auth.mobile}
            </label>
            <div className="flex">
              <span className="inline-flex items-center rounded-l-xl border border-r-0 border-slate-300 bg-slate-100 px-3 font-mono text-sm text-slate-600">
                +91
              </span>
              <input
                id="su-mobile"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                placeholder="9876543210"
                className="h-11 w-full rounded-r-xl border border-slate-300 bg-white px-3 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="su-password" className="block text-sm font-medium text-slate-800 mb-1">
              {t.auth.password}
            </label>
            <div className="relative">
              <input
                id="su-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white ps-3 pe-10 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t.resetPassword.hidePassword : t.resetPassword.showPassword}
                title={showPassword ? t.resetPassword.hidePassword : t.resetPassword.showPassword}
                className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Addendum A5: Strict Optional Unchecked-By-Default WhatsApp Opt-In */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={whatsappConsent}
                onChange={(e) => setWhatsappConsent(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span className="text-xs leading-relaxed text-slate-800">
                <span className="font-medium block">{t.auth.whatsappConsentLabel}</span>
                <span className="text-slate-500 block mt-0.5">{t.auth.whatsappConsentHint}</span>
              </span>
            </label>
          </div>

          {error && (
            <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || googleLoading}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Creating Account...</span>
              </>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <OrDividerAndGoogleButton
          loading={googleLoading}
          onClick={() => void handleContinueWithGoogle(setError)}
        />

        <p className="text-center text-sm text-slate-600">
          {t.auth.haveAccount}{' '}
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            {t.auth.signInLink}
          </Link>
        </p>
      </div>
    </div>
  );
};

export const OtpVerifyPage: React.FC = () => {
  const {t} = useLocalization();
  const location = useLocation();
  const navigate = useNavigate();
  const {pendingServiceToApply, setPendingServiceToApply, returnPage} = usePreviewState();

  const routeMobile = (location.state as {mobile?: string} | null)?.mobile;

  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(60);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((c) => Math.max(0, c - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setNotice('Please enter a valid 6-digit OTP code.');
      return;
    }
    if (pendingServiceToApply?.applyPath) {
      const targetApplyPath = pendingServiceToApply.applyPath;
      setPendingServiceToApply(null);
      navigate(targetApplyPath, {replace: true});
      return;
    }
    const targetPath = returnPage && !isAuthRoutePath(returnPage) ? returnPage : '/';
    navigate(targetPath, {replace: true});
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-5">
        {pendingServiceToApply && (
          <PendingApplyNotice serviceName={pendingServiceToApply.serviceName} />
        )}

        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.auth.otpTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {routeMobile
              ? `Enter the 6-digit verification code sent to +91 ${routeMobile}.`
              : t.auth.otpSubtitle}
          </p>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label htmlFor="otp-input" className="block text-sm font-medium text-slate-800 mb-1">
              6-Digit OTP Code
            </label>
            <input
              id="otp-input"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="000000"
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-center font-mono text-xl tracking-[0.4em] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all cursor-pointer"
          >
            {t.auth.otpVerifyButton}
          </button>
        </form>

        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            {cooldown > 0 ? `${t.auth.otpResendIn} ${cooldown}s` : 'Ready to resend'}
          </span>
          <button
            type="button"
            disabled={cooldown > 0}
            onClick={() => setCooldown(60)}
            className="font-semibold text-[#2563EB] disabled:text-slate-400 hover:underline"
          >
            {t.auth.otpResendNow}
          </button>
        </div>

        {notice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
            <span>{notice}</span>
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 flex justify-between text-xs">
          <Link to="/signup" className="text-slate-600 hover:text-[#2563EB] transition-colors">
            ← Back to Sign Up
          </Link>
          <Link to="/login" className="font-semibold text-[#2563EB] hover:underline">
            Sign In Instead →
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const {t} = useLocalization();
  const {googleLoading, handleContinueWithGoogle} = useGoogleAuthFlow();

  const [step, setStep] = useState<'phone' | 'otp' | 'password' | 'success'>('phone');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleStartOver = () => {
    setStep('phone');
    setError('');
    setOtp('');
    setResetToken('');
    setNewPassword('');
    setConfirmPassword('');
  };

  const requestResetOtp = async (isResend: boolean) => {
    const cleanPhone = mobile.trim();
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError(t.resetPassword.errInvalidMobile);
      return;
    }

    setError('');
    if (isResend) {
      setResending(true);
    } else {
      setSubmitting(true);
    }

    try {
      const response = await fetch('/api/send-reset-otp', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({phone: cleanPhone}),
      });
      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        retryAfterSeconds?: number;
      };

      if (!response.ok || !data.success) {
        if (response.status === 429 && typeof data.retryAfterSeconds === 'number') {
          setCooldown(data.retryAfterSeconds);
        }
        setError(data.error || t.resetPassword.errGenericSend);
        return;
      }

      setCooldown(60);
      setOtp('');
      setResetToken('');
      setStep('otp');
    } catch {
      setError(t.resetPassword.errGenericSend);
    } finally {
      setSubmitting(false);
      setResending(false);
    }
  };

  const handleSendOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void requestResetOtp(false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = mobile.trim();
    const cleanOtp = otp.trim();

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setError(t.resetPassword.errInvalidMobile);
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError(t.resetPassword.errInvalidOtp);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/verify-reset-otp', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          phone: cleanPhone,
          otp: cleanOtp,
          verifyOnly: true,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        verified?: boolean;
        resetToken?: string;
        error?: string;
      };

      if (!response.ok || !data.success || !data.verified || !data.resetToken) {
        setError(data.error || t.resetPassword.errGenericVerify);
        return;
      }

      setResetToken(data.resetToken);
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
      setStep('password');
    } catch {
      setError(t.resetPassword.errGenericVerify);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = mobile.trim();

    if (!resetToken) {
      setStep('otp');
      setError(t.resetPassword.errGenericVerify);
      return;
    }
    if (newPassword.length < 8) {
      setError(t.resetPassword.errPasswordShort);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t.resetPassword.errPasswordMismatch);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/verify-reset-otp', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          phone: cleanPhone,
          resetToken,
          newPassword,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
      };

      if (!response.ok || !data.success) {
        setError(data.error || t.resetPassword.errGenericVerify);
        return;
      }

      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');
      setOtp('');
      setStep('success');
    } catch {
      setError(t.resetPassword.errGenericVerify);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.resetPassword.title}</h1>
          {step !== 'success' && (
            <p className="mt-1.5 text-sm text-slate-600">
              {step === 'password' ? t.resetPassword.subtitleStep2 : t.resetPassword.subtitle}
            </p>
          )}
        </div>

        {step === 'phone' && (
          <form onSubmit={handleSendOtpSubmit} className="space-y-4" noValidate>
            <div>
              <label htmlFor="fp-mobile" className="block text-sm font-medium text-slate-800 mb-1">
                {t.resetPassword.mobileLabel}
              </label>
              <div className="flex" dir="ltr">
                <span className="inline-flex items-center rounded-l-xl border border-r-0 border-slate-300 bg-slate-100 px-3 font-mono text-sm text-slate-600">
                  +91
                </span>
                <input
                  id="fp-mobile"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="h-11 w-full rounded-r-xl border border-slate-300 bg-white px-3 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.resetPassword.sendingOtp}</span>
                </>
              ) : (
                <span>{t.resetPassword.sendOtpButton}</span>
              )}
            </button>
          </form>
        )}

        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
            <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-blue-50/75 p-3 text-xs text-slate-700">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
              <div className="space-y-1">
                <p>
                  {t.resetPassword.otpSentBanner}{' '}
                  <span className="font-mono font-semibold text-[#0F172A]" dir="ltr">
                    +91 {mobile}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={handleStartOver}
                  className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  {t.resetPassword.changeNumber}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="fp-otp" className="block text-sm font-medium text-slate-800 mb-1">
                {t.resetPassword.otpLabel}
              </label>
              <input
                id="fp-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                dir="ltr"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="000000"
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-center font-mono text-xl tracking-[0.4em] text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="flex items-start gap-1.5 text-xs font-medium text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || googleLoading || resending}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.resetPassword.verifyingOtp}</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{t.resetPassword.verifyOtpButton}</span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
              <span>
                {cooldown > 0
                  ? `${t.resetPassword.resendIn} ${cooldown}s`
                  : t.resetPassword.resendReady}
              </span>
              <button
                type="button"
                disabled={cooldown > 0 || resending || submitting}
                onClick={() => void requestResetOtp(true)}
                className="font-semibold text-[#2563EB] disabled:text-slate-400 hover:underline cursor-pointer disabled:cursor-not-allowed"
              >
                {resending ? t.resetPassword.sendingOtp : t.resetPassword.resendButton}
              </button>
            </div>
          </form>
        )}

        {step === 'password' && (
          <form onSubmit={handleSetNewPassword} className="space-y-4" noValidate>
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/85 p-3 text-xs text-emerald-950"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <div className="space-y-0.5">
                <p className="font-semibold">
                  {t.resetPassword.otpVerifiedTitle}{' '}
                  <span className="font-mono font-bold" dir="ltr">
                    +91 {mobile}
                  </span>
                </p>
                <p className="text-emerald-800">{t.resetPassword.otpVerifiedBody}</p>
              </div>
            </div>

            <div>
              <label htmlFor="fp-new-password" className="block text-sm font-medium text-slate-800 mb-1">
                {t.resetPassword.newPasswordLabel}
              </label>
              <div className="relative">
                <input
                  id="fp-new-password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={t.resetPassword.newPasswordPlaceholder}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white ps-3 pe-10 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((v) => !v)}
                  aria-label={showNewPassword ? t.resetPassword.hidePassword : t.resetPassword.showPassword}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showNewPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="fp-confirm-password" className="block text-sm font-medium text-slate-800 mb-1">
                {t.resetPassword.confirmPasswordLabel}
              </label>
              <div className="relative">
                <input
                  id="fp-confirm-password"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t.resetPassword.confirmPasswordPlaceholder}
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white ps-3 pe-10 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={
                    showConfirmPassword ? t.resetPassword.hidePassword : t.resetPassword.showPassword
                  }
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="space-y-1.5 text-xs font-medium text-red-700">
                <p className="flex items-start gap-1.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </p>
                <button
                  type="button"
                  onClick={handleStartOver}
                  className="font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  {t.resetPassword.changeNumber}
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || googleLoading}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 disabled:opacity-60 transition-all cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{t.resetPassword.resetting}</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  <span>{t.resetPassword.resetButton}</span>
                </>
              )}
            </button>
          </form>
        )}

        {step === 'success' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-center space-y-2">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-600" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#0F172A]">{t.resetPassword.successTitle}</h2>
              <p className="text-xs leading-relaxed text-slate-600">{t.resetPassword.successBody}</p>
            </div>
            <Link
              to="/login"
              className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
            >
              {t.resetPassword.goToSignIn}
            </Link>
          </div>
        )}

        {step !== 'success' && (
          <OrDividerAndGoogleButton
            loading={googleLoading}
            onClick={() => void handleContinueWithGoogle(setError)}
            orLabel={t.resetPassword.orLabel}
            continueLabel={t.resetPassword.continueGoogle}
            loadingLabel={t.resetPassword.signingInGoogle}
          />
        )}

        {step !== 'success' && (
          <Link to="/login" className="block text-center text-sm font-semibold text-[#2563EB] hover:underline">
            ← {t.resetPassword.backToSignIn}
          </Link>
        )}
      </div>
    </div>
  );
};
