import React, {useState} from 'react';
import {Link, NavLink, useLocation} from 'react-router-dom';
import {
  Bell,
  Briefcase,
  ClipboardList,
  FileText,
  FolderLock,
  Headphones,
  Home,
  Info,
  LayoutDashboard,
  LayoutGrid,
  Menu,
  Package,
  Settings,
  Shield,
  ShieldCheck,
  ShoppingBag,
  User,
  Users,
  X,
} from 'lucide-react';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {MOCK_SERVICE_CATEGORIES} from '../data/mockCatalogue';
import {BrandMark} from './BrandMark';
import {OfflineIndicator, PWAInstallButton} from './PWAControls';

export const MockPreviewBar: React.FC = () => {
  const {t} = useLocalization();
  return (
    <div className="border-b border-amber-200/80 bg-gradient-to-r from-amber-50 via-amber-50/90 to-orange-50/70 text-amber-950">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6">
        <div className="flex items-start sm:items-center gap-2 min-w-0">
          <Info className="mt-0.5 sm:mt-0 h-3.5 w-3.5 shrink-0 text-[#D97706]" aria-hidden="true" />
          <p className="min-w-0 leading-snug">
            <span className="font-semibold text-[#92400E]">{t.mockBanner.label}:</span>{' '}
            <span className="text-amber-900/90">{t.mockBanner.detail}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export const LanguageSwitcher: React.FC<{compact?: boolean}> = ({compact = false}) => {
  const {locale, setLocale} = useLocalization();
  return (
    <div
      className="inline-flex items-center rounded-lg border border-slate-200/90 bg-slate-100/90 p-0.5 text-xs font-medium"
      role="group"
      aria-label="Language selection"
    >
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`rounded-md px-2 sm:px-2.5 py-1.5 transition-all whitespace-nowrap ${
          locale === 'en'
            ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        {compact ? 'EN' : 'English'}
      </button>
      <button
        type="button"
        onClick={() => setLocale('hi')}
        aria-pressed={locale === 'hi'}
        className={`rounded-md px-2 sm:px-2.5 py-1.5 transition-all whitespace-nowrap ${
          locale === 'hi'
            ? 'bg-white text-[#0F172A] shadow-xs font-semibold'
            : 'text-slate-600 hover:text-slate-900'
        }`}
      >
        {compact ? 'हिं' : 'हिन्दी'}
      </button>
    </div>
  );
};

/**
 * Native App-Style Fixed Mobile Bottom Navigation Bar (Amazon-inspired clean outline tabs)
 * Strictly mobile-only (`md:hidden`) so desktop layouts stay completely untouched.
 */
export const MobileBottomNav: React.FC = () => {
  const {locale} = useLocalization();
  const location = useLocation();
  const path = location.pathname;

  const tabs = [
    {
      to: '/',
      label: locale === 'hi' ? 'होम' : 'Home',
      icon: Home,
      isActive: path === '/' || path === '/dashboard',
    },
    {
      to: '/services',
      label: locale === 'hi' ? 'सेवाएँ' : 'Services',
      icon: LayoutGrid,
      isActive: path.startsWith('/services'),
    },
    {
      to: '/orders',
      label: locale === 'hi' ? 'ऑर्डर' : 'My Orders',
      icon: ClipboardList,
      isActive: path.startsWith('/orders') || path.startsWith('/checkout'),
    },
    {
      to: '/support',
      label: locale === 'hi' ? 'सहायता' : 'Support',
      icon: Headphones,
      isActive:
        path.startsWith('/support') ||
        path.startsWith('/faqs') ||
        path.startsWith('/how-it-works'),
    },
    {
      to: '/settings',
      label: locale === 'hi' ? 'सेटिंग्स' : 'Settings',
      icon: Settings,
      isActive:
        path.startsWith('/settings') ||
        path.startsWith('/documents') ||
        path.startsWith('/notifications') ||
        path.startsWith('/admin'),
    },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-white shadow-lg md:hidden pb-safe"
    >
      <div className="grid grid-cols-5 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              aria-current={tab.isActive ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center px-1 pt-1 transition-colors ${
                tab.isActive ? 'text-[#2563EB]' : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {/* Sharp Amazon-style top active indicator bar */}
              {tab.isActive && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 h-[3px] w-10 -translate-x-1/2 rounded-b-full bg-gradient-to-r from-[#0F172A] to-[#2563EB]"
                />
              )}
              <Icon
                strokeWidth={1.75}
                className="h-[22px] w-[22px] shrink-0"
                aria-hidden="true"
              />
              <span
                className={`mt-1 text-[11px] leading-none truncate max-w-full ${
                  tab.isActive ? 'font-bold text-[#0F172A]' : 'font-medium text-[#475569]'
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
  const {t, pick} = useLocalization();
  const {basket, unreadCount} = usePreviewState();
  const [tabletMenuOpen, setTabletMenuOpen] = useState(false);

  const navLinkClass = ({isActive}: {isActive: boolean}) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1.5 ${
      isActive
        ? 'text-[#2563EB] font-semibold border-b-2 border-[#2563EB]'
        : 'text-slate-600 hover:text-[#0F172A]'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-fintech-canvas text-[#0F172A] pb-20 md:pb-0">
      <MockPreviewBar />

      {/* Frosted-Glass Sticky Top Navigation Bar (Simplified on Mobile, Unchanged on Desktop) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md shadow-[0_1px_16px_-6px_rgba(15,23,42,0.08)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 sm:gap-6 px-4 sm:px-6">
          {/* Zone 1: Brand Badge & Wordmark */}
          <Link
            to="/"
            className="flex items-center gap-2 sm:gap-2.5 text-base sm:text-lg font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 group"
          >
            <BrandMark className="h-8 w-8 sm:h-9 sm:w-9 shrink-0 drop-shadow-xs transition-transform group-hover:scale-[1.03]" />
            <span>Bharat Center</span>
          </Link>

          {/* Zone 2: Clean Single-Line Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Primary navigation">
            <NavLink to="/services" className={navLinkClass}>
              {t.nav.services}
            </NavLink>
            <NavLink to="/how-it-works" className={navLinkClass}>
              {t.nav.howItWorks}
            </NavLink>
            <NavLink to="/faqs" className={navLinkClass}>
              {t.nav.faqs}
            </NavLink>
            <NavLink to="/support" className={navLinkClass}>
              {t.nav.support}
            </NavLink>
            <NavLink to="/dashboard" className={navLinkClass}>
              {t.nav.customerPreview}
            </NavLink>
          </nav>

          {/* Zone 3: Language + Compact Mobile Profile Icon / Desktop Sign In CTA */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <LanguageSwitcher compact />

            {basket.length > 0 && (
              <Link
                to="/checkout"
                className="relative inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50/80 px-2.5 sm:px-3 text-xs font-semibold text-[#2563EB] hover:bg-blue-100/70 transition-colors whitespace-nowrap"
                aria-label={`${t.nav.basket} (${basket.length})`}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">{basket.length}</span>
              </Link>
            )}

            {/* Compact Mobile Sign In / Profile Icon (replaces cluttered mobile hamburger) */}
            <Link
              to="/login"
              aria-label={t.nav.signIn}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F172A] shadow-xs hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
            >
              <User strokeWidth={1.85} className="h-4.5 w-4.5" aria-hidden="true" />
            </Link>

            <Link
              to="/notifications"
              className="relative hidden md:inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white/90 text-slate-700 hover:border-blue-300 hover:text-[#2563EB] transition-colors"
              aria-label={`${t.nav.notifications} (${unreadCount} unread)`}
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-semibold text-white tabular-nums shadow-xs">
                  {unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/login"
              className="hidden md:inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-5 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-700/25 hover:shadow-md hover:shadow-blue-600/30 hover:brightness-110 transition-all whitespace-nowrap shrink-0 min-h-[40px]"
            >
              {t.nav.signIn}
            </Link>

            {/* Tablet-only drawer toggle (hidden on mobile where bottom bar lives, hidden on desktop lg+) */}
            <button
              type="button"
              onClick={() => setTabletMenuOpen((v) => !v)}
              className="hidden md:inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              aria-label="Toggle navigation menu"
              aria-expanded={tabletMenuOpen}
            >
              {tabletMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Tablet Drawer (md to lg only) */}
        {tabletMenuOpen && (
          <div className="hidden md:block lg:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md px-6 py-4 shadow-lg">
            <nav className="flex flex-wrap items-center gap-2" aria-label="Tablet menu">
              {[
                {to: '/', label: t.nav.home},
                {to: '/services', label: t.nav.services},
                {to: '/how-it-works', label: t.nav.howItWorks},
                {to: '/faqs', label: t.nav.faqs},
                {to: '/support', label: t.nav.support},
                {to: '/dashboard', label: t.nav.customerPreview},
                {to: '/admin', label: t.nav.adminPreview},
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setTabletMenuOpen(false)}
                  className="inline-flex min-h-[40px] items-center rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-[#2563EB]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1 min-w-0">{children}</main>

      {/* Deep Obsidian Navy Footer (#090D16) with Glassmorphic Private-Platform Disclaimer */}
      <footer className="relative overflow-hidden border-t border-slate-800/80 bg-[#090D16] text-slate-300">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-blue-600/[0.09] to-transparent"
        />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6">
          {/* Refined Glassmorphic Disclaimer Box */}
          <div className="mb-12 rounded-2xl border border-white/15 bg-white/[0.04] p-6 sm:p-7 backdrop-blur-md shadow-[0_12px_36px_-16px_rgba(0,0,0,0.6)]">
            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-400/25 text-[#F59E0B]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white tracking-tight">
                  {t.brand.privateDisclosureShort}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-300/90 max-w-4xl">
                  {t.brand.privateDisclosureFull}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5 text-base font-bold text-white">
                <BrandMark className="h-8 w-8" />
                <span>Bharat Center</span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">{t.brand.tagline}</p>
              <p className="text-xs text-slate-500">{t.footer.plannedDomainNote}</p>
              <div className="pt-1">
                <PWAInstallButton variant="dark" />
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">{t.footer.servicesHeading}</h3>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                {MOCK_SERVICE_CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <Link
                      to={`/services/${cat.slug}`}
                      className="hover:text-white transition-colors"
                    >
                      {pick(cat.title)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">{t.footer.platformHeading}</h3>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                <li>
                  <Link to="/how-it-works" className="hover:text-white transition-colors">
                    {t.nav.howItWorks}
                  </Link>
                </li>
                <li>
                  <Link to="/faqs" className="hover:text-white transition-colors">
                    {t.nav.faqs}
                  </Link>
                </li>
                <li>
                  <Link to="/support" className="hover:text-white transition-colors">
                    {t.nav.support}
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-white transition-colors">
                    {t.nav.customerPreview}
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition-colors">
                    {t.nav.adminPreview}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">{t.footer.legalHeading}</h3>
              <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
                <li>
                  <Link to="/privacy-policy" className="hover:text-white transition-colors">
                    {t.legal.privacyTitle}
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="hover:text-white transition-colors">
                    {t.legal.termsTitle}
                  </Link>
                </li>
                <li>
                  <Link to="/refund-policy" className="hover:text-white transition-colors">
                    {t.legal.refundTitle}
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
            <p>
              © {new Date().getFullYear()} {t.footer.rights}
            </p>
            <p>Payments: PhonePe only (MVP) · Language: English / हिन्दी</p>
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] pb-20 md:pb-0">
      <MockPreviewBar />

      {/* Workspace Frosted Top Bar (Simplified on Mobile, Full Controls on Desktop) */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              to="/"
              className="flex items-center gap-2 text-base font-bold text-[#0F172A] whitespace-nowrap shrink-0"
            >
              <BrandMark className="h-7 w-7" />
              <span>Bharat Center</span>
            </Link>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">/</span>
            <span className="hidden sm:inline text-xs font-medium text-slate-500 truncate">
              {t.nav.customerPreview}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher compact />
            {basket.length > 0 && (
              <Link
                to="/checkout"
                className="inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-[#2563EB] transition-colors"
                aria-label={t.nav.basket}
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span className="tabular-nums">{basket.length}</span>
              </Link>
            )}
            <Link
              to="/notifications"
              className="relative inline-flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full sm:rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-[#2563EB] transition-colors"
              aria-label={`${t.nav.notifications} (${unreadCount})`}
            >
              <Bell strokeWidth={1.85} className="h-4 w-4" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link
              to="/settings"
              aria-label={t.nav.profile}
              className="inline-flex md:hidden h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
            >
              <User strokeWidth={1.85} className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/admin"
              className="hidden md:inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:border-blue-300 hover:text-[#2563EB] transition-colors whitespace-nowrap"
            >
              <Shield className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>{t.nav.adminPreview}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Tablet-only Horizontal Workspace Sub-Nav (md to lg) */}
      <div className="hidden md:block lg:hidden border-b border-slate-200/80 bg-white px-6 py-2">
        <nav className="flex items-center gap-2 overflow-x-auto" aria-label="Tablet workspace navigation">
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
                className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3 text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-slate-200/80 bg-white px-3 py-5">
          <nav className="space-y-1" aria-label="Customer workspace navigation">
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
                  className={`flex min-h-[42px] items-center justify-between rounded-xl px-3 text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-[#0F172A] to-[#1E3A8A] text-white shadow-sm'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-[#0F172A]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.to === '/notifications' && unreadCount > 0 && (
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        active ? 'text-amber-300' : 'text-[#2563EB]'
                      }`}
                    >
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100 space-y-2.5 px-2">
            <PWAInstallButton />
            <p className="text-[11px] leading-relaxed text-slate-500">
              {t.brand.privateDisclosureShort}
            </p>
          </div>
        </aside>

        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] pb-20 md:pb-0">
      <MockPreviewBar />

      <header className="sticky top-0 z-30 border-b border-slate-800 bg-[#090D16]/95 backdrop-blur-md text-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2 min-w-0">
            <Link to="/" className="flex items-center gap-2 font-bold whitespace-nowrap shrink-0">
              <BrandMark className="h-7 w-7" />
              <span>Bharat Center</span>
            </Link>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">/</span>
            <span className="hidden sm:inline text-xs font-medium text-blue-300 truncate">
              {t.admin.title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher compact />
            <Link
              to="/dashboard"
              className="rounded-lg border border-white/15 bg-white/10 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition-colors whitespace-nowrap"
            >
              {t.nav.customerPreview}
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
        <aside className="border-b border-slate-200/80 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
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
        </aside>

        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>

      <MobileBottomNav />
      <OfflineIndicator />
    </div>
  );
};
