import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  Info,
  Mail,
  MessageSquare,
  Search,
  Shield,
} from 'lucide-react';
import {MOCK_FAQS} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';

export const HowItWorksPage: React.FC = () => {
  const {t} = useLocalization();

  const steps = [
    {num: '01', title: t.home.step1Title, desc: t.home.step1Desc},
    {num: '02', title: t.home.step2Title, desc: t.home.step2Desc},
    {num: '03', title: t.home.step3Title, desc: t.home.step3Desc},
    {num: '04', title: t.home.step4Title, desc: t.home.step4Desc},
    {num: '05', title: t.home.step5Title, desc: t.home.step5Desc},
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          {t.home.howItWorksTitle}
        </h1>
        <p className="mt-2.5 text-base text-slate-600">{t.home.howItWorksSubtitle}</p>
      </div>

      <ol className="space-y-4">
        {steps.map((step) => (
          <li
            key={step.num}
            className="fintech-card flex flex-col sm:flex-row gap-4 rounded-2xl p-6"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 font-mono text-sm font-bold text-[#2563EB] tabular-nums shrink-0 ring-1 ring-blue-100">
              {step.num}
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#0F172A]">{step.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.desc}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* Combined Multi-Service Order Explanation */}
      <div className="fintech-card rounded-2xl p-6 sm:p-7 space-y-3">
        <h2 className="text-xl font-bold text-[#0F172A]">
          Combined Multi-Service Orders Explained
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          When you request more than one service in a single checkout—for example PAN Correction,
          Voter ID Address Shifting, and GST Registration—Bharat Center creates one{' '}
          <strong className="font-mono text-[#0F172A]">Parent Order (ORD-1001)</strong> for the
          combined PhonePe receipt and separate{' '}
          <strong className="font-mono text-[#0F172A]">
            Child Service Orders (PAN-1001, VOT-1001, GST-1001)
          </strong>
          . Each child order progresses independently so one finished deliverable never waits on
          another.
        </p>
        <div className="pt-2">
          <Link
            to="/orders/ORD-1001"
            className="text-sm font-semibold text-[#2563EB] hover:underline"
          >
            Inspect sample multi-service order ORD-1001 →
          </Link>
        </div>
      </div>

      {/* Private Platform & Timeline Honesty */}
      <div className="rounded-2xl border border-slate-200 bg-white/80 p-6 space-y-2 text-sm text-slate-700">
        <p className="font-bold text-[#0F172A]">{t.brand.privateDisclosureShort}</p>
        <p className="leading-relaxed">{t.brand.privateDisclosureFull}</p>
        <p className="leading-relaxed text-xs text-slate-500 pt-1">{t.services.etaDisclaimer}</p>
      </div>
    </div>
  );
};

export const FaqsPage: React.FC = () => {
  const {t, pick} = useLocalization();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'general' | 'pricing' | 'tracking' | 'privacy'>('all');
  const [openId, setOpenId] = useState<string | null>(MOCK_FAQS[0].id);

  const filtered = MOCK_FAQS.filter((item) => {
    const matchesCat = category === 'all' || item.category === category;
    const text = `${item.question.en} ${item.question.hi} ${item.answer.en} ${item.answer.hi}`.toLowerCase();
    const matchesQuery = !query.trim() || text.includes(query.trim().toLowerCase());
    return matchesCat && matchesQuery;
  });

  const categories: Array<{
    id: 'all' | 'general' | 'pricing' | 'tracking' | 'privacy';
    label: string;
  }> = [
    {id: 'all', label: 'All'},
    {id: 'general', label: 'Platform'},
    {id: 'pricing', label: 'Pricing'},
    {id: 'tracking', label: 'Tracking'},
    {id: 'privacy', label: 'Privacy & Safety'},
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">{t.nav.faqs}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Clear answers on Bharat Center’s private assistance scope, fee separation, multi-service tracking, and document deletion policy.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions..."
            aria-label="Search FAQs"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-[#0F172A] shadow-xs focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1 rounded-xl bg-slate-200/70 p-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                category === cat.id
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="fintech-card rounded-2xl p-8 text-center text-sm text-slate-600">
          No matching FAQs found. Try clearing your search filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((faq) => {
            const open = openId === faq.id;
            return (
              <div
                key={faq.id}
                className={`overflow-hidden rounded-xl border transition-colors duration-200 ${
                  open
                    ? 'border-blue-200/90 bg-blue-50/55 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : faq.id)}
                  aria-expanded={open}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0F172A]"
                >
                  <span>{pick(faq.question)}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      open ? 'rotate-180 text-[#2563EB]' : 'text-slate-400'
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      key="faq-body"
                      initial={{height: 0, opacity: 0}}
                      animate={{height: 'auto', opacity: 1}}
                      exit={{height: 0, opacity: 0}}
                      transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-4 text-sm leading-relaxed text-slate-600">
                        {pick(faq.answer)}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const SupportPage: React.FC = () => {
  const {t} = useLocalization();
  const [category, setCategory] = useState('Order Status / Tracking');
  const [orderRef, setOrderRef] = useState('');
  const [message, setMessage] = useState('');
  const [previewNotice, setPreviewNotice] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPreviewNotice(true);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
          {t.nav.support}
        </h1>
        <p className="mt-2 text-base text-slate-600">
          Raise a service question, report a document or tracking issue, or review our grievance details.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="fintech-card rounded-2xl p-6 space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
              <span>
                Milestone 1 UI Preview: This form validates inputs locally. Live database ticket persistence connects in Milestone 6/7.
              </span>
            </div>

            <div>
              <label htmlFor="support-cat" className="block text-sm font-medium text-slate-800 mb-1">
                Support Category
              </label>
              <select
                id="support-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              >
                <option>Order Status / Tracking</option>
                <option>Document Checklist & Upload Help</option>
                <option>Payment & Receipt Inquiry</option>
                <option>Privacy / Document Deletion</option>
                <option>General Service Eligibility</option>
              </select>
            </div>

            <div>
              <label htmlFor="support-order" className="block text-sm font-medium text-slate-800 mb-1">
                Order Reference (Optional)
              </label>
              <input
                id="support-order"
                type="text"
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                placeholder="e.g. ORD-1001 or PAN-1001"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-[#0F172A] placeholder:font-sans focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="support-msg" className="block text-sm font-medium text-slate-800 mb-1">
                Message
              </label>
              <textarea
                id="support-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe how our team can assist you. Never include bank OTPs, UPI PINs, or passwords."
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-[#0F172A] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-700/20 hover:brightness-110 transition-all"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>Preview Ticket Submission</span>
            </button>

            {previewNotice && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50/60 p-3.5 text-xs text-slate-800"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>
                  UI validation passed for category <strong>{category}</strong>. No backend ticket was saved because Milestone 1 runs without live database persistence.
                </span>
              </div>
            )}
          </form>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="fintech-card rounded-2xl p-6 space-y-3">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
              <Mail className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
              <span>Support & Grievance Contact</span>
            </h2>
            <p className="text-xs leading-relaxed text-amber-900 bg-amber-50 border border-amber-200 rounded-xl p-3">
              {t.legal.ownerPlaceholderNote}
            </p>
            <dl className="space-y-2.5 text-sm text-slate-600 pt-1">
              <div>
                <dt className="text-xs text-slate-500">Planned Platform URL</dt>
                <dd className="font-mono text-[#0F172A]">services.bharatcenter.com</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Support Email (Placeholder)</dt>
                <dd className="font-mono text-[#0F172A]">support@bharatcenter.com (Pending owner setup)</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Operating Coverage</dt>
                <dd className="text-[#0F172A]">All Indian States & Union Territories (Centralized Support)</dd>
              </div>
            </dl>
          </div>

          {/* Helpful Guides & Quick Links (How It Works, FAQs, Owner Admin) */}
          <div className="fintech-card rounded-2xl p-5 space-y-2.5">
            <h2 className="text-sm font-bold text-[#0F172A]">Helpful Guides & Quick Access</h2>
            <div className="space-y-2">
              {[
                {to: '/how-it-works', label: t.nav.howItWorks, icon: BookOpen},
                {to: '/faqs', label: t.nav.faqs, icon: HelpCircle},
                {to: '/admin', label: t.nav.adminPreview, icon: Shield},
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:border-blue-300 hover:bg-blue-50/50 hover:text-[#2563EB] transition-colors"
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

          <div className="fintech-card rounded-2xl p-5 flex items-start gap-3 text-xs text-slate-600">
            <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" aria-hidden="true" />
            <p>{t.auth.securityReminder}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LegalPage: React.FC<{type: 'privacy' | 'terms' | 'refund'}> = ({type}) => {
  const {t} = useLocalization();

  const heading =
    type === 'privacy'
      ? t.legal.privacyTitle
      : type === 'terms'
        ? t.legal.termsTitle
        : t.legal.refundTitle;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#0F172A]">{heading}</h1>
        <p className="mt-2 text-xs text-slate-500">
          Brand: Bharat Center · Planned domain: bharatcenter.com / services.bharatcenter.com
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" aria-hidden="true" />
        <span>{t.legal.ownerPlaceholderNote}</span>
      </div>

      <div className="fintech-card rounded-2xl p-6 sm:p-8 space-y-6 text-sm leading-relaxed text-slate-700">
        {type === 'privacy' && (
          <>
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F172A]">1. Independent Private Platform</h2>
              <p>{t.brand.privateDisclosureFull}</p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F172A]">
                2. Strict Document Privacy & Customer Deletion Policy
              </h2>
              <p>
                Customer identity documents (such as PAN, Aadhaar, Voter ID, Passport, or bank proofs) are stored strictly in private access-controlled storage with no public bucket and no permanent public download URLs. Bharat Center never sells raw identity documents, never uses them for unrelated commercial purposes, and never sends PAN/Aadhaar documents to generative AI services.
              </p>
              <p>
                When you request deletion of a saved document, Bharat Center removes it from your dashboard, deletes the active storage object, and removes linked metadata and associations. We do not retain hidden copies of document content for future monetization, analytics, or training. Applicable system backups/replicas follow a disclosed lawful deletion schedule ([Owner to finalize exact backup window before launch]); we do not claim instant removal from every offline replica unless technically guaranteed.
              </p>
              <p>
                Minimal non-content audit metadata and legally required financial/tax transaction records (such as payment receipts and order snapshots) are retained separately from identity-document content in accordance with Indian law.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F172A]">3. Notifications & Explicit WhatsApp Consent</h2>
              <p>
                In-app notifications are provided for all orders. Browser web push is optional. WhatsApp notifications are strictly opt-in via an unchecked consent checkbox and may be withdrawn at any time in Settings. Providing a mobile number during registration never constitutes WhatsApp marketing or notification consent.
              </p>
            </section>
          </>
        )}

        {type === 'terms' && (
          <>
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F172A]">1. Nature of Service</h2>
              <p>{t.brand.privateDisclosureFull}</p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F172A]">2. Pricing & Official Portal Charges</h2>
              <p>
                Bharat Center displays its own assistance fee separately from known official government or third-party charges. At checkout, an immutable fee snapshot is recorded for your order so subsequent catalogue price updates do not alter already paid orders.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F172A]">3. Internal Target vs. External Processing</h2>
              <p>
                Our internal team-side target is generally 12–24 hours where practical for reviewing documents and completing team-side submission tasks. This is not a guarantee of government approval, external department processing speed, physical appointment availability, or biometric/police verification timelines.
              </p>
            </section>
          </>
        )}

        {type === 'refund' && (
          <>
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F172A]">1. Transparent Cancellation & Refund Principles</h2>
              <p>
                Before live launch, the owner will finalize exact refund eligibility windows with legal/tax review. As a baseline principle, each child service inside a combined multi-service order is evaluated independently for cancellation or refund eligibility.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#0F172A]">2. Non-Refundable Official Portal Disbursements</h2>
              <p>
                Where an official government portal fee has already been legitimately paid on the customer’s behalf, refundability of that official charge is governed by the respective official portal’s rules. If Bharat Center is unable to process a request due to an internal limitation before submission, the applicable assistance fee refund outcome and reason are clearly recorded on the child order.
              </p>
            </section>
          </>
        )}
      </div>
    </div>
  );
};
