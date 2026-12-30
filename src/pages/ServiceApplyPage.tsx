import React, {useEffect, useRef, useState} from 'react';
import {Link, useNavigate, useParams} from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  RefreshCw,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  SERVICE_APPLICATION_FORM_CONFIG,
  type AdditionalFieldConfig,
  type UploadSlotConfig,
} from '../data/applicationFormConfig';
import {useLocalization} from '../i18n/LocalizationContext';
import {usePreviewState} from '../context/PreviewStateContext';
import {formatBytes} from '../data/orderRepository';
import {getLocalizedServiceTitle} from '../data/serviceDetailTranslations';
import {getLocalizedApplyPhrase, getLocalizedUploadHint} from '../data/applyFormTranslations';
import {compressImageForFirestore} from '../utils/imageCompression';

interface UploadedFileInfo {
  name: string;
  sizeBytes: number;
  mimeType: string;
  previewDataUrl?: string;
}

export const ServiceApplyPage: React.FC = () => {
  const {categorySlug = '', serviceSlug = ''} = useParams();
  const navigate = useNavigate();
  const {t, locale, pick} = useLocalization();
  const {
    authUser,
    authInitialized,
    customerProfile,
    profileLoading,
    isProfileComplete,
    serviceCategories,
    setPendingServiceToApply,
    addToBasket,
    setPendingApplicationDraft,
  } = usePreviewState();

  const foundCategory = serviceCategories.find((c) => c.slug === categorySlug);
  const foundService = foundCategory?.subServices.find((s) => s.slug === serviceSlug);
  const match = foundCategory && foundService ? {category: foundCategory, service: foundService} : null;
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const [uploadedFiles, setUploadedFiles] = useState<Record<string, UploadedFileInfo>>({});
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [missingUploads, setMissingUploads] = useState<string[]>([]);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!match || !authInitialized || profileLoading) return;
    if (!authUser || !isProfileComplete) {
      const cfg = SERVICE_APPLICATION_FORM_CONFIG[match.service.id];
      const cleanName = (cfg?.pageTitle ?? pick(match.service.title)).replace(/\s+Apply$/i, '');
      setPendingServiceToApply({
        categorySlug: match.category.slug,
        serviceSlug: match.service.slug,
        serviceName: cleanName,
        applyPath: `/services/${match.category.slug}/${match.service.slug}/apply`,
      });
      navigate('/signup', {replace: true});
    }
  }, [
    match,
    authInitialized,
    profileLoading,
    authUser,
    isProfileComplete,
    pick,
    setPendingServiceToApply,
    navigate,
  ]);

  // Auto-fill customer's name and 10-digit mobile number if those form fields are empty
  useEffect(() => {
    if (!match) return;
    const cfgFields: AdditionalFieldConfig[] =
      SERVICE_APPLICATION_FORM_CONFIG[match.service.id]?.fields ?? [];
    if (cfgFields.length === 0) return;

    const profileMobile = (customerProfile?.mobile ?? '').replace(/\D/g, '').slice(-10);
    const profileName = (customerProfile?.fullName ?? authUser?.displayName ?? '').trim();
    const profileEmail =
      customerProfile?.email &&
      !customerProfile.email.toLowerCase().endsWith('@bharatcenter.in') &&
      !customerProfile.email.toLowerCase().endsWith('@mobile.bharatcenter.in')
        ? customerProfile.email
        : '';

    if (!profileMobile && !profileName && !profileEmail) return;

    setFieldValues((prev) => {
      let changed = false;
      const next = {...prev};

      for (const field of cfgFields) {
        if ((next[field.id] ?? '').trim()) continue;
        const lowerId = field.id.toLowerCase();
        const lowerLabel = field.label.toLowerCase();

        if (
          profileMobile &&
          (field.type === 'tel' || lowerId.includes('mobile') || lowerLabel.includes('mobile'))
        ) {
          next[field.id] = profileMobile;
          changed = true;
        } else if (
          profileEmail &&
          (field.type === 'email' || lowerId.includes('email') || lowerLabel.includes('email'))
        ) {
          next[field.id] = profileEmail;
          changed = true;
        } else if (
          profileName &&
          (lowerLabel.includes('applicant') ||
            lowerLabel.includes('full name') ||
            lowerId === 'full-name' ||
            lowerId === 'applicant-name' ||
            lowerId === 'name') &&
          !lowerLabel.includes('mother') &&
          !lowerLabel.includes('father') &&
          !lowerLabel.includes('spouse') &&
          !lowerLabel.includes('business') &&
          !lowerLabel.includes('firm') &&
          !lowerLabel.includes('company')
        ) {
          next[field.id] = profileName;
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  }, [match, customerProfile, authUser]);

  if (!match) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#0B162C]">{t.apply.notFound}</h1>
        <Link
          to="/services"
          className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
          <span>{t.apply.backToServices}</span>
        </Link>
      </div>
    );
  }

  const {category, service} = match;
  const config = SERVICE_APPLICATION_FORM_CONFIG[service.id];

  const pageTitle =
    locale === 'hi'
      ? pick(service.title)
      : locale === 'en'
        ? config?.pageTitle ?? `${pick(service.title)} Apply`
        : getLocalizedServiceTitle(service.id, locale, config?.pageTitle ?? pick(service.title));
  const uploadSlots: Array<UploadSlotConfig & {rawLabel: string}> =
    service.requiredDocuments.length > 0
      ? service.requiredDocuments.map((doc) => ({
          id: doc.id,
          rawLabel: doc.label.en,
          label:
            locale === 'en'
              ? doc.label.en
              : locale === 'hi'
                ? doc.label.hi || getLocalizedApplyPhrase(doc.label.en, 'hi')
                : getLocalizedApplyPhrase(doc.label.en, locale),
          optional: !doc.required,
          hint: doc.formats,
        }))
      : (config?.uploads ?? []).map((u) => ({
          ...u,
          rawLabel: u.label,
          label: getLocalizedApplyPhrase(u.label, locale),
        }));
  const additionalFields: AdditionalFieldConfig[] = config?.fields ?? [];

  const handleFileSelect = (slotId: string, file: File | null) => {
    if (!file) return;
    setUploadedFiles((prev) => ({
      ...prev,
      [slotId]: {
        name: file.name,
        sizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
      },
    }));

    // Smart HTML5 <canvas> compression (max 900px, JPEG 0.65, <150 KB) for Firestore Free Tier
    if (file.type.startsWith('image/')) {
      void compressImageForFirestore(file).then((compressedDataUrl) => {
        if (!compressedDataUrl) return;
        setUploadedFiles((prev) => {
          const existing = prev[slotId];
          if (!existing || existing.name !== file.name) return prev;
          return {
            ...prev,
            [slotId]: {...existing, previewDataUrl: compressedDataUrl},
          };
        });
      });
    }

    setMissingUploads((prev) => prev.filter((id) => id !== slotId));
    setValidationError(null);
  };

  const handleRemoveFile = (slotId: string) => {
    setUploadedFiles((prev) => {
      const next = {...prev};
      delete next[slotId];
      return next;
    });
    const input = fileInputRefs.current[slotId];
    if (input) input.value = '';
  };

  const handleFieldChange = (fieldId: string, value: string) => {
    setFieldValues((prev) => ({...prev, [fieldId]: value}));
    if (value.trim()) {
      setMissingFields((prev) => prev.filter((id) => id !== fieldId));
    }
    setValidationError(null);
  };

  const handleMakePayment = (e: React.FormEvent) => {
    e.preventDefault();

    const missingDocIds = uploadSlots
      .filter((slot) => !slot.optional && !uploadedFiles[slot.id])
      .map((slot) => slot.id);

    const missingFieldIds = additionalFields
      .filter((field) => field.required && !(fieldValues[field.id] ?? '').trim())
      .map((field) => field.id);

    setMissingUploads(missingDocIds);
    setMissingFields(missingFieldIds);

    if (missingDocIds.length > 0 || missingFieldIds.length > 0) {
      const parts: string[] = [];
      if (missingDocIds.length > 0) {
        parts.push(
          `${missingDocIds.length} ${
            missingDocIds.length === 1 ? t.apply.validationDocOne : t.apply.validationDocMany
          }`
        );
      }
      if (missingFieldIds.length > 0) {
        parts.push(
          `${missingFieldIds.length} ${
            missingFieldIds.length === 1 ? t.apply.validationFieldOne : t.apply.validationFieldMany
          }`
        );
      }
      setValidationError(
        `${t.apply.validationPrefix} ${parts.join(` ${t.apply.validationAnd} `)} ${t.apply.validationSuffix}`
      );
      return;
    }

    const mobileField = additionalFields.find(
      (f) =>
        f.type === 'tel' ||
        f.id.toLowerCase().includes('mobile') ||
        f.label.toLowerCase().includes('mobile')
    );
    const rawMobile = mobileField ? (fieldValues[mobileField.id] ?? '').trim() : '';
    const fallbackMobileDigits = (customerProfile?.mobile ?? '').replace(/\D/g, '').slice(-10);
    const applicantMobile = rawMobile
      ? rawMobile.startsWith('+91')
        ? rawMobile
        : `+91 ${rawMobile}`
      : fallbackMobileDigits
        ? `+91 ${fallbackMobileDigits}`
        : '+91 98XXXXXX10';

    const formDetails = additionalFields
      .map((field) => {
        const val = (fieldValues[field.id] ?? '').trim();
        if (!val) return null;
        return {
          label: field.label,
          value: field.type === 'password' ? '••••••••' : val,
        };
      })
      .filter((item): item is {label: string; value: string} => item !== null);

    const uploadedDocuments = uploadSlots
      .map((slot) => {
        const info = uploadedFiles[slot.id];
        if (!info) return null;
        return {
          id: slot.id,
          slotLabel: slot.rawLabel,
          fileName: info.name,
          sizeLabel: formatBytes(info.sizeBytes),
          mimeType: info.mimeType,
          previewDataUrl: info.previewDataUrl,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    setPendingApplicationDraft({
      service,
      categorySlug: category.slug,
      pageTitle,
      applicantMobile,
      formDetails,
      uploadedDocuments,
      createdAtIso: new Date().toISOString(),
    });

    addToBasket(service);
    navigate('/checkout', {
      state: {
        fromApplication: true,
        serviceId: service.id,
        uploadedCount: uploadedDocuments.length,
      },
    });
  };

  return (
    <form
      onSubmit={handleMakePayment}
      noValidate
      className="mx-auto max-w-2xl px-4 py-5 sm:py-7 sm:px-6 space-y-4 pb-8"
    >
      {/* 1. Top Title */}
      <header>
        <h1 className="text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#0B162C] leading-tight">
          {pageTitle}
        </h1>
        <p className="mt-1 text-xs sm:text-[13px] text-slate-500">
          {t.apply.pageSubtitle}
        </p>
      </header>

      {/* 2. 2-Column Document Upload Grid */}
      <section aria-label="Document uploads">
        <div className="grid grid-cols-2 gap-3">
          {uploadSlots.map((slot, idx) => {
            const uploaded = uploadedFiles[slot.id];
            const isMissing = missingUploads.includes(slot.id);
            const acceptAttr =
              slot.hint && !slot.hint.includes('PDF')
                ? '.jpg,.jpeg,.png,image/jpeg,image/png'
                : '.jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf';

            return (
              <div
                key={slot.id}
                className={`relative flex flex-col justify-between rounded-2xl border-2 border-dashed p-3 sm:p-3.5 transition-all ${
                  uploaded
                    ? 'border-emerald-400 bg-emerald-50/45'
                    : isMissing
                      ? 'border-red-400 bg-red-50/40'
                      : 'border-slate-300 bg-white hover:border-blue-500 hover:bg-blue-50/20'
                }`}
              >
                <input
                  ref={(node) => {
                    fileInputRefs.current[slot.id] = node;
                  }}
                  type="file"
                  accept={acceptAttr}
                  className="sr-only"
                  aria-label={slot.label}
                  onChange={(e) => {
                    const selected = e.target.files?.[0] ?? null;
                    handleFileSelect(slot.id, selected);
                  }}
                />

                {/* Top Row: Number Badge + Optional / Required Indicator */}
                <div className="flex items-center justify-between gap-1.5">
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[11px] font-bold tabular-nums ${
                      uploaded
                        ? 'bg-emerald-600 text-white'
                        : isMissing
                          ? 'bg-red-100 text-red-700'
                          : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  {slot.optional ? (
                    <span className="text-[10px] font-medium text-slate-400">{t.apply.optional}</span>
                  ) : (
                    <span className="text-[10px] font-semibold text-red-500">{t.apply.requiredStar}</span>
                  )}
                </div>

                {uploaded ? (
                  <div className="mt-2.5 flex flex-1 flex-col items-center text-center">
                    <CheckCircle2
                      className="h-6 w-6 text-emerald-600 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="mt-1 text-[11px] font-bold text-emerald-700">
                      ✓ {t.apply.uploaded}
                    </span>
                    <p
                      title={uploaded.name}
                      className="mt-1 w-full truncate text-[11px] font-medium text-slate-700"
                    >
                      {uploaded.name}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-500 line-clamp-1">
                      {slot.label}
                    </p>

                    <div className="mt-2.5 flex items-center justify-center gap-1.5 w-full">
                      <button
                        type="button"
                        onClick={() => fileInputRefs.current[slot.id]?.click()}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-400 hover:text-blue-600 transition-colors cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" aria-hidden="true" />
                        <span>{t.apply.replace}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(slot.id)}
                        aria-label={`${t.apply.removeLabel} ${slot.label}`}
                        className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-1 text-slate-500 hover:border-red-300 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRefs.current[slot.id]?.click()}
                    className="mt-2.5 flex flex-1 flex-col items-center justify-center text-center py-1.5 cursor-pointer focus-visible:outline-none"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-blue-600">
                      <UploadCloud className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="mt-2 text-xs sm:text-[13px] font-bold text-[#0B162C] leading-snug">
                      {slot.label}
                    </span>
                    <span className="mt-1 text-[10px] font-medium text-slate-500" dir="auto">
                      {getLocalizedUploadHint(slot.hint, locale)}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Additional Information Section */}
      <section
        aria-labelledby="additional-info-heading"
        className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm"
      >
        <h2
          id="additional-info-heading"
          className="text-[15px] sm:text-base font-bold text-[#0B162C]"
        >
          {t.apply.additionalInfo}
        </h2>

        {additionalFields.length === 0 ? (
          <p className="mt-2.5 text-xs sm:text-sm text-slate-600">
            {t.apply.noAdditionalFields}
          </p>
        ) : (
          <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {additionalFields.map((field) => {
              const value = fieldValues[field.id] ?? '';
              const isMissing = missingFields.includes(field.id);
              const isPassword = field.type === 'password';
              const revealed = Boolean(showPasswords[field.id]);
              const inputId = `apply-field-${field.id}`;
              const localizedLabel = getLocalizedApplyPhrase(field.label, locale);
              const localizedPlaceholder = field.placeholder
                ? getLocalizedApplyPhrase(field.placeholder, locale)
                : `${t.apply.enterPrefix} ${localizedLabel}`;
              const useLtrInput = field.type === 'tel' || field.type === 'email' || isPassword;

              return (
                <div key={field.id} className="space-y-1.5">
                  <label
                    htmlFor={inputId}
                    className="block text-xs font-semibold text-slate-700"
                  >
                    <span>{localizedLabel}</span>
                    {field.required && (
                      <span className="ms-0.5 text-red-500" aria-hidden="true">
                        *
                      </span>
                    )}
                  </label>

                  {field.type === 'select' && field.options ? (
                    <select
                      id={inputId}
                      required={field.required}
                      value={value}
                      onChange={(e) => handleFieldChange(field.id, e.target.value)}
                      className={`h-10.5 w-full rounded-xl border bg-white px-3 text-sm text-[#0B162C] focus:outline-none transition-colors ${
                        isMissing
                          ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                          : 'border-slate-300 focus:border-blue-600'
                      }`}
                    >
                      <option value="">{t.apply.selectPrefix} {localizedLabel}</option>
                      {field.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {getLocalizedApplyPhrase(opt, locale)}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="relative">
                      <input
                        id={inputId}
                        type={isPassword ? (revealed ? 'text' : 'password') : (field.type ?? 'text')}
                        required={field.required}
                        value={value}
                        maxLength={field.type === 'tel' ? 10 : undefined}
                        placeholder={localizedPlaceholder}
                        dir={useLtrInput ? 'ltr' : undefined}
                        onChange={(e) => {
                          const next =
                            field.type === 'tel'
                              ? e.target.value.replace(/\D/g, '')
                              : e.target.value;
                          handleFieldChange(field.id, next);
                        }}
                        className={`h-10.5 w-full rounded-xl border bg-white px-3 text-sm text-[#0B162C] placeholder:text-slate-400 focus:outline-none transition-colors ${
                          useLtrInput ? 'rtl:text-right' : ''
                        } ${
                          isPassword ? 'pe-10' : ''
                        } ${
                          isMissing
                            ? 'border-red-400 bg-red-50/30 focus:border-red-500'
                            : 'border-slate-300 focus:border-blue-600'
                        }`}
                      />
                      {isPassword && (
                        <button
                          type="button"
                          onClick={() =>
                            setShowPasswords((prev) => ({...prev, [field.id]: !prev[field.id]}))
                          }
                          aria-label={revealed ? t.apply.hidePassword : t.apply.showPassword}
                          className="absolute end-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        >
                          {revealed ? (
                            <EyeOff className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 4. Note Section */}
      <section
        aria-label="Important application notes"
        className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 sm:p-4"
      >
        <div className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" />
          <h2 className="text-xs sm:text-[13px] font-bold text-[#0B162C]">{t.apply.noteHeading}</h2>
        </div>
        <ul className="mt-2 space-y-1.5 ps-5 list-disc text-xs leading-relaxed text-slate-700">
          <li>{t.apply.note1}</li>
          <li>{t.apply.note2}</li>
          <li>{t.apply.note3}</li>
        </ul>
      </section>

      {/* Validation Alert if Mandatory Uploads or Fields are Missing */}
      {validationError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{validationError}</span>
        </div>
      )}

      {/* 5. Bottom Dual Action Buttons (Back & Make Payment) */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Link
          to={`/services/${category.slug}/${service.slug}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.99] transition-all whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
          <span>{t.nav.back}</span>
        </Link>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 px-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap"
        >
          <span>{t.apply.makePayment}</span>
          <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
};
