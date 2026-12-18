import { useEffect, useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { CertificationItem } from '../data/portfolioData';
import type { StoredAsset } from '../utils/assetStorage';
import { filterCertificationsByIssuer, getAvailableCertIssuers } from '../utils/portfolioLogic';
import { AddCertificateModal } from './AddCertificateModal';
import { CertificateCard } from './CertificateCard';

interface CertificationsProps {
  certifications: CertificationItem[];
  isEditMode: boolean;
  certImages: Record<string, StoredAsset>;
  certLinks: Record<string, string>;
  onSaveCertificate: (payload: {
    cert: CertificationItem;
    credentialUrl: string;
    imageFile: File | null;
    removeExistingImage: boolean;
  }) => Promise<void>;
  onDeleteCertificate: (certId: string) => Promise<void>;
  onUploadImage: (certId: string, file: File) => Promise<void>;
  onRemoveImage: (certId: string) => Promise<void>;
  onSaveCredentialUrl: (certId: string, url: string) => void;
}

export function Certifications({
  certifications,
  isEditMode,
  certImages,
  certLinks,
  onSaveCertificate,
  onDeleteCertificate,
  onUploadImage,
  onRemoveImage,
  onSaveCredentialUrl,
}: CertificationsProps) {
  const [selectedIssuer, setSelectedIssuer] = useState<string>('All');
  const [previewTarget, setPreviewTarget] = useState<{
    cert: CertificationItem;
    asset: StoredAsset;
  } | null>(null);
  const [certFormOpen, setCertFormOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificationItem | null>(null);

  const issuerFilters = useMemo(
    () => getAvailableCertIssuers(certifications),
    [certifications]
  );
  const effectiveIssuer = issuerFilters.includes(selectedIssuer) ? selectedIssuer : 'All';
  const filteredCertifications = useMemo(
    () => filterCertificationsByIssuer(certifications, effectiveIssuer),
    [certifications, effectiveIssuer]
  );

  useEffect(() => {
    if (!previewTarget) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewTarget(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previewTarget]);

  return (
    <section
      id="certifications"
      className="border-b border-slate-200/80 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#070D19]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-blue-700 dark:text-teal-400">
                Credentials &amp; Training
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl dark:text-white">
                Industry Certifications &amp; Job Simulations
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Completed structured coursework and practical job simulations across SQL problem solving, Power BI storytelling, Python Pandas, and forensic data review.
              </p>
            </div>

            {isEditMode && (
              <button
                type="button"
                onClick={() => {
                  setEditingCert(null);
                  setCertFormOpen(true);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 self-start rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 sm:self-end"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Certificate</span>
              </button>
            )}
          </div>

          {/* Issuer Filter Bar */}
          <div
            role="group"
            aria-label="Filter certifications by issuing organization"
            className="inline-flex w-fit flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#0B1324]"
          >
            {issuerFilters.map((issuer) => {
              const isSelected = effectiveIssuer === issuer;
              return (
                <button
                  key={issuer}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedIssuer(issuer)}
                  className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-blue-600'
                      : 'text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {issuer}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCertifications.map((cert) => (
            <CertificateCard
              key={cert.id}
              certification={cert}
              isEditMode={isEditMode}
              uploadedImage={certImages[cert.id] ?? null}
              credentialUrl={certLinks[cert.id] ?? ''}
              onUploadImage={onUploadImage}
              onRemoveImage={onRemoveImage}
              onSaveCredentialUrl={onSaveCredentialUrl}
              onPreviewImage={(c, asset) => setPreviewTarget({ cert: c, asset })}
              onEdit={(c) => {
                setEditingCert(c);
                setCertFormOpen(true);
              }}
              onDelete={(certId) => void onDeleteCertificate(certId)}
            />
          ))}
        </div>
      </div>

      <AddCertificateModal
        open={certFormOpen}
        editingCert={editingCert}
        existingCredentialUrl={editingCert ? certLinks[editingCert.id] ?? '' : ''}
        existingImageDataUrl={editingCert ? certImages[editingCert.id]?.dataUrl ?? null : null}
        onClose={() => {
          setCertFormOpen(false);
          setEditingCert(null);
        }}
        onSave={onSaveCertificate}
      />

      {/* Lightbox for uploaded certificate image */}
      {previewTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setPreviewTarget(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B1324]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div>
                <h3
                  id="cert-preview-title"
                  className="font-display text-base font-bold text-slate-900 dark:text-white"
                >
                  {previewTarget.cert.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {previewTarget.cert.issuer} · {previewTarget.cert.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTarget(null)}
                aria-label="Close certificate preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="bg-slate-100 p-4 dark:bg-slate-950">
              <img
                src={previewTarget.asset.dataUrl}
                alt={previewTarget.cert.title}
                referrerPolicy="no-referrer"
                className="mx-auto max-h-[70vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

