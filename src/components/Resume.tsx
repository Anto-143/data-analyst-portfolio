import { useEffect, useRef, useState } from 'react';
import { Download, Eye, FileText, Trash2, Upload, X } from 'lucide-react';
import type { ProfileInfo } from '../data/portfolioData';
import type { StoredAsset } from '../utils/assetStorage';
import { validateUploadFile } from '../utils/portfolioLogic';

interface ResumeProps {
  profile: ProfileInfo;
  resumeAsset: StoredAsset | null;
  onUploadResume: (file: File) => Promise<void>;
  onRemoveResume: () => Promise<void>;
  onDownloadResume: () => void;
}

export function Resume({
  profile,
  resumeAsset,
  onUploadResume,
  onRemoveResume,
  onDownloadResume,
}: ResumeProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!previewOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previewOpen]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validation = validateUploadFile(file, 'pdf');
    if (!validation.valid) {
      setUploadError(validation.error ?? 'Invalid PDF file.');
      setStatusNotice(null);
      return;
    }

    setUploadError(null);
    try {
      await onUploadResume(file);
      setStatusNotice(`Uploaded "${file.name}" for viewing and download.`);
    } catch {
      setUploadError('Unable to save PDF locally in browser storage.');
    }
  };

  const handleDownloadClick = () => {
    if (!resumeAsset) {
      setStatusNotice('No resume PDF has been uploaded yet. Please upload your actual PDF first.');
      return;
    }
    setStatusNotice(null);
    onDownloadResume();
  };

  return (
    <section
      id="resume"
      className="border-b border-slate-200/80 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#070D19]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-10 dark:border-slate-800 dark:bg-[#0B1324]">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Left content */}
            <div className="lg:col-span-7">
              <p className="text-sm font-semibold text-blue-700 dark:text-teal-400">Resume</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Explore My Resume
              </h2>
              <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                View my educational background, technical skills, analytical projects, certifications, and achievements across Data, MIS, Power BI, SQL, and Business Analyst roles.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleDownloadClick}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Resume PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStatusNotice(null);
                    setPreviewOpen(true);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  <Eye className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  <span>View Resume</span>
                </button>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label="Upload actual resume PDF"
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Upload className="h-4 w-4" />
                  <span>{resumeAsset ? 'Replace PDF' : 'Upload Resume PDF'}</span>
                </button>
              </div>

              {uploadError && (
                <p role="alert" className="mt-3 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {uploadError}
                </p>
              )}

              {statusNotice && (
                <p
                  role="status"
                  className="mt-3 text-xs font-medium text-blue-700 dark:text-teal-400"
                >
                  {statusNotice}
                </p>
              )}
            </div>

            {/* Right status / placeholder card */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
                {resumeAsset ? (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-teal-400">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                            Resume PDF Ready
                          </p>
                          <p className="mt-0.5 truncate font-display text-sm font-bold text-slate-900 dark:text-white">
                            {resumeAsset.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Available for inline preview and direct PDF download.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void onRemoveResume()}
                        aria-label="Remove uploaded resume PDF"
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-start gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-slate-900 dark:text-white">
                        Resume PDF Placeholder
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        No resume PDF has been uploaded yet. Upload your official PDF file to enable instant preview and download—no synthetic resume PDF is generated.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resume Preview Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B1324]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3
                  id="resume-modal-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  {resumeAsset ? resumeAsset.name : 'Resume Preview'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {profile.fullName} · Data Analyst · MIS Analyst · Power BI &amp; SQL Developer
                </p>
              </div>
              <div className="flex items-center gap-2">
                {resumeAsset && (
                  <button
                    type="button"
                    onClick={onDownloadResume}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close resume preview"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 p-4 dark:bg-slate-950">
              {resumeAsset ? (
                <iframe
                  title="Antony Albert Selvam Resume PDF"
                  src={resumeAsset.dataUrl}
                  className="h-full w-full rounded-lg border border-slate-200 bg-white dark:border-slate-800"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-slate-700 dark:bg-slate-900">
                  <FileText className="h-10 w-10 text-slate-400 dark:text-slate-500" />
                  <h4 className="mt-4 font-display text-base font-bold text-slate-900 dark:text-white">
                    Resume PDF Not Uploaded Yet
                  </h4>
                  <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    Upload your actual resume PDF using the button below to preview it directly in this viewer and enable downloads for recruiters.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Upload Resume PDF</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
