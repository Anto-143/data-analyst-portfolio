import type { ProfileInfo } from '../data/portfolioData';

interface FooterProps {
  profile: ProfileInfo;
  isEditMode: boolean;
  onToggleEditMode: () => void;
  onNavigate: (sectionId: string) => void;
  onOpenStudio: () => void;
}

export function Footer({
  profile,
  isEditMode,
  onToggleEditMode,
  onNavigate,
  onOpenStudio,
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-[#070D19]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-white">
            {profile.brandName}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {profile.tagline} · {profile.location}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-600 dark:text-slate-400">
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="hover:text-slate-900 dark:hover:text-white"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigate('skills')}
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Skills
          </button>
          <button
            type="button"
            onClick={() => onNavigate('projects')}
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => onNavigate('resume')}
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Resume
          </button>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-900 dark:hover:text-white"
          >
            LinkedIn
          </a>
          <a
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-900 dark:hover:text-white"
          >
            GitHub
          </a>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <button
            type="button"
            onClick={onToggleEditMode}
            className="text-blue-700 hover:underline dark:text-teal-400"
          >
            {isEditMode ? 'Done Editing' : 'Edit Portfolio'}
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="hover:text-slate-900 dark:hover:text-white"
          >
            Customize Studio
          </button>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            ·
          </span>
          <span className="tabular-nums">© {currentYear} {profile.fullName}</span>
        </div>
      </div>
    </footer>
  );
}

