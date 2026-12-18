import { useEffect, useRef, useState } from 'react';
import { Layers, Maximize2, Trash2, Upload, Video, Volume2, VolumeX } from 'lucide-react';
import type { StoredAsset } from '../utils/assetStorage';

interface LiveScrollVideoPlayerProps {
  projectTitle: string;
  video: StoredAsset;
  isUploading: boolean;
  uploadProgress?: number;
  onShowSchema: () => void;
  onReplaceClick: () => void;
  onDeleteVideo: () => void;
  onExpandModal: () => void;
}

export function LiveScrollVideoPlayer({
  projectTitle,
  video,
  isUploading,
  uploadProgress = 0,
  onShowSchema,
  onReplaceClick,
  onDeleteVideo,
  onExpandModal,
}: LiveScrollVideoPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  // Automatically play when scrolled into viewport and pause when scrolled away
  useEffect(() => {
    const container = containerRef.current;
    const videoEl = videoRef.current;
    if (!container || !videoEl) return;

    if (typeof IntersectionObserver === 'undefined') {
      videoEl.play().catch(() => {});
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsVisible(entry.isIntersecting);

        if (entry.isIntersecting) {
          videoEl.muted = isMuted;
          const playPromise = videoEl.play();
          if (playPromise !== undefined) {
            playPromise.catch(() => {
              // Autoplay fallback: stay muted if browser blocked unmuted playback
              videoEl.muted = true;
              setIsMuted(true);
              videoEl.play().catch(() => {});
            });
          }
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(container);
    return () => {
      observer.disconnect();
    };
  }, [video.dataUrl, isMuted]);

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
    }
  };

  return (
    <div
      ref={containerRef}
      className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100 dark:border-slate-700/80"
    >
      {/* Top Bar: Switch between Live Walkthrough Video & Schema Architecture */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 bg-slate-900/95 px-3.5 py-2 text-[11px]">
        <div className="flex min-w-0 flex-1 items-center gap-1.5 font-mono text-teal-300">
          <Video className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate font-medium">
            {projectTitle} Walkthrough {isVisible ? '· Playing' : ''}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onShowSchema}
            className="inline-flex items-center gap-1 rounded px-2 py-1 font-mono text-[11px] text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <Layers className="h-3 w-3" />
            <span>Schema</span>
          </button>
          <button
            type="button"
            onClick={onExpandModal}
            aria-label={`Expand ${projectTitle} walkthrough`}
            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Live Video Surface */}
      <div className="relative bg-black">
        <video
          ref={videoRef}
          data-testid="live-scroll-video"
          src={video.dataUrl}
          muted={isMuted}
          loop
          playsInline
          controls
          preload="metadata"
          aria-label={`${projectTitle} dashboard walkthrough video`}
          className="aspect-[16/9] w-full bg-black object-contain"
        />

        {/* Quick Unmute / Mute Floating Control */}
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? 'Unmute video audio' : 'Mute video audio'}
          className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-slate-950/75 text-white backdrop-blur-sm transition-colors hover:bg-slate-900"
        >
          {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-teal-300" />}
        </button>
      </div>

      {/* Compact Video Footer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-slate-900/90 px-3.5 py-2 text-[11px] text-slate-300">
        <span className="min-w-0 truncate font-mono text-slate-400">{video.name}</span>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            disabled={isUploading}
            onClick={onReplaceClick}
            className="inline-flex items-center gap-1 rounded px-2 py-1 font-medium text-slate-200 hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <Upload className="h-3 w-3 text-teal-400" />
            <span>
              {isUploading
                ? uploadProgress > 0
                  ? `Uploading ${uploadProgress}%`
                  : 'Uploading...'
                : 'Replace Video'}
            </span>
          </button>
          <button
            type="button"
            onClick={onDeleteVideo}
            aria-label={`Remove video for ${projectTitle}`}
            className="inline-flex items-center gap-1 rounded px-2 py-1 font-medium text-rose-300 hover:bg-rose-950/60"
          >
            <Trash2 className="h-3 w-3" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  );
}
