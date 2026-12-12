/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {useEffect} from 'react';
import {BrowserRouter, Link, Route, Routes, useLocation} from 'react-router-dom';
import {LocalizationProvider} from './i18n/LocalizationContext';
import {PreviewStateProvider, usePreviewState} from './context/PreviewStateContext';
import {CustomerLayout, PublicLayout} from './components/LayoutShells';
import {HomePage} from './pages/HomePage';
import {CategoryDetailPage, ServiceDetailPage, ServicesDirectoryPage} from './pages/ServicesPages';
import {ServiceApplyPage} from './pages/ServiceApplyPage';
import {FaqsPage, HowItWorksPage, LegalPage, SupportPage} from './pages/InfoAndLegalPages';
import {ForgotPasswordPage, LoginPage, OtpVerifyPage, SignupPage} from './pages/AuthPages';
import {
  CheckoutPreviewPage,
  ChildOrderDetailPage,
  CustomerDashboardHome,
  OrdersListPage,
  ParentOrderDetailPage,
} from './pages/CustomerDashboardPages';
import {
  DocumentsVaultPage,
  NotificationsPage,
  ProfileSettingsPage,
} from './pages/CustomerVaultAndSettingsPages';
import {AdminDashboardPage} from './pages/AdminDashboardPage';

const AUTH_OR_ADMIN_PREFIXES = [
  '/login',
  '/signup',
  '/verify-otp',
  '/forgot-password',
  '/reset-password',
  '/admin',
];

const ScrollToTop: React.FC = () => {
  const {pathname, search, hash} = useLocation();
  const {setReturnPage} = usePreviewState();

  useEffect(() => {
    const isAuthOrAdmin = AUTH_OR_ADMIN_PREFIXES.some((prefix) => pathname.startsWith(prefix));
    if (!isAuthOrAdmin) {
      setReturnPage(`${pathname}${search}${hash}`);
    }
  }, [pathname, search, hash, setReturnPage]);

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({behavior: 'smooth', block: 'start'});
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
};

class AppErrorBoundary extends React.Component<
  {children: React.ReactNode},
  {hasError: boolean}
> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError() {
    return {hasError: true};
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 text-center space-y-3">
            <h1 className="text-lg font-bold text-slate-950">Something went wrong</h1>
            <p className="text-sm text-slate-600">
              An unexpected display error occurred. Reload to return safely to Bharat Center.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="inline-flex min-h-[42px] items-center rounded-lg bg-[#0B1F3B] px-5 text-sm font-semibold text-white"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const NotFoundPage: React.FC = () => (
  <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
    <p className="font-mono text-xs font-semibold text-[#0B1F3B]">404</p>
    <h1 className="text-2xl font-bold text-slate-950">Page not found</h1>
    <p className="text-sm text-slate-600">
      The Bharat Center page you requested does not exist or may have moved.
    </p>
    <div className="flex justify-center gap-3 pt-2">
      <Link
        to="/"
        className="inline-flex min-h-[44px] items-center rounded-lg bg-[#0B1F3B] px-5 text-sm font-semibold text-white"
      >
        Go to Home
      </Link>
      <Link
        to="/services"
        className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0B1F3B]"
      >
        Explore Services
      </Link>
    </div>
  </div>
);

export default function App() {
  return (
    <AppErrorBoundary>
      <LocalizationProvider>
        <PreviewStateProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Public Website Routes */}
              <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
              <Route path="/services" element={<PublicLayout><ServicesDirectoryPage /></PublicLayout>} />
              <Route path="/services/:categorySlug" element={<PublicLayout><CategoryDetailPage /></PublicLayout>} />
              <Route path="/services/:categorySlug/:serviceSlug" element={<PublicLayout><ServiceDetailPage /></PublicLayout>} />
              <Route path="/services/:categorySlug/:serviceSlug/apply" element={<PublicLayout><ServiceApplyPage /></PublicLayout>} />
              <Route path="/how-it-works" element={<PublicLayout><HowItWorksPage /></PublicLayout>} />
              <Route path="/faqs" element={<PublicLayout><FaqsPage /></PublicLayout>} />
              <Route path="/support" element={<PublicLayout><SupportPage /></PublicLayout>} />
              <Route path="/privacy-policy" element={<PublicLayout><LegalPage type="privacy" /></PublicLayout>} />
              <Route path="/terms" element={<PublicLayout><LegalPage type="terms" /></PublicLayout>} />
              <Route path="/refund-policy" element={<PublicLayout><LegalPage type="refund" /></PublicLayout>} />

              {/* Auth Foundation UI Routes */}
              <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
              <Route path="/signup" element={<PublicLayout><SignupPage /></PublicLayout>} />
              <Route path="/verify-otp" element={<PublicLayout><OtpVerifyPage /></PublicLayout>} />
              <Route path="/forgot-password" element={<PublicLayout><ForgotPasswordPage /></PublicLayout>} />
              <Route path="/reset-password" element={<PublicLayout><ForgotPasswordPage /></PublicLayout>} />

              {/* Customer Workspace UI Shell Routes */}
              <Route path="/dashboard" element={<CustomerLayout><CustomerDashboardHome /></CustomerLayout>} />
              <Route path="/orders" element={<CustomerLayout><OrdersListPage /></CustomerLayout>} />
              <Route path="/orders/:parentOrderId" element={<CustomerLayout><ParentOrderDetailPage /></CustomerLayout>} />
              <Route
                path="/orders/:parentOrderId/service/:childOrderId"
                element={<CustomerLayout><ChildOrderDetailPage /></CustomerLayout>}
              />
              <Route path="/checkout" element={<CustomerLayout><CheckoutPreviewPage /></CustomerLayout>} />
              <Route path="/documents" element={<CustomerLayout><DocumentsVaultPage /></CustomerLayout>} />
              <Route path="/notifications" element={<CustomerLayout><NotificationsPage /></CustomerLayout>} />
              <Route path="/profile" element={<CustomerLayout><ProfileSettingsPage /></CustomerLayout>} />
              <Route path="/settings" element={<CustomerLayout><ProfileSettingsPage /></CustomerLayout>} />

              {/* Owner/Admin Dashboard UI Shell Route (Strictly MVP Owner/Admin Only) */}
              <Route path="/admin" element={<AdminDashboardPage />} />

              {/* Fallback 404 */}
              <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
            </Routes>
          </BrowserRouter>
        </PreviewStateProvider>
      </LocalizationProvider>
    </AppErrorBoundary>
  );
}
