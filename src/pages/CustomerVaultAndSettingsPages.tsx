import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Edit3,
  FileText,
  FolderLock,
  HelpCircle,
  Info,
  LayoutDashboard,
  LogIn,
  LogOut,
  Shield,
  ShieldAlert,
  Trash2,
  Upload,
} from 'lucide-react';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {LanguageSwitcher} from '../components/LayoutShells';

export const DocumentsVaultPage: React.FC = () => {
  const {t} = useLocalization();
  const {documents, renameDocument, deleteDocumentPreview} = usePreviewState();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState('');

  const targetDoc = documents.find((d) => d.id === deleteTargetId);

  const startRename = (id: string, current: string) => {
    setEditingId(id);
    setEditValue(current);
  };

  const commitRename = (id: string) => {
    renameDocument(id, editValue);
    setEditingId(null);
    setActionMessage('Document name updated.');
  };

  const confirmDelete = () => {
    if (!deleteTargetId) return;
    deleteDocumentPreview(deleteTargetId);
    setDeleteTargetId(null);
    setActionMessage('Document deleted from your vault and unlinked from active associations.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{t.documents.pageTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">{t.documents.pageSubtitle}</p>
      </div>

      {/* Addendum A4 Strict Deletion & Privacy Disclosure */}
      <div className="fintech-card rounded-2xl p-5 flex items-start gap-3">
        <FolderLock className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-slate-600">
          <p className="font-bold text-[#0F172A]">{t.documents.deletionPolicyTitle}</p>
          <p className="mt-1">{t.documents.deletionPolicyBody}</p>
        </div>
      </div>

      {/* Upload Dropzone UI Preview */}
      <div className="rounded-2xl border-2 border-dashed border-slate-300/90 bg-white p-7 text-center space-y-2.5 shadow-xs">
        <Upload className="mx-auto h-7 w-7 text-[#2563EB]" aria-hidden="true" />
        <h2 className="text-sm font-bold text-[#0F172A]">{t.documents.uploadTitle}</h2>
        <p className="mx-auto max-w-lg text-xs text-slate-500">{t.documents.uploadSubtitle}</p>
        <div className="pt-1">
          <button
            type="button"
            onClick={() =>
              setActionMessage(
                'Select a PDF, JPG, or PNG file (max 5 MB) to upload securely to your private Documents Vault.'
              )
            }
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-4 text-xs font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.documents.selectFile}</span>
          </button>
        </div>
      </div>

      {actionMessage && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-slate-800"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Saved Documents Table/List */}
      <div className="fintech-card rounded-2xl divide-y divide-slate-100">
        {documents.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No saved documents in your vault yet.
          </div>
        ) : (
          documents.map((doc) => (
            <div
              key={doc.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3 min-w-0">
                <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
                <div className="min-w-0">
                  {editingId === doc.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        aria-label="Document name"
                        className="h-9 rounded-lg border border-slate-300 px-2.5 font-mono text-xs text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => commitRename(doc.id)}
                        className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#2563EB] px-2.5 text-xs font-medium text-white hover:bg-[#1D4ED8]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Save
                      </button>
                    </div>
                  ) : (
                    <p className="font-mono text-sm font-semibold text-[#0F172A] truncate">
                      {doc.label}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    {doc.type} · {doc.sizeLabel} · Uploaded {doc.uploadedAt}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {doc.linkedOrderIds.length > 0
                      ? `${t.documents.linkedTo}: ${doc.linkedOrderIds.join(', ')}`
                      : t.documents.noLinks}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startRename(doc.id, doc.label)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-[#2563EB] transition-colors"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.documents.rename}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTargetId(doc.id)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-red-200 px-3 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.documents.delete}</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {targetDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090D16]/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="doc-delete-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <h3 id="doc-delete-title" className="text-base font-bold text-[#0F172A]">
              {t.documents.confirmDeleteTitle}
            </h3>
            <p className="font-mono text-xs font-semibold text-[#2563EB]">{targetDoc.label}</p>
            <p className="text-xs leading-relaxed text-slate-600">{t.documents.confirmDeleteBody}</p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="min-h-[40px] rounded-xl border border-slate-300 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {t.documents.cancel}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="min-h-[40px] rounded-xl bg-red-700 px-4 text-xs font-semibold text-white hover:bg-red-800"
              >
                {t.documents.confirmDeleteAction}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const NotificationsPage: React.FC = () => {
  const {t, pick} = useLocalization();
  const {
    authUser,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    setPendingServiceToApply,
    setReturnPage,
  } = usePreviewState();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{t.nav.notifications}</h1>
          <p className="mt-1 text-sm text-slate-600">
            In-app notification history with direct links to your child service orders.
          </p>
        </div>
        {authUser && unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="min-h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-[#2563EB] hover:border-blue-300 hover:bg-blue-50/50 transition-colors cursor-pointer"
          >
            Mark all as read
          </button>
        )}
      </div>

      {!authUser ? (
        <div className="fintech-card rounded-2xl p-8 sm:p-10 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1662D4]">
            <Bell className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#0F172A]">
              Sign in to view your notifications
            </h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Receive real-time alerts for payment confirmations, team status updates, and completed documents.
            </p>
          </div>
          <Link
            to="/signup"
            onClick={() => {
              setPendingServiceToApply(null);
              setReturnPage('/notifications');
            }}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#1662D4] px-5 text-xs sm:text-sm font-semibold text-white shadow-xs hover:bg-[#124FAD] transition-colors"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" />
            <span>Sign In / Create Account</span>
          </Link>
        </div>
      ) : notifications.length === 0 ? (
        <div className="fintech-card rounded-2xl p-8 sm:p-10 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF5FF] text-[#1662D4]">
            <Bell className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#0F172A]">
              You&apos;re all caught up!
            </h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No notifications yet. Updates about your orders and payments will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="fintech-card divide-y divide-slate-100 rounded-2xl overflow-hidden">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                notif.read ? 'bg-white' : 'bg-blue-50/45'
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell
                  className={`mt-0.5 h-4 w-4 shrink-0 ${notif.read ? 'text-slate-400' : 'text-[#2563EB]'}`}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {pick(notif.title)}{' '}
                    {!notif.read && <span className="text-xs font-semibold text-[#2563EB]">· Unread</span>}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{pick(notif.body)}</p>
                  <p className="mt-1.5 font-mono text-[11px] text-slate-400">{notif.timestamp}</p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {!notif.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(notif.id)}
                    className="text-xs font-medium text-slate-600 hover:text-[#2563EB] cursor-pointer"
                  >
                    Mark read
                  </button>
                )}
                <Link
                  to={notif.orderLink}
                  onClick={() => markNotificationRead(notif.id)}
                  className="inline-flex min-h-[36px] items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-[#0F172A] hover:border-blue-300 hover:bg-blue-50/50 hover:text-[#2563EB] transition-colors whitespace-nowrap"
                >
                  Open Order →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const ProfileSettingsPage: React.FC = () => {
  const {t} = useLocalization();
  const {
    authUser,
    customerProfile,
    logoutCustomer,
    setPendingServiceToApply,
    whatsappConsent,
    setWhatsappConsent,
    pushEnabled,
    setPushEnabled,
  } = usePreviewState();

  const displayName =
    customerProfile?.fullName || authUser?.displayName || 'Guest Visitor';
  const rawMobile = customerProfile?.mobile?.trim() || '';
  const displayMobile = rawMobile
    ? rawMobile.startsWith('+91')
      ? rawMobile
      : `+91 ${rawMobile}`
    : 'Not linked yet';
  const displayLocation =
    customerProfile?.state && customerProfile?.district
      ? `${customerProfile.state} · ${customerProfile.district}`
      : 'Not set';
  const displayCreated =
    customerProfile?.createdAtLabel?.split(',')[0] ||
    (authUser ? 'Active Session' : 'Sign in to sync');
  const candidateEmail = customerProfile?.email || authUser?.email || '';
  const displayEmail =
    candidateEmail &&
    !candidateEmail.toLowerCase().endsWith('@bharatcenter.in') &&
    !candidateEmail.toLowerCase().endsWith('@mobile.bharatcenter.in')
      ? candidateEmail
      : undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{t.settings.profileTitle}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your profile, language, notification preferences, and account deletion rights.
        </p>
      </div>

      {/* Profile Summary */}
      <div className="fintech-card rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">Registered Profile</h2>
            {displayEmail && (
              <p className="mt-0.5 text-xs text-slate-500">{displayEmail}</p>
            )}
          </div>
          {authUser ? (
            <button
              type="button"
              onClick={() => void logoutCustomer()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Logout</span>
            </button>
          ) : (
            <Link
              to="/signup"
              onClick={() => setPendingServiceToApply(null)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#1662D4] px-3.5 text-xs font-semibold text-white hover:bg-[#124FAD] transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create Account / Sign In</span>
            </Link>
          )}
        </div>
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div>
            <dt className="text-xs text-slate-500">{t.auth.fullName}</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A]">{displayName}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Verified Mobile</dt>
            <dd className="mt-0.5 font-mono font-semibold text-[#0F172A]">{displayMobile}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">{t.auth.state} / {t.auth.district}</dt>
            <dd className="mt-0.5 font-semibold text-[#0F172A]">{displayLocation}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Account Created</dt>
            <dd className="mt-0.5 font-mono text-slate-700">{displayCreated}</dd>
          </div>
        </dl>
      </div>

      {/* Language & Notifications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="fintech-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F172A]">{t.settings.languageLabel}</h2>
          <p className="text-xs text-slate-600">
            Choose from 15 major Indian languages across the entire application.
          </p>
          <LanguageSwitcher />

          <div className="border-t border-slate-100 pt-4 space-y-2">
            <h3 className="text-sm font-bold text-[#0F172A]">{t.settings.securityTitle}</h3>
            <p className="text-xs text-slate-600">
              Password changes and mobile-number updates are protected with OTP verification.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                to="/forgot-password"
                className="inline-flex min-h-[38px] items-center rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-[#2563EB] transition-colors"
              >
                {t.settings.changePassword}
              </Link>
              <Link
                to="/verify-otp"
                className="inline-flex min-h-[38px] items-center rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 hover:text-[#2563EB] transition-colors"
              >
                {t.settings.changeMobile}
              </Link>
            </div>
          </div>
        </div>

        <div className="fintech-card rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#0F172A]">{t.settings.notificationsTitle}</h2>

          <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">{t.settings.inAppLabel}</p>
              <p className="text-xs text-slate-500">{t.settings.inAppDesc}</p>
            </div>
            <span className="text-xs font-semibold text-emerald-700 whitespace-nowrap">Always On</span>
          </div>

          <label className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">{t.settings.pushLabel}</p>
              <p className="text-xs text-slate-500">{t.settings.pushDesc}</p>
            </div>
            <input
              type="checkbox"
              checked={pushEnabled}
              onChange={(e) => setPushEnabled(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
          </label>

          {/* Addendum A5: Explicit Unchecked-By-Default WhatsApp Consent */}
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={whatsappConsent}
              onChange={(e) => setWhatsappConsent(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">{t.auth.whatsappConsentLabel}</p>
              <p className="mt-0.5 text-xs text-slate-500">{t.settings.whatsappNote}</p>
            </div>
          </label>
        </div>
      </div>

      {/* Clean Quick Links & App Navigation (How It Works, FAQs, Documents, Owner Admin) */}
      <div className="fintech-card rounded-2xl p-5 sm:p-6 space-y-3">
        <div>
          <h2 className="text-base font-bold text-[#0F172A]">Workspace & Help Shortcuts</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Quick access to guides, FAQs, your private document vault, and Owner Admin console.
          </p>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {to: '/dashboard', label: t.nav.customerPreview, icon: LayoutDashboard},
            {to: '/documents', label: t.nav.myDocuments, icon: FolderLock},
            {to: '/notifications', label: t.nav.notifications, icon: Bell},
            {to: '/how-it-works', label: t.nav.howItWorks, icon: BookOpen},
            {to: '/faqs', label: t.nav.faqs, icon: HelpCircle},
            {to: '/admin', label: t.nav.adminPreview, icon: Shield},
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex min-h-[46px] items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-xs font-semibold text-[#0F172A] hover:border-blue-300 hover:bg-blue-50/50 hover:text-[#2563EB] transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon strokeWidth={1.75} className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Account Deletion Explanation */}
      <div className="fintech-card rounded-2xl p-6 flex items-start gap-3">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#F59E0B]" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-slate-600">
          <h2 className="text-sm font-bold text-[#0F172A]">{t.settings.accountDeletionTitle}</h2>
          <p className="mt-1">{t.settings.accountDeletionDesc}</p>
          <Link to="/privacy-policy" className="mt-2 inline-block font-semibold text-[#2563EB] hover:underline">
            Read full Privacy & Deletion Lifecycle Policy →
          </Link>
        </div>
      </div>
    </div>
  );
};
