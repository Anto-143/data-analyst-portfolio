import { useEffect, useRef, useState } from 'react';
import { Download, Eye, FileText, Printer, Trash2, Upload, X } from 'lucide-react';
import type {
  AchievementItem,
  CertificationItem,
  ProfileInfo,
  ProjectItem,
  SkillCategory,
} from '../data/portfolioData';
import type { StoredAsset } from '../utils/assetStorage';
import { validateUploadFile } from '../utils/portfolioLogic';

interface ResumeProps {
  profile: ProfileInfo;
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
  skillCategories: SkillCategory[];
  isEditMode: boolean;
  resumeAsset: StoredAsset | null;
  onUploadResume: (file: File) => Promise<void>;
  onRemoveResume: () => Promise<void>;
  onDownloadResume: () => void;
}

export function Resume({
  profile,
  projects,
  certifications,
  achievements,
  skillCategories,
  isEditMode,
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

  return (
    <section
      id="resume"
      className="border-b border-slate-200/80 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#070D19]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-10 dark:border-slate-800 dark:bg-[#0B1324]">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left content */}
            <div className="lg:col-span-6">
              <p className="text-sm font-semibold text-blue-700 dark:text-teal-400">
                Curriculum Vitae
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
                Candidate Resume &amp; Summary
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                Review my structured qualification summary spanning SQL engineering, Power BI reporting, relational modeling, and academic credentials—available for instant inspection or PDF download.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {resumeAsset ? (
                  <>
                    <button
                      type="button"
                      onClick={onDownloadResume}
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
                      <span>Preview PDF</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setStatusNotice(null);
                      setPreviewOpen(true);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
                  >
                    <Eye className="h-4 w-4" />
                    <span>View Structured Resume</span>
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label="Upload actual resume PDF"
                />

                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Upload className="h-4 w-4" />
                    <span>{resumeAsset ? 'Replace PDF' : 'Attach Official PDF'}</span>
                  </button>
                )}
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

            {/* Right Executive Candidate Dossier Summary */}
            <div className="lg:col-span-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/70">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5 dark:border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <FileText className="h-4 w-4 text-blue-600 dark:text-teal-400" />
                    <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                      Executive Qualifications Snapshot
                    </h3>
                  </div>
                  {resumeAsset && isEditMode && (
                    <button
                      type="button"
                      onClick={() => void onRemoveResume()}
                      aria-label="Remove uploaded resume PDF"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <dl className="mt-1 divide-y divide-slate-100 dark:divide-slate-800/80">
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium text-slate-500 shrink-0 dark:text-slate-400">
                      Degree
                    </dt>
                    <dd className="text-xs font-semibold text-slate-900 sm:text-right dark:text-slate-100">
                      {profile.education.degree} · CGPA {profile.education.cgpa} (2023–2026)
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium text-slate-500 shrink-0 dark:text-slate-400">
                      SQL &amp; BI Projects
                    </dt>
                    <dd className="font-mono text-xs font-semibold tabular-nums text-slate-900 sm:text-right dark:text-slate-100">
                      {projects.length} Case Studies · 6 &amp; 16-Table Schemas
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium text-slate-500 shrink-0 dark:text-slate-400">
                      Certifications
                    </dt>
                    <dd className="font-mono text-xs font-semibold tabular-nums text-slate-900 sm:text-right dark:text-slate-100">
                      {certifications.length} Industry Credentials
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="text-xs font-medium text-slate-500 shrink-0 dark:text-slate-400">
                      Competition Award
                    </dt>
                    <dd className="text-xs font-semibold text-slate-900 sm:text-right dark:text-slate-100">
                      {achievements[0]?.award ?? 'BITSYNC 3.0 3rd Prize'}
                    </dd>
                  </div>
                  {resumeAsset && (
                    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                      <dt className="text-xs font-medium text-slate-500 shrink-0 dark:text-slate-400">
                        Attached PDF
                      </dt>
                      <dd className="truncate font-mono text-xs font-semibold text-teal-700 sm:text-right dark:text-teal-400">
                        {resumeAsset.name}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Resume Preview / Structured CV Modal */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B1324]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <div>
                <h3
                  id="resume-modal-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-white"
                >
                  {resumeAsset ? resumeAsset.name : `${profile.fullName} — Structured Resume`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {profile.fullName} · Data Analyst · MIS Analyst · Power BI &amp; SQL Developer
                </p>
              </div>
              <div className="flex items-center gap-2">
                {resumeAsset ? (
                  <button
                    type="button"
                    onClick={onDownloadResume}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    <span>Print / Save PDF</span>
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

            <div className="flex-1 overflow-y-auto bg-slate-100 p-4 sm:p-6 dark:bg-slate-950">
              {resumeAsset ? (
                <iframe
                  title="Antony Albert Selvam Resume PDF"
                  src={resumeAsset.dataUrl}
                  className="h-full w-full rounded-lg border border-slate-200 bg-white dark:border-slate-800"
                />
              ) : (
                <div className="mx-auto max-w-3xl space-y-6 rounded-xl border border-slate-200 bg-white p-6 sm:p-10 text-slate-900 shadow-sm dark:border-slate-800 dark:bg-[#0B1324] dark:text-slate-100">
                  <header className="border-b border-slate-200 pb-4 dark:border-slate-800">
                    <h4 className="font-display text-2xl font-bold tracking-tight">
                      {profile.fullName}
                    </h4>
                    <p className="mt-1 text-xs font-semibold text-blue-700 dark:text-teal-400">
                      {profile.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {profile.location} · {profile.email}
                    </p>
                  </header>

                  <section>
                    <h5 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Professional Summary
                    </h5>
                    <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {profile.aboutText}
                    </p>
                  </section>

                  <section>
                    <h5 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Education
                    </h5>
                    <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2 text-sm">
                      <div>
                        <p className="font-semibold">{profile.education.degree}</p>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {profile.education.college} · {profile.education.university}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                        {profile.education.period} · CGPA {profile.education.cgpa}
                      </span>
                    </div>
                  </section>

                  <section>
                    <h5 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Technical Skills
                    </h5>
                    <div className="mt-2 space-y-1.5 text-xs leading-relaxed">
                      {skillCategories.map((cat) => (
                        <p key={cat.id}>
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {cat.title}:{' '}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">
                            {cat.items.join(', ')}
                          </span>
                        </p>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h5 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Key Analytics Projects
                    </h5>
                    <div className="mt-2 space-y-3">
                      {projects.map((project) => (
                        <div key={project.id}>
                          <p className="text-sm font-semibold">
                            {project.title}{' '}
                            <span className="font-mono text-xs font-normal text-slate-500 dark:text-slate-400">
                              ({project.technologies.join(', ')})
                            </span>
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            {project.summary}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h5 className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Certifications ({certifications.length})
                    </h5>
                    <ul className="mt-2 grid grid-cols-1 gap-1 text-xs text-slate-700 sm:grid-cols-2 dark:text-slate-300">
                      {certifications.map((cert) => (
                        <li key={cert.id}>
                          {cert.title} — <span className="text-slate-500">{cert.issuer}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
