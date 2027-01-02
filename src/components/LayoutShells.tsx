import React, {useEffect, useRef, useState} from 'react';
import {Link, NavLink, useLocation, useNavigate} from 'react-router-dom';
import {
  Bell,
  Briefcase,
  ChevronDown,
  ClipboardList,
  FileText,
  FolderLock,
  Home,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Package,
  Settings,
  Shield,
  ShoppingBag,
  User,
  Users,
  X,
} from 'lucide-react';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {LanguageDropdown} from './LanguageDropdown';
import {OfflineIndicator, PWAInstallButton} from './PWAControls';

const ORDERS_TRACKING_LABELS: Record<string, string> = {
  en: 'Orders Tracking',
  hi: 'ऑर्डर ट्रैकिंग',
  mr: 'ऑर्डर ट्रॅकिंग',
  bn: 'অর্ডার ট্র্যাকিং',
  ta: 'ஆர்டர் கண்காணிப்பு',
  te: 'ఆర్డర్ ట్రాకింగ్',
  gu: 'ઓર્ડર ટ્રેકિંગ',
  kn: 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್',
  ml: 'ഓർഡർ ട്രാക്കിംഗ്',
  pa: 'ਆਰਡਰ ਟਰੈਕਿੰਗ',
  or: 'ଅର୍ଡର ଟ୍ରାକିଂ',
  as: 'অৰ্ডাৰ ট্ৰেকিং',
  ur: 'آرڈر ٹریکنگ',
  mai: 'ऑर्डर ट्रैकिंग',
  kok: 'ऑर्डर ट्रॅकिंग',
};

const SIGN_OUT_LABELS: Record<string, string> = {
  en: 'Sign Out',
  hi: 'साइन आउट',
  mr: 'साइन आउट',
  bn: 'সাইন আউট',
  ta: 'வெளியேறு',
  te: 'సైన్ అవుట్',
  gu: 'સાઇન આઉટ',
  kn: 'ಸೈನ್ ಔಟ್',
  ml: 'സൈൻ ഔട്ട്',
  pa: 'ਸਾਈਨ ਆਊਟ',
  or: 'ସାଇନ୍ ଆଉଟ୍',
  as: 'ছাইন আউট',
  ur: 'سائن آؤٹ',
  mai: 'साइन आउट',
  kok: 'साइन आउट',
};

function isSyntheticMobileEmail(email?: string | null): boolean {
  if (!email) return true;
  const lower = email.toLowerCase();
  return lower.endsWith('@bharatcenter.in') || lower.endsWith('@mobile.bharatcenter.in');
}

const DesktopTopNavLinks: React.FC = () => {
  const {locale, t} = useLocalization();
  const ordersTrackingLabel = ORDERS_TRACKING_LABELS[locale] ?? ORDERS_TRACKING_LABELS.en;
  const navLinkClass = ({isActive}: {isActive: boolean}) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1.5 ${
      isActive
        ? 'text-[#1D63D8] font-semibold border-b-2 border-[#1D63D8]'
        : 'text-[#334E68] hover:text-[#0D2554]'
    }`;

  return (
    <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
      <NavLink to="/" end className={navLinkClass}>
        {t.nav.home}
      </NavLink>
      <NavLink to="/services" className={navLinkClass}>
        {t.nav.services}
      </NavLink>
      <NavLink to="/orders" className={navLinkClass}>
        {ordersTrackingLabel}
      </NavLink>
      <NavLink to="/faqs" className={navLinkClass}>
        {t.nav.faqs}
      </NavLink>
      <NavLink to="/how-it-works" className={navLinkClass}>
        {t.nav.aboutUs}
      </NavLink>
    </nav>
  );
};

const DesktopAccountMenu: React.FC = () => {
  const {locale, t} = useLocalization();
  const {
    authUser,
    authInitialized,
    customerProfile,
    logoutCustomer,
    setPendingServiceToApply,
    setReturnPage,
  } = usePreviewState();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  if (!authInitialized) {
    return (
      <div
        className="hidden md:block h-10 w-[138px] rounded-full bg-slate-200/80 animate-pulse shrink-0"
        aria-hidden="true"
      />
    );
  }

  if (!authUser) {
    return (
      <Link
        to="/signup"
        onClick={() => {
          const isAuthRoute =
            location.pathname.startsWith('/login') ||
            location.pathname.startsWith('/signup') ||
            location.pathname.startsWith('/verify-otp') ||
            location.pathname.startsWith('/forgot-password') ||
            location.pathname.startsWith('/reset-password');
          if (!isAuthRoute) {
            setReturnPage(`${location.pathname}${location.search}${location.hash}`);
            setPendingServiceToApply(null);
          }
        }}
        className="hidden md:inline-flex items-center justify-center rounded-full bg-[#0D2554] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#163675] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
      >
        {t.nav.loginRegister}
      </Link>
    );
  }

  const fullName =
    customerProfile?.fullName?.trim() || authUser.displayName?.trim() || t.nav.profile;
  const firstName = fullName.split(/\s+/)[0] || fullName;
  const avatarInitial = (fullName.charAt(0) || 'U').toUpperCase();
  const photoUrl = !imgError ? customerProfile?.photoURL || authUser.photoURL || '' : '';
  const contactSubtitle =
    customerProfile?.mobile?.trim() ||
    (!isSyntheticMobileEmail(customerProfile?.email) ? customerProfile?.email : '') ||
    (!isSyntheticMobileEmail(authUser.email) ? authUser.email : '') ||
    '';

  const ordersTrackingLabel = ORDERS_TRACKING_LABELS[locale] ?? ORDERS_TRACKING_LABELS.en;
  const signOutLabel = SIGN_OUT_LABELS[locale] ?? SIGN_OUT_LABELS.en;

  const handleSignOut = async () => {
    setOpen(false);
    await logoutCustomer();
    navigate('/');
  };

  return (
    <div ref={menuRef} className="relative hidden md:block shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${fullName} account menu`}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-[#DCE7F5] bg-white pl-1.5 pr-3 text-sm font-semibold text-[#0D2554] shadow-[0_2px_8px_-3px_rgba(13,37,84,0.12)] hover:border-[#1D63D8] hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap"
      >
        {photoUrl ? (
          <img
            src={photoUrl}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-7 w-7 rounded-full object-cover shrink-0 border border-[#DCE7F5]"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0D2554] text-xs font-bold text-white shrink-0"
          >
            {avatarInitial}
          </span>
        )}
        <span className="max-w-[110px] truncate">{firstName}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#64748B] transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#DCE7F5] bg-white p-1.5 shadow-[0_14px_34px_-12px_rgba(13,37,84,0.22)] z-50"
        >
          <div className="border-b border-[#EDF2F7] px-3 py-2.5">
            <p className="truncate text-sm font-bold text-[#0D2554]">{fullName}</p>
            {contactSubtitle && (
              <p className="mt-0.5 truncate text-xs text-[#64748B]">{contactSubtitle}</p>
            )}
          </div>

          <div className="py-1 space-y-0.5">
            <Link
              to="/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#334E68] hover:bg-[#EBF3FF] hover:text-[#1D63D8] transition-colors"
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.nav.dashboard}</span>
            </Link>
            <Link
              to="/orders"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#334E68] hover:bg-[#EBF3FF] hover:text-[#1D63D8] transition-colors"
            >
              <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{ordersTrackingLabel}</span>
            </Link>
            <Link
              to="/documents"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#334E68] hover:bg-[#EBF3FF] hover:text-[#1D63D8] transition-colors"
            >
              <FolderLock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.nav.myDocuments}</span>
            </Link>
            <Link
              to="/settings"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#334E68] hover:bg-[#EBF3FF] hover:text-[#1D63D8] transition-colors"
            >
              <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.nav.profile}</span>
            </Link>
          </div>

          <div className="border-t border-[#EDF2F7] pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => void handleSignOut()}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{signOutLabel}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const LanguageSwitcher: React.FC<{compact?: boolean; dark?: boolean}> = ({
  compact = false,
  dark = false,
}) => <LanguageDropdown compact={compact} dark={dark} />;

/**
 * Native App-Style Fixed Mobile Bottom Navigation Bar matching the Bharat Center reference UI
 * Strictly mobile-only (`md:hidden`) so desktop layouts stay completely untouched.
 */
export const MobileBottomNav: React.FC = () => {
  const {t} = useLocalization();
  const {unreadCount} = usePreviewState();
  const location = useLocation();
  const path = location.pathname;

  if (path.startsWith('/admin')) {
    return null;
  }

  const tabs = [
    {
      to: '/',
      label: t.nav.home,
      icon: Home,
      isActive: path === '/' || path === '/dashboard',
      badge: 0,
    },
    {
      to: '/services',
      label: t.nav.services,
      icon: LayoutGrid,
      isActive: path.startsWith('/services'),
      badge: 0,
    },
    {
      to: '/orders',
      label: t.nav.ordersShort,
      icon: ClipboardList,
      isActive: path.startsWith('/orders') || path.startsWith('/checkout'),
      badge: 0,
    },
    {
      to: '/notifications',
      label: t.nav.alerts,
      icon: Bell,
      isActive: path.startsWith('/notifications'),
      badge: unreadCount,
    },
    {
      to: '/settings',
      label: t.nav.profile,
      icon: User,
      isActive:
        path.startsWith('/settings') ||
        path.startsWith('/documents') ||
        path.startsWith('/support') ||
        path.startsWith('/login') ||
        path.startsWith('/signup') ||
        path.startsWith('/admin'),
      badge: 0,
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-[#E4ECF6] bg-white shadow-[0_-4px_18px_-6px_rgba(13,37,84,0.1)] md:hidden pb-safe"
    >
      <div className="grid grid-cols-5 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isHomeActive = tab.to === '/' && tab.isActive;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={tab.isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center px-1 pt-1 transition-colors ${
                tab.isActive ? 'text-[#F5931E]' : 'text-[#0D2554]/80 hover:text-[#0D2554]'
              }`}
            >
              {/* Crisp top active indicator bar */}
              {tab.isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 h-[3px] w-12 -translate-x-1/2 rounded-b-full bg-[#F5931E]"
                />
              )}
              <span className="relative inline-flex">
                <Icon
                  strokeWidth={tab.isActive ? 2 : 1.75}
                  fill={isHomeActive ? '#F5931E' : 'none'}
                  className="h-[22px] w-[22px] shrink-0"
                  aria-hidden="true"
                />
                {tab.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#DC2626] px-1 text-[10px] font-bold text-white tabular-nums ring-2 ring-white">
                    {tab.badge}
                  </span>
                )}
              </span>
              <span
                className={`mt-1 text-[11px] leading-none truncate max-w-full ${
                  tab.isActive ? 'font-bold text-[#F5931E]' : 'font-medium text-[#0D2554]'
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export const PublicLayout: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {locale, t} = useLocalization();
  const {basket, unreadCount} = usePreviewState();
  const [tabletMenuOpen, setTabletMenuOpen] = useState(false);
  const ordersTrackingLabel = ORDERS_TRACKING_LABELS[locale] ?? ORDERS_TRACKING_LABELS.en;

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FD] text-[#0D2554] pb-20 md:pb-0">
      {/* Clean White Sticky App Header */}
      <header className="sticky top-0 z-30 border-b border-[#E6EEF8] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 sm:gap-6 px-4 sm:px-6">
          {/* Left: Brand Logo */}
          <Link
            to="/"
            onClick={() => setTabletMenuOpen(false)}
            className="flex items-center whitespace-nowrap shrink-0 group"
          >
            <img
              src="/logo.png"
              alt="Bharat Center"
              className="h-10 w-auto object-contain shrink-0 transition-transform group-hover:scale-[1.03]"
            />
          </Link>

          {/* Center: Shared Single-Line Desktop Navigation Links */}
          <DesktopTopNavLinks />

          {/* Right: Language Pill + Circular Notification Bell + Desktop Login CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <LanguageSwitcher compact />

            {basket.length > 0 && (
              <Link
                to="/checkout"
                className="relative inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EBF3FF] px-3 text-xs font-bold text-[#1D63D8] hover:bg-blue-100/80 transition-colors whitespace-nowrap"
                aria-label={`${t.nav.basket} (${basket.length})`}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">{basket.length}</span>
              </Link>
            )}

            {/* Circular Notification Bell visible on both mobile and desktop */}
            <Link
              to="/notifications"
              className="relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#DCE7F5] bg-[#F8FAFC] text-[#0D2554] shadow-[0_2px_8px_-3px_rgba(13,37,84,0.12)] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
              aria-label={`${t.nav.notifications} (${unreadCount} unread)`}
            >
              <Bell strokeWidth={1.85} className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#DC2626] ring-2 ring-white" />
              )}
            </Link>

            {/* Desktop/Tablet Auth State: Skeleton while initializing, Account Menu when signed in, Login / Register when signed out */}
            <DesktopAccountMenu />

            {/* Tablet-only Menu Toggle (md to lg) */}
            <button
              type="button"
              onClick={() => setTabletMenuOpen((v) => !v)}
              className="hidden md:inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-full border border-[#DCE7F5] bg-white text-[#0D2554] hover:bg-[#F5F8FD] transition-colors"
              aria-label="Toggle navigation menu"
              aria-expanded={tabletMenuOpen}
            >
              {tabletMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Tablet Expandable Menu */}
        {tabletMenuOpen && (
          <div className="hidden md:block lg:hidden border-t border-[#E6EEF8] bg-white px-6 py-4 shadow-md">
            <nav className="flex flex-wrap items-center gap-2" aria-label="Tablet menu">
              <Link
                to="/"
                onClick={() => setTabletMenuOpen(false)}
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-[#0D2554] hover:bg-[#EBF3FF] hover:text-[#1D63D8]"
              >
                {t.nav.home}
              </Link>
              <Link
                to="/services"
                onClick={() => setTabletMenuOpen(false)}
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-[#0D2554] hover:bg-[#EBF3FF] hover:text-[#1D63D8]"
              >
                {t.nav.services}
              </Link>
              <Link
                to="/orders"
                onClick={() => setTabletMenuOpen(false)}
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-[#0D2554] hover:bg-[#EBF3FF] hover:text-[#1D63D8]"
              >
                {ordersTrackingLabel}
              </Link>
              <Link
                to="/faqs"
                onClick={() => setTabletMenuOpen(false)}
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-[#0D2554] hover:bg-[#EBF3FF] hover:text-[#1D63D8]"
              >
                {t.nav.faqs}
              </Link>
              <Link
                to="/how-it-works"
                onClick={() => setTabletMenuOpen(false)}
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-[#0D2554] hover:bg-[#EBF3FF] hover:text-[#1D63D8]"
              >
                {t.nav.aboutUs}
              </Link>
              <Link
                to="/dashboard"
                onClick={() => setTabletMenuOpen(false)}
                className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-[#0D2554] hover:bg-[#EBF3FF] hover:text-[#1D63D8]"
              >
                {t.nav.customerPreview}
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 min-w-0">{children}</main>

      {/* Deep Navy Blue 4-Column Footer (#102A43) */}
      <footer className="relative bg-[#102A43] text-slate-200">
        <div className="tricolour-bar h-[3px] w-full" aria-hidden="true" />

        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {/* Column 1: Bharat Center */}
            <div className="space-y-4">
              <Link
                to="/"
                className="inline-flex items-center rounded-xl bg-white px-3.5 py-2 shadow-sm transition-transform hover:scale-[1.02]"
              >
                <img
                  src="/logo.png"
                  alt="Bharat Center"
                  className="h-10 w-auto object-contain"
                />
              </Link>
              <p className="text-xs leading-relaxed text-slate-300/90 max-w-xs">
                {t.footer.description}
              </p>
              <div className="pt-1">
                <PWAInstallButton variant="dark" />
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">
                {t.footer.quickLinksHeading}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    {t.nav.home}
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-white transition-colors">
                    {t.nav.services}
                  </Link>
                </li>
                <li>
                  <Link
                    to="/orders"
                    className="hover:text-white transition-colors"
                  >
                    {ordersTrackingLabel}
                  </Link>
                </li>
                <li>
                  <Link to="/faqs" className="hover:text-white transition-colors">
                    {t.nav.faqs}
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="hover:text-white transition-colors">
                    {t.nav.aboutUs}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Important Links */}
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">
                {t.footer.importantLinksHeading}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link to="/dashboard" className="hover:text-white transition-colors">
                    {t.nav.customerPreview}
                  </Link>
                </li>
                <li>
                  <Link to="/orders" className="hover:text-white transition-colors">
                    {t.nav.myOrders}
                  </Link>
                </li>
                <li>
                  <Link to="/documents" className="hover:text-white transition-colors">
                    {t.nav.myDocuments}
                  </Link>
                </li>
                <li>
                  <Link to="/support" className="hover:text-white transition-colors">
                    {t.footer.supportCenter}
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition-colors">
                    {t.nav.adminPreview}
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact Us */}
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide">
                {t.footer.contactUsHeading}
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                <li>
                  <a
                    href="mailto:support@bharatcenter.com"
                    className="hover:text-white transition-colors break-all"
                  >
                    support@bharatcenter.com
                  </a>
                </li>
                <li className="text-slate-300/90">services.bharatcenter.com</li>
                <li className="text-xs leading-relaxed text-slate-400">
                  {t.footer.allStatesNote}
                </li>
                <li className="pt-1">
                  <Link
                    to="/support"
                    className="inline-flex items-center text-sm font-semibold text-[#93C5FD] hover:text-white transition-colors"
                  >
                    {t.footer.openSupportDesk}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Legal & Copyright Bar */}
          <div className="mt-12 border-t border-white/15 pt-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                {t.footer.privacyPolicy}
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                {t.footer.termsConditions}
              </Link>
              <Link to="/terms#disclaimer" className="hover:text-white transition-colors">
                {t.footer.disclaimer}
              </Link>
              <Link to="/refund-policy" className="hover:text-white transition-colors">
                {t.footer.refundPolicy}
              </Link>
            </div>
            <p>© {new Date().getFullYear()} {t.footer.rights}</p>
          </div>
        </div>
      </footer>

      <MobileBottomNav />
      <OfflineIndicator />
    </div>
  );
};

export const CustomerLayout: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {t} = useLocalization();
  const {unreadCount, basket} = usePreviewState();
  const location = useLocation();

  const sidebarItems = [
    {to: '/dashboard', label: t.nav.dashboard, icon: LayoutDashboard},
    {to: '/services', label: t.nav.services, icon: Briefcase},
    {to: '/orders', label: t.nav.myOrders, icon: ClipboardList},
    {to: '/documents', label: t.nav.myDocuments, icon: FolderLock},
    {to: '/notifications', label: t.nav.notifications, icon: Bell},
    {to: '/settings', label: t.nav.profile, icon: Settings},
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FD] text-[#0D2554] pb-24 md:pb-0">
      {/* Unified Sticky Header matching Home, Services, FAQs & About Us */}
      <header className="sticky top-0 z-30 border-b border-[#E6EEF8] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 sm:gap-6 px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center whitespace-nowrap shrink-0 group"
          >
            <img
              src="/logo.png"
              alt="Bharat Center"
              className="h-10 w-auto object-contain shrink-0 transition-transform group-hover:scale-[1.03]"
            />
          </Link>

          {/* Shared Single-Line Desktop Top Navigation Links */}
          <DesktopTopNavLinks />

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <LanguageSwitcher compact />
            {basket.length > 0 && (
              <Link
                to="/checkout"
                className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EBF3FF] px-3 text-xs font-bold text-[#1D63D8] hover:bg-blue-100/80 transition-colors"
                aria-label={t.nav.basket}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">{basket.length}</span>
              </Link>
            )}
            <Link
              to="/notifications"
              className="relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#DCE7F5] bg-[#F8FAFC] text-[#0D2554] shadow-[0_2px_8px_-3px_rgba(13,37,84,0.12)] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
              aria-label={`${t.nav.notifications} (${unreadCount})`}
            >
              <Bell strokeWidth={1.85} className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#DC2626] ring-2 ring-white" />
              )}
            </Link>
            {/* Mobile-only profile icon (unchanged mobile layout) */}
            <Link
              to="/settings"
              aria-label={t.nav.profile}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-[#DCE7F5] bg-[#EBF3FF]/70 text-[#102A43] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
            >
              <User strokeWidth={1.85} className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
            {/* Shared Desktop/Tablet Auth Menu (skeleton -> signed-in profile menu / Login / Register) */}
            <DesktopAccountMenu />
          </div>
        </div>
      </header>

      {/* Tablet-only Horizontal Workspace Sub-Nav (md to lg) */}
      <div className="hidden md:block lg:hidden border-b border-[#DCE7F5] bg-white px-6 py-2">
        <nav className="flex items-center gap-2 overflow-x-auto no-scrollbar" aria-label="Tablet workspace navigation">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === '/dashboard'
                ? location.pathname === '/dashboard'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-[#334E68] hover:bg-[#EBF3FF] hover:text-[#102A43]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Full-width centered content container (no desktop left sidebar) */}
      <main className="mx-auto w-full max-w-7xl flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8">
        {children}
      </main>

      <MobileBottomNav />
      <OfflineIndicator />
    </div>
  );
};

export const AdminLayout: React.FC<{
  activeSection: string;
  onSelectSection: (section: string) => void;
  children: React.ReactNode;
}> = ({activeSection, onSelectSection, children}) => {
  const {t} = useLocalization();

  const items = [
    {id: 'overview', label: t.admin.overview, icon: LayoutDashboard},
    {id: 'orders', label: t.admin.orders, icon: Package},
    {id: 'unassigned', label: t.admin.unassigned, icon: ClipboardList},
    {id: 'services', label: t.admin.services, icon: FileText},
    {id: 'customers', label: t.admin.customers, icon: Users},
    {id: 'audit', label: t.admin.audit, icon: Shield},
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#090D16]/95 backdrop-blur-md text-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group focus:outline-none"
          >
            <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 shadow-xs shrink-0 transition-transform group-hover:scale-[1.02]">
              <img
                src="/logo.png"
                alt="Bharat Center"
                className="h-7 w-auto object-contain"
              />
            </span>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">/</span>
            <span className="hidden sm:inline text-xs font-medium text-blue-300 group-hover:text-blue-200 transition-colors truncate">
              {t.admin.title}
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher compact dark />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
        <aside className="border-b border-slate-200/80 bg-white lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
          <nav
            className="flex overflow-x-auto gap-1 p-3 lg:flex-col lg:overflow-visible"
            aria-label="Owner Admin navigation"
          >
            {items.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 text-sm font-medium whitespace-nowrap transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
          <div className="hidden lg:block px-4 py-4 border-t border-slate-100 text-[11px] leading-relaxed text-slate-500">
            <p className="font-semibold text-slate-700">{t.admin.scopeBadge}</p>
            <p className="mt-1">{t.admin.internalNoteWarning}</p>
          </div>
          <div className="hidden lg:block mt-auto border-t border-slate-100 p-3">
            <Link
              to="/"
              className="flex min-h-[40px] items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] transition-colors"
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.nav.customerPreview}</span>
            </Link>
          </div>
        </aside>

        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      <footer className="border-t border-slate-200/80 bg-white/80">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-2 px-4 py-4 sm:px-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Bharat Center · {t.admin.title}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-slate-500 hover:text-[#0F172A] transition-colors"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.nav.customerPreview}</span>
          </Link>
        </div>
      </footer>

      <OfflineIndicator />
    </div>
  );
};
