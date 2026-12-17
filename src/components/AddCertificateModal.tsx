import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import type { CertificationItem } from '../data/portfolioData';
import {
  sanitizeExternalUrl,
  slugifyId,
  validateCertificationInput,
  validateUploadFile,
} from '../utils/portfolioLogic';

interface AddCertificateModalProps {
  open: boolean;
  editingCert: CertificationItem | null;
  existingCredentialUrl?: string;
  existingImageDataUrl?: string | null;
  onClose: () => void;
  onSave: (payload: {
    cert: CertificationItem;
    credentialUrl: string;
    imageFile: File | null;
    removeExistingImage: boolean;
  }) => Promise<void>;
}

export function AddCertificateModal({
  open,
  editingCert,
  existingCredentialUrl = '',
  existingImageDataUrl = null,
  onClose,
  onSave,
}: AddCertificateModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [date, setDate] = useState('');
  const [focus, setFocus] = useState('');
  const [credentialUrl, setCredentialUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(editingCert?.title ?? '');
    setIssuer(editingCert?.issuer ?? '');
    setDate(editingCert?.date ?? '');
    setFocus(editingCert?.focus ?? '');
    setCredentialUrl(existingCredentialUrl);
    setImageFile(null);
    setPreviewUrl(existingImageDataUrl);
    setRemoveExistingImage(false);
    setErrors({});
  }, [open, editingCert, existingCredentialUrl, existingImageDataUrl]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!imageFile) return;
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  if (!open) return null;

  const handleImagePick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const check = validateUploadFile(file, 'image');
    if (!check.valid) {
      setErrors((prev) => ({ ...prev, image: check.error ?? 'Invalid image file.' }));
      return;
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next.image;
      return next;
    });
    setImageFile(file);
    setRemoveExistingImage(false);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = validateCertificationInput({
      title,
      issuer,
      date,
      focus,
      credentialUrl,
    });

    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setIsSaving(true);
    try {
      const cert: CertificationItem = {
        id: editingCert?.id ?? `cert-${slugifyId(title)}-${Date.now().toString(36)}`,
        title: title.trim(),
        issuer: issuer.trim(),
        date: date.trim(),
        focus: focus.trim(),
      };
      const cleanUrl = credentialUrl.trim() ? sanitizeExternalUrl(credentialUrl) ?? '' : '';
      await onSave({
        cert,
        credentialUrl: cleanUrl,
        imageFile,
        removeExistingImage,
      });
      onClose();
    } catch {
      setErrors({ form: 'Could not save certificate. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-cert-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B1324]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h3
              id="add-cert-modal-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {editingCert ? 'Edit Certificate' : 'Add New Certificate'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Add your certificate details and attach the certificate image.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate form"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label htmlFor="cert-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Certificate Title
            </label>
            <input
              id="cert-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Microsoft Power BI Data Analyst"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cert-issuer" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Issuing Organization
              </label>
              <input
                id="cert-issuer"
                type="text"
                value={issuer}
                onChange={(e) => setIssuer(e.target.value)}
                placeholder="e.g. LinkedIn Learning, Forage, Microsoft"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {errors.issuer && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.issuer}</p>}
            </div>

            <div>
              <label htmlFor="cert-date" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Completion Date
              </label>
              <input
                id="cert-date"
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="e.g. December 2026"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {errors.date && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.date}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="cert-focus" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Skills &amp; Focus Area
            </label>
            <textarea
              id="cert-focus"
              rows={2}
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
              placeholder="Summarize key tools and concepts learned (e.g. DAX, Star Schema, SQL joins, KPI reporting)"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {errors.focus && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.focus}</p>}
          </div>

          <div>
            <label htmlFor="cert-url" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Credential Verification URL (Optional)
            </label>
            <input
              id="cert-url"
              type="url"
              value={credentialUrl}
              onChange={(e) => setCredentialUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {errors.credentialUrl && (
              <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.credentialUrl}</p>
            )}
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Certificate Image (Optional)
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImagePick}
              className="sr-only"
              aria-label="Choose certificate image"
            />
            {previewUrl ? (
              <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
                <img
                  src={previewUrl}
                  alt="Certificate preview"
                  referrerPolicy="no-referrer"
                  className="aspect-[16/10] w-full object-contain bg-slate-100 dark:bg-slate-950"
                />
                <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-3 py-2 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>Replace Image</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setPreviewUrl(null);
                      setRemoveExistingImage(true);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-2 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-6 text-center transition-colors hover:border-blue-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-teal-500/60"
              >
                <ImagePlus className="h-6 w-6 text-blue-600 dark:text-teal-400" />
                <span className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Upload Certificate Screenshot or Scan
                </span>
                <span className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  PNG, JPG, or WebP · Max 8 MB
                </span>
              </button>
            )}
            {errors.image && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.image}</p>}
          </div>

          {errors.form && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{errors.form}</p>}

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="min-h-[40px] rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {isSaving ? 'Saving...' : editingCert ? 'Save Changes' : 'Add Certificate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
