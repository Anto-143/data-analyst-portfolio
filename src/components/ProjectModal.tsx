import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Database,
  ExternalLink,
  ImagePlus,
  Layers,
  Link2,
  PlayCircle,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import type { StoredAsset } from '../utils/assetStorage';
import { sanitizeExternalUrl, validateUploadFile } from '../utils/portfolioLogic';

export type ModalTab = 'overview' | 'schema' | 'sql' | 'gallery';

interface ProjectModalProps {
  project: ProjectItem | null;
  initialTab?: ModalTab;
  uploadedImages: StoredAsset[];
  uploadedVideo: StoredAsset | null;
  onUploadProjectImage: (projectId: string, file: File) => Promise<void>;
  onDeleteProjectImage: (assetKey: string) => Promise<void>;
  onUploadProjectVideo: (
    projectId: string,
    file: File,
    onProgress?: (percent: number) => void
  ) => Promise<void>;
  onDeleteProjectVideo: (assetKey: string) => Promise<void>;
  onSaveProjectVideoUrl: (projectId: string, videoUrl: string) => void;
  onClose: () => void;
}

export function ProjectModal({
  project,
  initialTab = 'overview',
  uploadedImages,
  uploadedVideo,
  onUploadProjectImage,
  onDeleteProjectImage,
  onUploadProjectVideo,
  onDeleteProjectVideo,
  onSaveProjectVideoUrl,
  onClose,
}: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);
  const [copiedQueryId, setCopiedQueryId] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [videoUploading, setVideoUploading] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [videoLinkInput, setVideoLinkInput] = useState('');
  const [videoLinkSaved, setVideoLinkSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setActiveTab(initialTab);
    setUploadError(null);
    setVideoError(null);
    setCopiedQueryId(null);
    setVideoLinkInput(project?.videoUrl ?? '');
    setVideoLinkSaved(false);
  }, [project?.id, initialTab, project?.videoUrl]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const handleCopySql = async (queryId: string, sql: string) => {
    try {
      await navigator.clipboard.writeText(sql);
      setCopiedQueryId(queryId);
      window.setTimeout(() => setCopiedQueryId(null), 2000);
    } catch {
      setCopiedQueryId(null);
    }
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const check = validateUploadFile(file, 'image');
    if (!check.valid) {
      setUploadError(check.error ?? 'Invalid image file.');
      return;
    }

    setUploadError(null);
    try {
      await onUploadProjectImage(project.id, file);
    } catch {
      setUploadError('Unable to store screenshot locally.');
    }
  };

  const handleVideoFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const check = validateUploadFile(file, 'video');
    if (!check.valid) {
      setVideoError(check.error ?? 'Invalid video file.');
      return;
    }

    setVideoError(null);
    setVideoProgress(0);
    setVideoUploading(true);
    try {
      await onUploadProjectVideo(project.id, file, (pct) => setVideoProgress(pct));
    } catch (err) {
      setVideoError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to save walkthrough video. Please try again.'
      );
    } finally {
      setVideoUploading(false);
      setVideoProgress(0);
    }
  };

  const handleSaveVideoLink = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = videoLinkInput.trim();
    if (!trimmed) {
      setVideoError(null);
      onSaveProjectVideoUrl(project.id, '');
      setVideoLinkSaved(true);
      return;
    }

    const clean = sanitizeExternalUrl(trimmed);
    if (!clean) {
      setVideoError('Enter a valid LinkedIn or video URL starting with https:// or http://.');
      return;
    }

    setVideoError(null);
    onSaveProjectVideoUrl(project.id, clean);
    setVideoLinkInput(clean);
    setVideoLinkSaved(true);
  };

  const safeVideoUrl = project.videoUrl ? sanitizeExternalUrl(project.videoUrl) : null;
  const mediaCount = uploadedImages.length + (uploadedVideo ? 1 : 0);

  const tabs: { id: ModalTab; label: string }[] = [
    { id: 'overview', label: 'Overview & Insights' },
    { id: 'schema', label: 'Database Architecture' },
    { id: 'sql', label: 'SQL Examples' },
    { id: 'gallery', label: `Visuals & Video (${mediaCount})` },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B1324]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-blue-700 dark:text-teal-400">
              {project.category} · {project.technologies.join(' · ')}
            </p>
            <h3
              id="project-modal-title"
              className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${project.title} details`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div
          role="tablist"
          aria-label="Project case study sections"
          className="flex items-center gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-6 py-2 dark:border-slate-800 dark:bg-slate-900/60"
        >
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  selected
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Project Overview
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {project.overview}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50">
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Key Business Questions
                  </h4>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {project.businessQuestions.map((q) => (
                      <li key={q} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600 dark:bg-teal-400"
                        />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50">
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Analysis Methodology
                  </h4>
                  <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {project.analysisMethodology.map((step) => (
                      <li key={step} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600 dark:bg-teal-400"
                        />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/30">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Key Learnings &amp; Takeaways
                </h4>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {project.keyLearnings.map((learning) => (
                    <li key={learning} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"
                      />
                      <span>{learning}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === 'schema' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    {project.schemaTitle}
                  </h4>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {project.schemaSummary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-500 dark:text-slate-400">
                  <Layers className="h-4 w-4 text-blue-600 dark:text-teal-400" />
                  <span>Schema Blueprint</span>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.schemaTables.map((table) => (
                  <div
                    key={table.name}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="flex items-center gap-2">
                      <Database className="h-4 w-4 text-blue-600 dark:text-teal-400" />
                      <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {table.name}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                      {table.role}
                    </p>
                    <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      {table.keys}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Note: This blueprint summarizes the relational entities modeled in MySQL. To attach an exported MySQL Workbench ER diagram image, switch to the Visual Gallery tab.
              </p>
            </div>
          )}

          {activeTab === 'sql' && (
            <div className="space-y-5">
              {project.sqlExamples.map((example) => {
                const isCopied = copiedQueryId === example.id;
                return (
                  <div
                    key={example.id}
                    className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:flex-nowrap dark:border-slate-800 dark:bg-slate-900/80">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {example.title}
                        </h4>
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                          {example.purpose} · {example.concepts.join(', ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopySql(example.id, example.query)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy SQL</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto bg-[#070D19] p-4 font-mono text-xs leading-relaxed text-slate-100">
                      <code>{example.query}</code>
                    </pre>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="space-y-6">
              {/* Project Walkthrough Video & LinkedIn Video Post */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-5 dark:border-slate-800 dark:bg-slate-900/60">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-xl">
                    <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-teal-400">
                      <Video className="h-4 w-4" />
                      <span>Project Walkthrough Video / LinkedIn Demo</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Upload your self-recorded project explanation video (MP4, WebM, MOV · Max 500 MB) or attach your LinkedIn walkthrough post link so recruiters can watch your dashboard demo directly.
                    </p>
                  </div>

                  <div>
                    <input
                      ref={videoInputRef}
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/ogg"
                      onChange={handleVideoFileChange}
                      className="sr-only"
                      aria-label={`Upload walkthrough video for ${project.title}`}
                    />
                    <button
                      type="button"
                      disabled={videoUploading}
                      onClick={() => videoInputRef.current?.click()}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {videoUploading
                          ? videoProgress > 0
                            ? `Uploading ${videoProgress}%...`
                            : 'Uploading Video...'
                          : uploadedVideo
                            ? 'Replace Video'
                            : 'Upload Walkthrough Video'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Inline LinkedIn / Video URL form */}
                <form
                  onSubmit={handleSaveVideoLink}
                  className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200/80 pt-4 dark:border-slate-800"
                >
                  <label htmlFor="modal-video-url" className="sr-only">
                    LinkedIn or Video Walkthrough URL
                  </label>
                  <div className="relative min-w-[220px] flex-1">
                    <Link2 className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      id="modal-video-url"
                      type="url"
                      value={videoLinkInput}
                      onChange={(e) => {
                        setVideoLinkInput(e.target.value);
                        setVideoLinkSaved(false);
                      }}
                      placeholder="Paste LinkedIn post URL (e.g. https://www.linkedin.com/posts/...)"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-8 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                  >
                    {videoLinkSaved ? 'Saved' : 'Save Video Link'}
                  </button>
                  {safeVideoUrl && (
                    <a
                      href={safeVideoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      <span>Open LinkedIn Video</span>
                    </a>
                  )}
                </form>

                {videoError && (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {videoError}
                  </p>
                )}

                {uploadedVideo && (
                  <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-700">
                    <video
                      src={uploadedVideo.dataUrl}
                      controls
                      playsInline
                      preload="metadata"
                      className="max-h-[360px] w-full"
                    />
                    <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2.5 dark:bg-slate-900">
                      <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                        {uploadedVideo.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => void onDeleteProjectVideo(uploadedVideo.key)}
                        className="inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove Video</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Dashboard Screenshots & Schema Visuals */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                <div>
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    {project.galleryTitle}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {project.galleryNote}
                  </p>
                </div>
                <div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                    aria-label={`Upload screenshot for ${project.title}`}
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0"
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span>Upload Screenshot</span>
                  </button>
                </div>
              </div>

              {uploadError && (
                <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {uploadError}
                </p>
              )}

              {uploadedImages.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {uploadedImages.map((asset) => (
                    <div
                      key={asset.key}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="aspect-[16/10] w-full bg-slate-100 dark:bg-slate-950">
                        <img
                          src={asset.dataUrl}
                          alt={`${project.title} screenshot ${asset.name}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="flex items-center justify-between gap-2 border-t border-slate-200 px-3 py-2.5 dark:border-slate-800">
                        <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                          {asset.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => void onDeleteProjectImage(asset.key)}
                          aria-label={`Remove ${asset.name}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900/30">
                  <Code2 className="h-8 w-8 text-slate-400 dark:text-slate-500" />
                  <p className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                    No Screenshots Uploaded Yet
                  </p>
                  <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Only real screenshots uploaded by you appear here. Use the Upload Screenshot button above to attach Power BI dashboards or MySQL schema exports.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/60">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tools: {project.technologies.join(', ')}
          </span>
          <div className="flex items-center gap-3">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <span>View GitHub Profile</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[38px] items-center rounded-lg bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-slate-700 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
