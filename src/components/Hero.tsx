import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Database,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  SlidersHorizontal,
  Trash2,
  User,
} from 'lucide-react';
import {
  HERO_HIGHLIGHTS,
  ROLE_PROFILES,
  type ProfileInfo,
  type RoleFocusProfile,
} from '../data/portfolioData';
import { validateUploadFile } from '../utils/portfolioLogic';

interface HeroProps {
  profile: ProfileInfo;
  activeRoleId: string;
  activeRoleProfile: RoleFocusProfile;
  profilePhotoUrl: string | null;
  hasResumePdf: boolean;
  onSelectRole: (roleId: string) => void;
  onOpenStudio: () => void;
  onUploadPhoto: (file: File) => Promise<void>;
  onRemovePhoto: () => Promise<void>;
  onDownloadResume: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Hero({
  profile,
  activeRoleId,
  activeRoleProfile,
  profilePhotoUrl,
  hasResumePdf,
  onSelectRole,
  onOpenStudio,
  onUploadPhoto,
  onRemovePhoto,
  onDownloadResume,
  onNavigate,
}: HeroProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const nameWords = profile.fullName.trim().split(/\s+/).filter(Boolean);
  const tickerText = `${profile.fullName.toUpperCase()} · DATA ANALYST · MIS ANALYST · POWER BI DEVELOPER · SQL DEVELOPER · BUSINESS ANALYST`;

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validation = validateUploadFile(file, 'image');
    if (!validation.valid) {
      setUploadError(validation.error ?? 'Invalid image file.');
      return;
    }

    setUploadError(null);
    setIsUploading(true);
    try {
      await onUploadPhoto(file);
    } catch {
      setUploadError('Unable to save image locally. Please try another file.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-slate-200/80 bg-white bg-analytics-grid dark:border-slate-800/80 dark:bg-[#070D19]"
    >
      {/* Subtle geometric analytical accent layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-gradient-to-b from-blue-50/70 via-transparent to-transparent dark:from-blue-950/25"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-14">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Typography, Value Proposition, Recruiter Role Lens & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <p className="text-sm font-semibold text-blue-700 dark:text-teal-400">
                {profile.title}
              </p>

              <h1
                aria-label={profile.fullName}
                className="mt-2.5 font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]"
              >
                <span className="inline-flex flex-wrap gap-x-3">
                  {nameWords.map((word, idx) => (
                    <motion.span
                      key={`${word}-${idx}`}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.5,
                        delay: idx * 0.09,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="animate-name-flow inline-block bg-gradient-to-r from-slate-900 via-blue-700 to-teal-600 bg-clip-text text-transparent dark:from-white dark:via-sky-300 dark:to-teal-300"
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>
              </h1>

              {/* Smooth continuous moving name marquee */}
              <div
                aria-hidden="true"
                className="ticker-container mt-2.5 max-w-xl overflow-hidden rounded-md border border-slate-200/80 bg-slate-50/90 py-1.5 dark:border-slate-800 dark:bg-slate-900/70"
              >
                <div className="animate-name-ticker font-mono text-[11px] font-medium tracking-wider text-slate-600 dark:text-teal-300/90">
                  <span className="shrink-0 pr-8">{tickerText}</span>
                  <span className="shrink-0 pr-8">{tickerText}</span>
                </div>
              </div>

              <p className="mt-3 text-base font-medium text-slate-700 dark:text-slate-300">
                {profile.tagline}
              </p>

              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
                {profile.intro}
              </p>

              {/* Dynamic Recruiter Role Lens */}
              <div className="mt-5 border-t border-slate-200/80 pt-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Recruiter Role Focus — select a role to tailor skills &amp; projects
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Filter portfolio view by target role"
                  className="mt-2 flex flex-wrap gap-1.5"
                >
                  {ROLE_PROFILES.map((role) => {
                    const selected = activeRoleId === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelectRole(role.id)}
                        className={`min-h-[34px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          selected
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-600 dark:bg-blue-600'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {role.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0B1324]/80">
                  <p className="font-display text-xs font-bold text-slate-900 dark:text-white">
                    {activeRoleProfile.headline}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeRoleProfile.summary}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    Focus Stack: {activeRoleProfile.coreTools.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3.5">
              {/* Primary & Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500 dark:focus-visible:ring-offset-[#070D19]"
                >
                  <span>View My Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (hasResumePdf) {
                      onDownloadResume();
                    } else {
                      onNavigate('resume');
                    }
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
                >
                  <Download className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                  <span>Download Resume</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Mail className="h-4 w-4" />
                  <span>Contact Me</span>
                </button>
              </div>

              {/* Clean unboxed profile links + Customize control */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5 text-sm text-slate-600 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
                  <a
                    href={profile.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1 py-0.5 dark:text-slate-300 dark:hover:text-teal-400"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub · Anto-143</span>
                  </a>
                  <a
                    href={profile.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-md px-1 py-0.5 dark:text-slate-300 dark:hover:text-teal-400"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                  <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-xs sm:text-sm">{profile.location}</span>
                </div>

                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500/50 dark:hover:text-teal-400"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Customize Portfolio</span>
                </button>
              </div>
            </div>
          </motion.div>

          {/* Right column: Executive Analyst Profile Card + Overlapping Small Circular Portrait */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center lg:col-span-5"
          >
            <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md dark:border-slate-800 dark:bg-[#0B1324]">
              {/* Executive Slate Header Banner */}
              <div className="relative h-24 bg-gradient-to-br from-slate-900 via-[#102244] to-[#0B3C49] px-5 pt-4 text-white">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-mono tracking-wider text-teal-300">
                    <Database className="h-3.5 w-3.5" />
                    <span>ANALYST DOSSIER</span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-300">
                    Class of 2026
                  </span>
                </div>
              </div>

              {/* Overlapping Small Circular Portrait + Identity Header */}
              <div className="px-5 pb-5">
                <div className="relative z-10 -mt-12 flex items-end justify-between gap-4">
                  {profilePhotoUrl ? (
                    <div
                      data-testid="hero-profile-circle"
                      className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-[3px] border-white bg-white shadow-md ring-1 ring-slate-200 dark:border-[#0B1324] dark:bg-slate-900 dark:ring-teal-400/40"
                    >
                      <img
                        src={profilePhotoUrl}
                        alt={`${profile.fullName} portrait`}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div
                      data-testid="hero-profile-circle"
                      className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-white bg-slate-50 text-slate-700 shadow-md ring-1 ring-slate-200 dark:border-[#0B1324] dark:bg-slate-900 dark:text-slate-200 dark:ring-teal-400/30"
                    >
                      <User className="h-8 w-8 text-blue-600 dark:text-teal-400" />
                      <span className="mt-0.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                        Add Photo
                      </span>
                    </div>
                  )}

                  <div className="pb-1 text-right">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 dark:text-teal-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Open to Opportunities</span>
                    </span>
                    <p className="mt-0.5 flex items-center justify-end gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3 w-3" />
                      <span>{profile.location.split(',')[0] || 'Chennai'}, India</span>
                    </p>
                  </div>
                </div>

                {/* Candidate Name & Education Line */}
                <div className="mt-3.5">
                  <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {profile.fullName}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-blue-700 dark:text-teal-400">
                    {profile.education.degree} · CGPA {profile.education.cgpa}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {profile.education.college} · {profile.education.university}
                  </p>
                </div>

                {/* Structured 2x2 Analytical Snapshot Grid */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Primary Focus
                    </p>
                    <p className="mt-0.5 font-display text-xs font-bold text-slate-900 dark:text-slate-100">
                      SQL, Power BI &amp; MIS
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      SQL Complexity
                    </p>
                    <p className="mt-0.5 font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      35+ Queries · 16 Tables
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      BI &amp; Reporting
                    </p>
                    <p className="mt-0.5 font-display text-xs font-bold text-slate-900 dark:text-slate-100">
                      DAX, Star Schema &amp; Excel
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200/90 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Credentials
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 font-mono text-xs font-bold tabular-nums text-slate-900 dark:text-slate-100">
                      <Award className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                      <span>7+ Certifications</span>
                    </p>
                  </div>
                </div>

                {uploadError && (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {uploadError}
                  </p>
                )}

                {/* Upload / Remove controls */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3.5 dark:border-slate-800">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoChange}
                    className="sr-only"
                    aria-label="Upload profile photo"
                  />

                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                  >
                    <Camera className="h-3.5 w-3.5 text-blue-600 dark:text-teal-400" />
                    <span>{profilePhotoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  </button>

                  {profilePhotoUrl ? (
                    <button
                      type="button"
                      onClick={() => void onRemovePhoto()}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-400 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      PNG, JPG, WebP · Max 8 MB
                    </span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-width 4-column focus strip below split */}
        <div className="mt-12 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-8 sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800/80">
          {HERO_HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200/90 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B1324]/80"
            >
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="mt-1 font-display text-base font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

