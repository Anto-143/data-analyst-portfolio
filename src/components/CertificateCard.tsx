import { useRef, useState } from 'react';
import { Award, ExternalLink, ImagePlus, Link2, Pencil, Trash2 } from 'lucide-react';
import type { CertificationItem } from '../data/portfolioData';
import type { StoredAsset } from '../utils/assetStorage';
import { sanitizeExternalUrl, validateUploadFile } from '../utils/portfolioLogic';

interface CertificateCardProps {
  certification: CertificationItem;
  uploadedImage: StoredAsset | null;
  credentialUrl: string;
  onUploadImage: (certId: string, file: File) => Promise<void>;
  onRemoveImage: (certId: string) => Promise<void>;
  onSaveCredentialUrl: (certId: string, url: string) => void;
  onPreviewImage: (cert: CertificationItem, asset: StoredAsset) => void;
  onEdit: (cert: CertificationItem) => void;
  onDelete: (certId: string) => void;
}

export function CertificateCard({
  certification,
  uploadedImage,
  credentialUrl,
  onUploadImage,
  onRemoveImage,
  onSaveCredentialUrl,
  onPreviewImage,
  onEdit,
  onDelete,
}: CertificateCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingLink, setEditingLink] = useState(false);
  const [linkDraft, setLinkDraft] = useState(credentialUrl);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleImageSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validation = validateUploadFile(file, 'image');
    if (!validation.valid) {
      setErrorMsg(validation.error ?? 'Invalid image file.');
      return;
    }

    setErrorMsg(null);
    try {
      await onUploadImage(certification.id, file);
    } catch {
      setErrorMsg('Unable to save certificate image locally.');
    }
  };

  const handleSaveLink = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = linkDraft.trim();
    if (!trimmed) {
      setErrorMsg(null);
      onSaveCredentialUrl(certification.id, '');
      setEditingLink(false);
      return;
    }

    const sanitized = sanitizeExternalUrl(trimmed);
    if (!sanitized) {
      setErrorMsg('Enter a valid credential URL starting with https:// or http://.');
      return;
    }

    setErrorMsg(null);
    onSaveCredentialUrl(certification.id, sanitized);
    setLinkDraft(sanitized);
    setEditingLink(false);
  };

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B1324] dark:hover:border-slate-700">
      <div>
        {/* Clean unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-blue-700 dark:text-teal-400">
            {certification.issuer}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="font-mono tabular-nums">{certification.date}</span>
            <button
              type="button"
              onClick={() => onEdit(certification)}
              aria-label={`Edit ${certification.title}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Pencil className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(certification.id)}
              aria-label={`Delete ${certification.title}`}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        <h3 className="mt-2.5 font-display text-base font-bold leading-snug text-slate-900 dark:text-white">
          {certification.title}
        </h3>

        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {certification.focus}
        </p>

        {/* Uploaded certificate preview thumbnail if provided */}
        {uploadedImage && (
          <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => onPreviewImage(certification, uploadedImage)}
              className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              aria-label={`Preview ${certification.title} certificate image`}
            >
              <img
                src={uploadedImage.dataUrl}
                alt={`${certification.title} certificate`}
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
              />
            </button>
          </div>
        )}
      </div>

      {/* Certificate Image & Credential URL Controls */}
      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
        {editingLink && (
          <form onSubmit={handleSaveLink} className="space-y-2">
            <label htmlFor={`cred-url-${certification.id}`} className="sr-only">
              Credential URL for {certification.title}
            </label>
            <input
              id={`cred-url-${certification.id}`}
              type="url"
              value={linkDraft}
              onChange={(e) => setLinkDraft(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="min-h-[34px] rounded-md bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Save Link
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingLink(false);
                  setLinkDraft(credentialUrl);
                  setErrorMsg(null);
                }}
                className="min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {errorMsg && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {errorMsg}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageSelect}
              className="sr-only"
              aria-label={`Upload certificate image for ${certification.title}`}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <ImagePlus className="h-3.5 w-3.5 text-blue-600 dark:text-teal-400" />
              <span>{uploadedImage ? 'Replace Image' : 'Add Image'}</span>
            </button>

            {uploadedImage && (
              <button
                type="button"
                onClick={() => void onRemoveImage(certification.id)}
                aria-label={`Remove certificate image for ${certification.title}`}
                className="inline-flex min-h-[36px] items-center justify-center rounded-lg px-2 py-1.5 text-xs text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {credentialUrl ? (
              <div className="flex items-center gap-1.5">
                <a
                  href={credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <span>Verify</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setLinkDraft(credentialUrl);
                    setEditingLink(true);
                  }}
                  aria-label={`Edit credential link for ${certification.title}`}
                  className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Link2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setLinkDraft('');
                  setEditingLink((prev) => !prev);
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Award className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>Add Link</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
