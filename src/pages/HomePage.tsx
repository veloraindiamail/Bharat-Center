import React, {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowRight,
  ChevronDown,
  CreditCard,
  FileCheck2,
  FolderLock,
  Headphones,
  Layers,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {MOCK_FAQS, MOCK_PARENT_ORDERS} from '../data/mockPreviewData';
import {useLocalization} from '../i18n/LocalizationContext';
import {FiveStepHorizontalTracker} from '../components/FiveStepHorizontalTracker';
import {StatusLabel} from '../components/StatusLabel';
import {ServicePillGrid} from '../components/ServicePillGrid';

export const HomePage: React.FC = () => {
  const {t, pick} = useLocalization();
  const navigate = useNavigate();
  const [trackInput, setTrackInput] = useState('ORD-1001');
  const [openFaqId, setOpenFaqId] = useState<string | null>(MOCK_FAQS[0].id);

  const sampleChild = MOCK_PARENT_ORDERS[0].children[1]; // VOT-1001 External Processing example

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    const matchedParent = MOCK_PARENT_ORDERS.find(
      (o) => o.id === cleaned || o.children.some((c) => c.id === cleaned)
    );
    if (matchedParent) {
      const matchedChild = matchedParent.children.find((c) => c.id === cleaned);
      if (matchedChild) {
        navigate(`/orders/${matchedParent.id}/service/${matchedChild.id}`);
      } else {
        navigate(`/orders/${matchedParent.id}`);
      }
      return;
    }
    navigate('/orders');
  };

  const howSteps = [
    {title: t.home.step1Title, desc: t.home.step1Desc},
    {title: t.home.step2Title, desc: t.home.step2Desc},
    {title: t.home.step3Title, desc: t.home.step3Desc},
    {title: t.home.step4Title, desc: t.home.step4Desc},
    {title: t.home.step5Title, desc: t.home.step5Desc},
  ];

  const trustPillars = [
    {
      icon: CreditCard,
      accent: 'bg-blue-50 text-[#2563EB] ring-blue-100',
      title: t.home.trust1Title,
      desc: t.home.trust1Desc,
    },
    {
      icon: FolderLock,
      accent: 'bg-indigo-50 text-indigo-700 ring-indigo-100',
      title: t.home.trust2Title,
      desc: t.home.trust2Desc,
    },
    {
      icon: Layers,
      accent: 'bg-amber-50 text-[#D97706] ring-amber-100',
      title: t.home.trust3Title,
      desc: t.home.trust3Desc,
    },
    {
      icon: Headphones,
      accent: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
      title: t.home.trust4Title,
      desc: t.home.trust4Desc,
    },
  ];

  return (
    <div>
      {/* Hero Section on Soft Slate Radial-Glow Canvas */}
      <section className="relative overflow-x-clip border-b border-slate-200/80">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:py-12 sm:px-6 lg:py-20">
          <div className="grid items-center gap-8 lg:gap-10 lg:grid-cols-12">
            {/* Left Copy & CTAs */}
            <div className="min-w-0 lg:col-span-7 space-y-5 sm:space-y-6">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#2563EB]">
                <span>{t.home.eyebrow}</span>
              </p>

              <h1 className="max-w-full break-words text-[1.75rem] leading-[1.2] font-bold tracking-[-0.03em] text-[#0F172A] sm:text-4xl lg:text-[3rem] lg:leading-[1.12] [text-wrap:balance]">
                {t.home.heroTitle}
              </h1>

              <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-lg">
                {t.home.heroSubtitle}
              </p>

              {/* Primary + Secondary CTA */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  to="/services"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-700/25 hover:shadow-lg hover:shadow-blue-600/30 hover:brightness-110 transition-all whitespace-nowrap"
                >
                  <span>{t.home.primaryCta}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/orders"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] shadow-xs hover:border-blue-400 hover:text-[#2563EB] hover:bg-blue-50/40 transition-all whitespace-nowrap"
                >
                  <span>{t.home.secondaryCta}</span>
                </Link>
              </div>

              {/* Quick Track Input */}
              <form
                onSubmit={handleQuickTrack}
                className="max-w-md pt-2"
                aria-label={t.home.quickTrackLabel}
              >
                <label
                  htmlFor="quick-track-id"
                  className="block text-xs font-medium text-slate-600 mb-1.5"
                >
                  {t.home.quickTrackLabel}
                </label>
                <div className="flex gap-2 rounded-xl bg-white p-1.5 border border-slate-200 shadow-sm focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-blue-500/15 transition-all">
                  <div className="relative flex-1">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="quick-track-id"
                      type="text"
                      value={trackInput}
                      onChange={(e) => setTrackInput(e.target.value)}
                      placeholder={t.home.quickTrackPlaceholder}
                      className="h-10 w-full rounded-lg bg-transparent pl-9 pr-3 font-mono text-sm text-[#0F172A] placeholder:font-sans placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-10 rounded-lg bg-[#0F172A] px-4 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors whitespace-nowrap"
                  >
                    {t.home.quickTrackButton}
                  </button>
                </div>
              </form>

              <p className="text-xs text-slate-500 flex items-start gap-2 pt-1">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#F59E0B] mt-0.5" aria-hidden="true" />
                <span>{t.brand.privateDisclosureShort}</span>
              </p>
            </div>

            {/* Right Visual Anchor: Elevated Fintech Order Preview Card */}
            <div className="min-w-0 lg:col-span-5">
              <div className="fintech-card relative overflow-hidden rounded-2xl p-4 sm:p-6">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#0F172A] via-[#2563EB] to-[#F59E0B]"
                />
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Sample Combined Order Preview · PhonePe Verified
                    </p>
                    <p className="mt-0.5 font-mono text-base font-bold text-[#0F172A] tabular-nums">
                      ORD-1001 → {sampleChild.id}
                    </p>
                  </div>
                  <StatusLabel status={sampleChild.status} />
                </div>

                <div className="py-5">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {pick(sampleChild.serviceTitle)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{pick(sampleChild.etaText)}</p>
                  <div className="mt-4">
                    <FiveStepHorizontalTracker
                      tracker={sampleChild.tracker}
                      status={sampleChild.status}
                      compact
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs">
                  <span className="text-slate-500">3 independent child orders in 1 checkout</span>
                  <Link
                    to="/orders/ORD-1001"
                    className="font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline whitespace-nowrap"
                  >
                    Inspect ORD-1001 →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Services at Launch — Compact Google Pay–Style Pill Directory */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {t.home.servicesSectionTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            {t.home.servicesSectionSubtitle}
          </p>
        </div>

        <div className="mt-7">
          <ServicePillGrid />
        </div>
      </section>

      {/* How It Works — 5 Clear Stages */}
      <section className="border-y border-slate-200/80 bg-white/75">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                {t.home.howItWorksTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                {t.home.howItWorksSubtitle}
              </p>
            </div>
            <Link
              to="/how-it-works"
              className="text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline whitespace-nowrap"
            >
              {t.nav.howItWorks} →
            </Link>
          </div>

          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {howSteps.map((step, i) => (
              <li key={step.title} className="fintech-card rounded-2xl p-5 flex flex-col">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 font-mono text-xs font-bold text-[#2563EB] tabular-nums ring-1 ring-blue-100">
                  0{i + 1}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#0F172A]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Trust & Transparency Pillars */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {t.home.trustTitle}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            {t.home.trustSubtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {trustPillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div key={pillar.title} className="fintech-card flex gap-4 rounded-2xl p-6">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${pillar.accent}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F172A]">{pillar.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{pillar.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Upgraded FAQ Accordion + Gradient-Bordered Support Card */}
      <section className="border-t border-slate-200/80 bg-white/80">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Animated FAQ Accordion */}
            <div className="min-w-0 lg:col-span-7">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold tracking-tight text-[#0F172A]">
                  {t.home.faqPreviewTitle}
                </h2>
                <Link
                  to="/faqs"
                  className="text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline whitespace-nowrap"
                >
                  {t.home.faqPreviewLink} →
                </Link>
              </div>

              <div className="mt-6 space-y-3">
                {MOCK_FAQS.slice(0, 4).map((faq) => {
                  const isOpen = openFaqId === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className={`overflow-hidden rounded-xl border transition-colors duration-200 ${
                        isOpen
                          ? 'border-blue-200/90 bg-blue-50/55 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#0F172A]"
                      >
                        <span>{pick(faq.question)}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#2563EB]' : 'text-slate-400'
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            key="content"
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
            </div>

            {/* Soft Gradient-Bordered Support Card */}
            <div className="min-w-0 lg:col-span-5">
              <div className="rounded-2xl bg-gradient-to-br from-[#2563EB]/45 via-indigo-400/25 to-[#F59E0B]/50 p-[1.5px] shadow-[0_14px_36px_-14px_rgba(37,99,235,0.22)]">
                <div className="rounded-[14.5px] bg-white p-7 sm:p-8 space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0F172A] to-[#2563EB] text-white shadow-md shadow-blue-600/20">
                    <FileCheck2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A]">{t.home.supportCtaTitle}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{t.home.supportCtaDesc}</p>
                  <div className="pt-2 flex flex-wrap gap-3">
                    <Link
                      to="/support"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-700/25 hover:brightness-110 transition-all"
                    >
                      {t.home.supportCtaButton}
                    </Link>
                    <Link
                      to="/dashboard"
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-[#0F172A] hover:border-[#2563EB] hover:text-[#2563EB] hover:bg-blue-50/40 transition-all"
                    >
                      {t.nav.customerPreview}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
