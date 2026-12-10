import React, {useEffect, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {AlertCircle, CheckCircle2, Info, Lock, ShieldCheck} from 'lucide-react';
import {INDIAN_STATES_AND_UTS} from '../data/indianStates';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';

export const LoginPage: React.FC = () => {
  const {t} = useLocalization();
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setError('');
    navigate('/dashboard');
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.auth.loginTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.auth.loginSubtitle}</p>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
          <span>
            Milestone 1 UI Preview: Validates form rules locally and opens the Customer Portal UI preview. Real password hashing & server sessions connect in Milestone 2.
          </span>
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
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            <span>{t.auth.loginButton}</span>
          </button>
        </form>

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
  const {whatsappConsent, setWhatsappConsent} = usePreviewState();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!stateName || district.trim().length < 2) {
      setError('Please select your State/UT and enter your District.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (password.length < 8) {
      setError('Please choose a password of at least 8 characters.');
      return;
    }
    setError('');
    navigate('/verify-otp', {state: {mobile: mobile.trim()}});
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-5">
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
            <input
              id="su-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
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
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
          >
            {t.auth.signupButton}
          </button>
        </form>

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
      setNotice('Please enter a 6-digit OTP to test the UI layout.');
      return;
    }
    setNotice(
      'UI Preview Only: Real server-side OTP verification via MSG91 connects in Milestone 2. We never fake OTP verification.'
    );
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">{t.auth.otpTitle}</h1>
          <p className="mt-1.5 text-sm text-slate-600">{t.auth.otpSubtitle}</p>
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
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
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
          <Link to="/dashboard" className="font-semibold text-[#2563EB] hover:underline">
            Explore Customer Portal Preview →
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [mobile, setMobile] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Reset Password</h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Password resets require server-side OTP verification to your registered mobile number.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="fp-mobile" className="block text-sm font-medium text-slate-800 mb-1">
              Registered 10-Digit Mobile Number
            </label>
            <input
              id="fp-mobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
              placeholder="9876543210"
              className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
          >
            Send Reset OTP (UI Preview)
          </button>
        </form>

        {submitted && (
          <div className="flex items-start gap-2 rounded-xl border border-blue-200/70 bg-blue-50/70 p-3 text-xs text-slate-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
            <span>
              Milestone 1 UI Preview only — no real SMS OTP was dispatched. Live MSG91 password reset will be wired in Milestone 2.
            </span>
          </div>
        )}

        <Link to="/login" className="block text-center text-sm font-semibold text-[#2563EB] hover:underline">
          ← Back to Sign In
        </Link>
      </div>
    </div>
  );
};
