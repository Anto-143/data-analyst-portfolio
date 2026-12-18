import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Database,
  Download,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Pencil,
  SlidersHorizontal,
  Trash2,
} from 'lucide-react';
import {
  HERO_HIGHLIGHTS,
  ROLE_PROFILES,
  type ProfileInfo,
  type RoleFocusProfile,
} from '../data/portfolioData';
import { getInitials, validateUploadFile } from '../utils/portfolioLogic';

interface HeroProps {
  profile: ProfileInfo;
  activeRoleId: string;
  activeRoleProfile: RoleFocusProfile;
  profilePhotoUrl: string | null;
  hasResumePdf: boolean;
  certificationsCount: number;
  projectsCount: number;
  isEditMode: boolean;
  onToggleEditMode: () => void;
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
  certificationsCount,
  projectsCount,
  isEditMode,
  onToggleEditMode,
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
  const initials = getInitials(profile.fullName);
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
      {/* Subtle architectural top illumination */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-slate-100/80 via-transparent to-transparent dark:from-blue-950/20"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Authoritative Data Analyst Typography, Kinetic Name & Role Lens */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col justify-between lg:col-span-7"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-teal-400">
                Data &amp; Business Intelligence Portfolio
              </p>

              <h1
                aria-label={profile.fullName}
                className="mt-3 font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]"
              >
                <span className="inline-flex flex-wrap gap-x-3">
                  {nameWords.map((word, idx) => (
                    <motion.span
                      key={`${word}-${idx}`}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.48,
                        delay: idx * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="animate-name-flow inline-block bg-gradient-to-r from-slate-950 via-blue-800 to-slate-900 bg-clip-text text-transparent dark:from-white dark:via-sky-300 dark:to-teal-300"
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>
              </h1>

              {/* Subtle unboxed kinetic specialty ribbon */}
              <div
                aria-hidden="true"
                className="ticker-container mt-3 max-w-xl overflow-hidden border-b border-slate-200/80 pb-2.5 dark:border-slate-800"
              >
                <div className="animate-name-ticker font-mono text-[11px] font-medium tracking-[0.14em] text-slate-500 dark:text-slate-400">
                  <span className="shrink-0 pr-10">{tickerText}</span>
                  <span className="shrink-0 pr-10">{tickerText}</span>
                </div>
              </div>

              <p className="mt-4 text-base font-semibold text-slate-800 sm:text-lg dark:text-slate-100">
                {profile.tagline}
              </p>

              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-[15px] dark:text-slate-300">
                {profile.intro}
              </p>

              {/* Dynamic Recruiter Role Lens */}
              <div className="mt-6 pt-1">
                <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Recruiter View — filter skills &amp; case studies by target role
                </span>

                <div
                  role="group"
                  aria-label="Filter portfolio view by target role"
                  className="mt-2.5 flex flex-wrap gap-1.5"
                >
                  {ROLE_PROFILES.map((role) => {
                    const selected = activeRoleId === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => onSelectRole(role.id)}
                        className={`min-h-[34px] rounded-md border px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                          selected
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-blue-600 dark:bg-blue-600'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:bg-slate-800'
                        }`}
                      >
                        {role.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 border-t border-slate-200/80 pt-3 dark:border-slate-800">
                  <p className="font-display text-xs font-bold text-slate-900 dark:text-white">
                    {activeRoleProfile.headline}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {activeRoleProfile.summary}
                  </p>
                  <p className="mt-1.5 font-mono text-[11px] text-slate-500 dark:text-teal-400/90">
                    Stack: {activeRoleProfile.coreTools.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {/* Primary & Secondary Recruiter CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('projects')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500 dark:focus-visible:ring-offset-[#070D19]"
                >
                  <span>Explore Case Studies</span>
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
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600 dark:hover:bg-slate-800"
                >
                  <Download className="h-4 w-4 text-blue-600 dark:text-teal-400" />
                  <span>{hasResumePdf ? 'Download Resume PDF' : 'View Resume'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Mail className="h-4 w-4" />
                  <span>Contact</span>
                </button>
              </div>

              {/* Clean external profiles */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5 dark:text-slate-300 dark:hover:text-teal-400"
                >
                  <Github className="h-4 w-4" />
                  <span>GitHub · Anto-143</span>
                </a>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-slate-700 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5 dark:text-slate-300 dark:hover:text-teal-400"
                >
                  <Linkedin className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
                <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-xs sm:text-sm">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  <span>{profile.location}</span>
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Executive Analyst Dossier Card with Compact Circular Portrait */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="flex items-center lg:col-span-5"
          >
            <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0B1324]">
              {/* Executive Slate Banner */}
              <div className="relative h-24 bg-gradient-to-br from-slate-900 via-[#102446] to-[#0B3C49] px-5 pt-4 text-white">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-mono tracking-wider text-teal-300">
                    <Database className="h-3.5 w-3.5" />
                    <span>CANDIDATE DOSSIER</span>
                  </span>
                  <span className="font-mono tabular-nums text-slate-300">
                    B.Sc. CS · {profile.education.period.split('–')[1]?.trim() || '2026'}
                  </span>
                </div>
              </div>

              {/* Overlapping Compact Circular Portrait + Availability */}
              <div className="px-6 pb-6">
                <div className="relative z-10 -mt-12 flex items-end justify-between gap-4">
                  <div className="relative shrink-0">
                    {profilePhotoUrl ? (
                      <div
                        data-testid="hero-profile-circle"
                        className="h-24 w-24 overflow-hidden rounded-full border-[3px] border-white bg-white shadow-md ring-1 ring-slate-200 dark:border-[#0B1324] dark:bg-slate-900 dark:ring-teal-400/40"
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
                        aria-label={`${profile.fullName} monogram`}
                        className="flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-br from-slate-900 via-[#122B54] to-teal-900 text-white shadow-md ring-1 ring-slate-200 dark:border-[#0B1324] dark:ring-teal-400/35"
                      >
                        <span className="font-display text-2xl font-bold tracking-tight">
                          {initials}
                        </span>
                      </div>
                    )}

                    {isEditMode && (
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        aria-label={profilePhotoUrl ? 'Change profile photo' : 'Upload profile photo'}
                        className="absolute -right-1 -bottom-1 inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-sm hover:bg-blue-700 dark:border-[#0B1324]"
                      >
                        <Camera className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="pb-1 text-right">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Available for Hire</span>
                    </span>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {profile.location.split(',')[0] || 'Chennai'}, India
                    </p>
                  </div>
                </div>

                {/* Candidate Identity & Education */}
                <div className="mt-4">
                  <h2 className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                    {profile.fullName}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-blue-700 dark:text-teal-400">
                    {profile.education.degree} · CGPA {profile.education.cgpa}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {profile.education.college} · {profile.education.university}
                  </p>
                </div>

                {/* Single-Elevation Executive Spec Table (zero nested cards) */}
                <dl className="mt-4 divide-y divide-slate-100 border-y border-slate-200/80 dark:divide-slate-800/80 dark:border-slate-800">
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Core Analytics
                    </dt>
                    <dd className="text-right font-display text-xs font-semibold text-slate-900 dark:text-slate-100">
                      SQL, Power BI, DAX &amp; Excel
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      SQL Engineering
                    </dt>
                    <dd className="text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      35+ Queries · 6 &amp; 16-Table Schemas
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Portfolio Proof
                    </dt>
                    <dd className="text-right font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {projectsCount} Case Studies · {certificationsCount} Certifications
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Target Roles
                    </dt>
                    <dd className="text-right text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Data · MIS · Power BI · SQL · BA
                    </dd>
                  </div>
                </dl>

                {uploadError && (
                  <p role="alert" className="mt-2.5 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {uploadError}
                  </p>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoChange}
                  className="sr-only"
                  aria-label="Upload profile photo"
                />

                {/* Quiet Owner Controls Footer */}
                {isEditMode ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isUploading}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                      >
                        <Camera className="h-3.5 w-3.5 text-blue-600 dark:text-teal-400" />
                        <span>{profilePhotoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                      </button>

                      {profilePhotoUrl && (
                        <button
                          type="button"
                          onClick={() => void onRemovePhoto()}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={onOpenStudio}
                        className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        <span>Studio</span>
                      </button>
                      <button
                        type="button"
                        onClick={onToggleEditMode}
                        className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-teal-600 px-3 py-1 text-xs font-semibold text-white hover:bg-teal-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Done</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-3.5 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span className="truncate">BITSYNC 3.0 Prize Winner · Madras Univ.</span>
                    <button
                      type="button"
                      onClick={onToggleEditMode}
                      className="inline-flex shrink-0 items-center gap-1 font-medium text-slate-500 transition-colors hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1.5 py-0.5 dark:text-slate-400 dark:hover:text-teal-400"
                    >
                      <Pencil className="h-3 w-3" />
                      <span>Edit Portfolio</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width 4-Column Architectural Focus Strip */}
        <dl className="mt-12 grid grid-cols-1 divide-y divide-slate-200/80 border-y border-slate-200/80 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x dark:divide-slate-800/80 dark:border-slate-800/80">
          {HERO_HIGHLIGHTS.map((item) => (
            <div key={item.label} className="py-5 sm:px-5 lg:first:pl-0 lg:last:pr-0">
              <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {item.label}
              </dt>
              <dd className="mt-1 font-display text-base font-bold text-slate-900 tabular-nums dark:text-slate-100">
                {item.value}
              </dd>
              <dd className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
