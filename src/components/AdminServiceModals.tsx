import React, {useEffect, useState} from 'react';
import {
  AlertCircle,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  MOCK_SERVICE_CATEGORIES,
  type CategorySlug,
  type DocumentChecklistItem,
  type SubServiceOption,
} from '../data/mockCatalogue';

interface EditableDocRow {
  id: string;
  label: string;
  formats: string;
  required: boolean;
}

interface ServiceEditorModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialService: SubServiceOption | null;
  onClose: () => void;
  onSave: (service: SubServiceOption, isNew: boolean) => Promise<void>;
}

function slugifyTitle(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

export const ServiceEditorModal: React.FC<ServiceEditorModalProps> = ({
  isOpen,
  mode,
  initialService,
  onClose,
  onSave,
}) => {
  const [categorySlug, setCategorySlug] = useState<CategorySlug>('pan-card');
  const [titleEn, setTitleEn] = useState('');
  const [teamEtaEn, setTeamEtaEn] = useState('12–24 hours (team-side assistance)');
  const [feeInput, setFeeInput] = useState('199');
  const [shortDescEn, setShortDescEn] = useState('');
  const [active, setActive] = useState(true);
  const [docs, setDocs] = useState<EditableDocRow[]>([]);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    setSaving(false);

    if (mode === 'edit' && initialService) {
      setCategorySlug(initialService.categorySlug);
      setTitleEn(initialService.title.en);
      setTeamEtaEn(initialService.teamEtaLabel.en);
      setFeeInput(String(initialService.placeholderAssistanceFeeInr));
      setShortDescEn(initialService.shortDescription.en);
      setActive(initialService.active !== false);
      setDocs(
        initialService.requiredDocuments.map((d, idx) => ({
          id: d.id || `doc-${idx + 1}`,
          label: d.label.en,
          formats: d.formats || 'PDF, JPG, PNG',
          required: d.required !== false,
        }))
      );
    } else {
      setCategorySlug('pan-card');
      setTitleEn('');
      setTeamEtaEn('12–24 hours (team-side assistance)');
      setFeeInput('199');
      setShortDescEn('');
      setActive(true);
      setDocs([
        {
          id: `doc-${Date.now()}-1`,
          label: 'Proof of Identity (Aadhaar / Voter ID / Passport)',
          formats: 'PDF, JPG, PNG',
          required: true,
        },
      ]);
    }
  }, [isOpen, mode, initialService]);

  if (!isOpen) return null;

  const handleAddDocRow = () => {
    setDocs((prev) => [
      ...prev,
      {
        id: `doc-${Date.now()}-${prev.length + 1}`,
        label: '',
        formats: 'PDF, JPG, PNG',
        required: true,
      },
    ]);
  };

  const handleRemoveDocRow = (id: string) => {
    setDocs((prev) => prev.filter((row) => row.id !== id));
  };

  const handleUpdateDocRow = (id: string, patch: Partial<EditableDocRow>) => {
    setDocs((prev) => prev.map((row) => (row.id === id ? {...row, ...patch} : row)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedTitle = titleEn.trim();
    const trimmedEta = teamEtaEn.trim();
    const parsedFee = Number(feeInput);

    if (!trimmedTitle) {
      setErrorMsg('Please enter a Sub-Service name.');
      return;
    }
    if (!trimmedEta) {
      setErrorMsg('Please enter a Team ETA.');
      return;
    }
    if (!Number.isFinite(parsedFee) || parsedFee < 0 || parsedFee > 500000) {
      setErrorMsg('Please enter a valid Assistance Fee (₹0 to ₹5,00,000).');
      return;
    }

    const catMeta =
      MOCK_SERVICE_CATEGORIES.find((c) => c.slug === categorySlug) ??
      MOCK_SERVICE_CATEGORIES[0];

    const cleanedDocs: DocumentChecklistItem[] = docs
      .filter((row) => row.label.trim().length > 0)
      .map((row, idx) => {
        const cleanLabel = row.label.trim();
        const existingDoc = initialService?.requiredDocuments.find((d) => d.id === row.id);
        return {
          id: row.id || `doc-${idx + 1}`,
          label:
            existingDoc && existingDoc.label.en === cleanLabel
              ? existingDoc.label
              : {en: cleanLabel, hi: cleanLabel},
          formats: row.formats.trim() || 'PDF, JPG, PNG',
          maxSizeMb: existingDoc?.maxSizeMb ?? 5,
          required: row.required,
        };
      });

    const isNew = mode === 'create' || !initialService;
    const generatedSlug = slugifyTitle(trimmedTitle) || `service-${Date.now()}`;
    const serviceId = isNew
      ? `srv-${catMeta.code.toLowerCase()}-${generatedSlug.slice(0, 20)}-${Date.now().toString().slice(-4)}`
      : initialService.id;

    const trimmedShortDesc =
      shortDescEn.trim() || `Guided online documentation and assistance for ${trimmedTitle}.`;

    const payload: SubServiceOption = {
      id: serviceId,
      slug: isNew ? generatedSlug : initialService.slug,
      categorySlug,
      title:
        !isNew && initialService.title.en === trimmedTitle
          ? initialService.title
          : {en: trimmedTitle, hi: trimmedTitle},
      shortDescription:
        !isNew && initialService.shortDescription.en === trimmedShortDesc
          ? initialService.shortDescription
          : {en: trimmedShortDesc, hi: trimmedShortDesc},
      fullDescription: isNew
        ? {en: trimmedShortDesc, hi: trimmedShortDesc}
        : initialService.fullDescription,
      eligibility: isNew ? [] : initialService.eligibility,
      requiredDocuments: cleanedDocs,
      informationNeeded: isNew ? [] : initialService.informationNeeded,
      placeholderAssistanceFeeInr: Math.round(parsedFee),
      officialChargesNote: isNew
        ? {
            en: 'Official portal charges, if applicable, are separate from Bharat Center assistance fees.',
            hi: 'आधिकारिक पोर्टल शुल्क, यदि लागू हो, भारत सेंटर सहायता शुल्क से अलग हैं।',
          }
        : initialService.officialChargesNote,
      teamEtaLabel:
        !isNew && initialService.teamEtaLabel.en === trimmedEta
          ? initialService.teamEtaLabel
          : {en: trimmedEta, hi: trimmedEta},
      limitations: isNew ? [] : initialService.limitations,
      officialPortalLabel: isNew
        ? `${catMeta.title.en} Official Portal`
        : initialService.officialPortalLabel,
      officialPortalUrl: isNew ? catMeta.officialPortalUrl : initialService.officialPortalUrl,
      mayRequireOtpOrCall: isNew ? true : initialService.mayRequireOtpOrCall,
      active,
    };

    setSaving(true);
    try {
      await onSave(payload, isNew);
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not save service to Firestore. Please check admin permissions and try again.';
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <form
        onSubmit={(e) => void handleSubmit(e)}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 shrink-0">
          <div>
            <h2
              id="service-editor-title"
              className="text-base font-bold text-[#0F172A]"
            >
              {mode === 'create' ? 'Add New Service' : 'Edit Service'}
            </h2>
            <p className="text-[11px] text-slate-500">
              Changes save directly to Firestore and sync live with the Customer Portal.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Close service editor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#0F172A] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-5 py-4 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label
                htmlFor="srv-category"
                className="block font-semibold text-slate-700"
              >
                Category
              </label>
              <select
                id="srv-category"
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value as CategorySlug)}
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs font-medium text-[#0F172A] focus:border-[#1662D4] focus:outline-none"
              >
                {MOCK_SERVICE_CATEGORIES.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.code} — {cat.title.en}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="srv-fee" className="block font-semibold text-slate-700">
                Assistance Fee (₹)
              </label>
              <input
                id="srv-fee"
                type="number"
                min={0}
                max={500000}
                step={1}
                required
                value={feeInput}
                onChange={(e) => setFeeInput(e.target.value)}
                placeholder="199"
                className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-xs font-semibold text-[#0F172A] focus:border-[#1662D4] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="srv-title" className="block font-semibold text-slate-700">
              Sub-Service Name
            </label>
            <input
              id="srv-title"
              type="text"
              required
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              placeholder="e.g., New PAN Application Assistance"
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-[#0F172A] focus:border-[#1662D4] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="srv-eta" className="block font-semibold text-slate-700">
              Team ETA
            </label>
            <input
              id="srv-eta"
              type="text"
              required
              value={teamEtaEn}
              onChange={(e) => setTeamEtaEn(e.target.value)}
              placeholder="e.g., 12–24 hours (team-side assistance)"
              className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-xs text-[#0F172A] focus:border-[#1662D4] focus:outline-none"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="srv-short-desc" className="block font-semibold text-slate-700">
              Short Description <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="srv-short-desc"
              rows={2}
              value={shortDescEn}
              onChange={(e) => setShortDescEn(e.target.value)}
              placeholder="Brief 1-line summary shown to customers..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-[#0F172A] focus:border-[#1662D4] focus:outline-none resize-none"
            />
          </div>

          {/* Active / Inactive Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
            <div>
              <p className="font-semibold text-[#0F172A]">Service Visibility</p>
              <p className="text-[11px] text-slate-500">
                {active
                  ? 'Active — visible in Customer Portal & Checkout'
                  : 'Inactive — hidden from Customer Portal'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => setActive((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                active ? 'bg-emerald-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                  active ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Required Documents Checklist Editor */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="font-semibold text-slate-700">
                Required Documents Checklist ({docs.length})
              </label>
              <button
                type="button"
                onClick={handleAddDocRow}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1662D4] hover:bg-blue-100 transition-colors cursor-pointer"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Add Document</span>
              </button>
            </div>

            {docs.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 px-3 py-3 text-center text-[11px] text-slate-500">
                No documents configured yet. Click &ldquo;Add Document&rdquo; to add checklist items.
              </p>
            ) : (
              <div className="space-y-2">
                {docs.map((row, idx) => (
                  <div
                    key={row.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-2.5 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold text-slate-400 w-4 shrink-0">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={row.label}
                        onChange={(e) => handleUpdateDocRow(row.id, {label: e.target.value})}
                        placeholder="Document label (e.g., Proof of Identity)"
                        className="h-8.5 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-[#0F172A] focus:border-[#1662D4] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveDocRow(row.id)}
                        aria-label={`Remove document ${idx + 1}`}
                        className="inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 pl-6">
                      <input
                        type="text"
                        value={row.formats}
                        onChange={(e) => handleUpdateDocRow(row.id, {formats: e.target.value})}
                        placeholder="PDF, JPG, PNG"
                        className="h-7.5 w-36 rounded-lg border border-slate-200 bg-white px-2 text-[11px] text-slate-600 focus:border-[#1662D4] focus:outline-none"
                      />
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={row.required}
                          onChange={(e) =>
                            handleUpdateDocRow(row.id, {required: e.target.checked})
                          }
                          className="h-3.5 w-3.5 rounded border-slate-300 text-[#1662D4]"
                        />
                        <span>Required</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="h-9 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#1662D4] px-4 text-xs font-semibold text-white hover:bg-[#124FAD] disabled:opacity-65 transition-colors cursor-pointer"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
            <span>{saving ? 'Saving...' : mode === 'create' ? 'Create Service' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

interface DeleteServiceDialogProps {
  service: SubServiceOption | null;
  categoryCode: string;
  onCancel: () => void;
  onConfirm: (serviceId: string) => Promise<void>;
}

export const DeleteServiceDialog: React.FC<DeleteServiceDialogProps> = ({
  service,
  categoryCode,
  onCancel,
  onConfirm,
}) => {
  const [deleting, setDeleting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDeleting(false);
    setErrorMsg(null);
  }, [service]);

  if (!service) return null;

  const handleConfirm = async () => {
    setDeleting(true);
    setErrorMsg(null);
    try {
      await onConfirm(service.id);
      onCancel();
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : 'Failed to delete service from Firestore.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-service-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={() => {
        if (!deleting) onCancel();
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl space-y-4"
      >
        <div className="space-y-1.5">
          <span className="inline-flex items-center rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700 border border-red-200">
            {categoryCode}
          </span>
          <h2 id="delete-service-title" className="text-base font-bold text-[#0F172A]">
            Delete &ldquo;{service.title.en}&rdquo;?
          </h2>
          <p className="text-xs leading-relaxed text-slate-600">
            This will permanently remove this service from Firestore and hide it from the Customer Portal and Checkout.
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="h-9 rounded-xl border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={() => void handleConfirm()}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-65 transition-colors cursor-pointer"
          >
            {deleting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{deleting ? 'Deleting...' : 'Delete Service'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
