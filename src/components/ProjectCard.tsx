import { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Database,
  ExternalLink,
  Link2,
  Pencil,
  PlayCircle,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import type { StoredAsset } from '../utils/assetStorage';
import { sanitizeExternalUrl, validateUploadFile } from '../utils/portfolioLogic';
import { LiveScrollVideoPlayer } from './LiveScrollVideoPlayer';
import { ProjectArchitecturePreview } from './ProjectArchitecturePreview';

interface ProjectCardProps {
  project: ProjectItem;
  isRoleMatch: boolean;
  isRoleFilterActive: boolean;
  activeRoleLabel: string;
  isEditMode: boolean;
  uploadedVisuals: StoredAsset[];
  uploadedVideo: StoredAsset | null;
  onSelect: (project: ProjectItem, initialTab?: 'overview' | 'schema' | 'sql' | 'gallery') => void;
  onEdit: (project: ProjectItem) => void;
  onDelete: (projectId: string) => void;
  onUploadProjectVideo: (
    projectId: string,
    file: File,
    onProgress?: (percent: number) => void
  ) => Promise<void>;
  onDeleteProjectVideo: (assetKey: string) => Promise<void>;
  onSaveVideoUrl: (projectId: string, videoUrl: string) => void;
}

export function ProjectCard({
  project,
  isRoleMatch,
  isRoleFilterActive,
  activeRoleLabel,
  isEditMode,
  uploadedVisuals,
  uploadedVideo,
  onSelect,
  onEdit,
  onDelete,
  onUploadProjectVideo,
  onDeleteProjectVideo,
  onSaveVideoUrl,
}: ProjectCardProps) {
  const coverVisual = uploadedVisuals[0] ?? null;
  const safeVideoUrl = project.videoUrl ? sanitizeExternalUrl(project.videoUrl) : null;
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [viewMode, setViewMode] = useState<'video' | 'schema'>('video');
  const [editingVideoLink, setEditingVideoLink] = useState(false);
  const [videoDraft, setVideoDraft] = useState(project.videoUrl ?? '');
  const [videoError, setVideoError] = useState<string | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);

  const visibleContributions = project.keyContributions.slice(0, 4);

  const handleVideoFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const check = validateUploadFile(file, 'video');
    if (!check.valid) {
      setVideoError(check.error ?? 'Invalid video file.');
      return;
    }

    setVideoError(null);
    setUploadProgress(0);
    setIsUploadingVideo(true);
    try {
      await onUploadProjectVideo(project.id, file, (pct) => setUploadProgress(pct));
      setViewMode('video');
    } catch (err) {
      setVideoError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to upload walkthrough video. Please try again.'
      );
    } finally {
      setIsUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  const handleSaveInlineVideoLink = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = videoDraft.trim();
    if (!trimmed) {
      setVideoError(null);
      onSaveVideoUrl(project.id, '');
      setEditingVideoLink(false);
      return;
    }

    const sanitized = sanitizeExternalUrl(trimmed);
    if (!sanitized) {
      setVideoError('Enter a valid LinkedIn or video URL starting with https:// or http://.');
      return;
    }

    setVideoError(null);
    onSaveVideoUrl(project.id, sanitized);
    setVideoDraft(sanitized);
    setEditingVideoLink(false);
  };

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-sm transition-all duration-200 sm:p-8 dark:bg-[#0B1324] ${
        isRoleFilterActive && isRoleMatch
          ? 'border-blue-400 hover:shadow-md dark:border-teal-500/60'
          : isRoleFilterActive && !isRoleMatch
            ? 'border-slate-200 opacity-70 hover:opacity-100 dark:border-slate-800'
            : 'border-slate-200 hover:border-blue-300 hover:shadow-md dark:border-slate-800 dark:hover:border-teal-500/50'
      }`}
    >
      <div>
        {/* Quiet unboxed category & technology line */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
          <span className="text-xs font-semibold text-blue-700 dark:text-teal-400">
            {project.category}
          </span>
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
            {project.technologies.join(' · ')}
          </span>
        </div>

        {/* Title & Optional Edit Controls */}
        <div className="mt-5 flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {project.title}
          </h3>
          {isEditMode && (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(project)}
                aria-label={`Edit ${project.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onDelete(project.id)}
                aria-label={`Delete ${project.title}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {isRoleFilterActive && isRoleMatch && (
          <p className="mt-1.5 text-xs font-semibold text-blue-700 dark:text-teal-400">
            Aligned with {activeRoleLabel}
          </p>
        )}

        <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-300">
          {project.summary}
        </p>

        {/* Hidden file input for instant walkthrough video upload */}
        <input
          ref={videoInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/ogg"
          onChange={handleVideoFileSelect}
          className="sr-only"
          data-testid={`project-video-input-${project.id}`}
          aria-label={`Upload walkthrough video file for ${project.title}`}
        />

        {/* Visual Showcase: Live Scroll-Autoplay Video (if uploaded) -> Screenshot -> Relational Schema Blueprint */}
        {uploadedVideo && viewMode === 'video' ? (
          <LiveScrollVideoPlayer
            projectTitle={project.title}
            video={uploadedVideo}
            isUploading={isUploadingVideo}
            uploadProgress={uploadProgress}
            onShowSchema={() => setViewMode('schema')}
            onReplaceClick={() => videoInputRef.current?.click()}
            onDeleteVideo={() => void onDeleteProjectVideo(uploadedVideo.key)}
            onExpandModal={() => onSelect(project, 'gallery')}
          />
        ) : coverVisual ? (
          <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => onSelect(project, 'gallery')}
              aria-label={`View ${project.title} uploaded screenshots`}
              className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <img
                src={coverVisual.dataUrl}
                alt={`${project.title} visual preview`}
                referrerPolicy="no-referrer"
                className="aspect-[16/9] w-full object-cover transition-transform duration-200 hover:scale-[1.02]"
              />
            </button>
          </div>
        ) : (
          <div>
            {uploadedVideo && viewMode === 'schema' && (
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setViewMode('video')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Back to Live Demo Video</span>
                </button>
              </div>
            )}
            <ProjectArchitecturePreview
              project={project}
              onInspectSchema={() => onSelect(project, 'schema')}
              onInspectSql={() => onSelect(project, 'sql')}
            />
          </div>
        )}

        {/* Scannable Key Engineering & Analytical Highlights */}
        <div className="mt-6">
          <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Analytical Scope
          </h4>
          <ul className="mt-3 space-y-2">
            {visibleContributions.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600 dark:bg-teal-400"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Footer Actions & Direct Video Attachment Bar */}
      <div className="mt-7 space-y-3.5 border-t border-slate-100 pt-5 dark:border-slate-800">
        {editingVideoLink && (
          <form
            onSubmit={handleSaveInlineVideoLink}
            className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <label
              htmlFor={`proj-video-url-${project.id}`}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              LinkedIn Video Post Link for {project.title}
            </label>
            <input
              id={`proj-video-url-${project.id}`}
              type="url"
              value={videoDraft}
              onChange={(e) => {
                setVideoDraft(e.target.value);
                setVideoError(null);
              }}
              placeholder="Paste LinkedIn post URL (https://www.linkedin.com/posts/...)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                className="min-h-[34px] rounded-md bg-slate-900 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                Save Video Link
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingVideoLink(false);
                  setVideoDraft(project.videoUrl ?? '');
                  setVideoError(null);
                }}
                className="min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {videoError && (
          <p role="alert" className="text-xs font-medium text-rose-600 dark:text-rose-400">
            {videoError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Database className="h-3.5 w-3.5 text-blue-600 dark:text-teal-400" />
              <span>{project.schemaTables.length} table groups</span>
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => onSelect(project, 'sql')}
              className="font-mono transition-colors hover:text-blue-700 dark:hover:text-teal-400"
            >
              {project.sqlExamples.length} SQL queries
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Direct Video Upload Option Right Below Project */}
            {!uploadedVideo && (
              <button
                type="button"
                disabled={isUploadingVideo}
                onClick={() => videoInputRef.current?.click()}
                aria-label={`Add video for ${project.title}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-400 hover:bg-teal-50/60 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500/60 dark:hover:text-teal-300"
              >
                <Upload className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                <span>
                  {isUploadingVideo
                    ? uploadProgress > 0
                      ? `Uploading ${uploadProgress}%`
                      : 'Uploading...'
                    : 'Add Video'}
                </span>
              </button>
            )}

            {safeVideoUrl ? (
              <div className="inline-flex items-center gap-1">
                <a
                  href={safeVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-3 py-2 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-teal-700/60 dark:bg-teal-950/40 dark:text-teal-300 dark:hover:bg-teal-900/50"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  <span>LinkedIn Video</span>
                </a>
                {isEditMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setVideoDraft(project.videoUrl ?? '');
                      setVideoError(null);
                      setEditingVideoLink((prev) => !prev);
                    }}
                    aria-label={`Edit video link for ${project.title}`}
                    className="inline-flex min-h-[40px] items-center rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setVideoDraft(project.videoUrl ?? '');
                  setVideoError(null);
                  setEditingVideoLink((prev) => !prev);
                }}
                aria-label={`Paste LinkedIn video link for ${project.title}`}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-500/50 dark:hover:text-teal-300"
              >
                <Link2 className="h-3.5 w-3.5" />
                <span>Video Link</span>
              </button>
            )}

            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View ${project.title} on GitHub`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <span>GitHub</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={() => onSelect(project, 'overview')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
            >
              <span>Case Study</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
