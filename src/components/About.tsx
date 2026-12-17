import { GraduationCap, MapPin } from 'lucide-react';
import { ROLE_PROFILES, type ProfileInfo } from '../data/portfolioData';

interface AboutProps {
  profile: ProfileInfo;
  activeRoleId: string;
  onSelectRole: (roleId: string) => void;
}

export function About({ profile, activeRoleId, onSelectRole }: AboutProps) {
  const { education, targetRoles } = profile;

  const academicDetails = [
    { label: 'Full Name', value: profile.fullName },
    { label: 'Education', value: education.degree },
    { label: 'College', value: education.college },
    { label: 'University', value: education.university },
    { label: 'Graduation Period', value: education.period },
    { label: 'CGPA', value: education.cgpa, tabular: true },
    { label: 'Location', value: profile.location },
  ];

  const specializedRoles = ROLE_PROFILES.filter((role) => role.id !== 'all');

  return (
    <section
      id="about"
      className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0A101E]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700 dark:text-teal-400">About Me</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl dark:text-white">
            Analytical Mindset Grounded in Computer Science
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Narrative & Multi-Role Readiness */}
          <div className="flex flex-col justify-between space-y-8 lg:col-span-7">
            <p className="text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300">
              {profile.aboutText}
            </p>

            {/* Recruiter Role Coverage */}
            <div className="border-t border-slate-200 pt-6 dark:border-slate-800">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Roles I Am Trained &amp; Ready For
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Click any role to focus the portfolio
                </span>
              </div>

              <div className="mt-4 divide-y divide-slate-200/80 border-y border-slate-200/80 dark:divide-slate-800 dark:border-slate-800">
                {specializedRoles.map((role) => {
                  const isSelected = activeRoleId === role.id;
                  return (
                    <div
                      key={role.id}
                      className="flex flex-col gap-1.5 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectRole(isSelected ? 'all' : role.id)}
                        className={`text-left font-display text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded ${
                          isSelected
                            ? 'text-blue-700 underline underline-offset-4 dark:text-teal-400'
                            : 'text-slate-900 hover:text-blue-700 dark:text-slate-100 dark:hover:text-teal-400'
                        }`}
                      >
                        {role.label}
                      </button>
                      <p className="text-xs leading-relaxed text-slate-600 sm:text-right dark:text-slate-400">
                        {role.coreTools.join(' · ')}
                      </p>
                    </div>
                  );
                })}
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  All Open Roles:{' '}
                </span>
                {targetRoles.map((role, index) => (
                  <span key={role}>
                    <span>{role}</span>
                    {index < targetRoles.length - 1 && (
                      <span className="mx-2 text-slate-400 dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                    )}
                  </span>
                ))}
              </p>
            </div>
          </div>

          {/* Academic Profile Dossier */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0F172A]">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-5 w-5 text-blue-600 dark:text-teal-400" />
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Academic Profile
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{profile.location.split(',')[0] || 'Chennai'}</span>
                </span>
              </div>

              <dl className="mt-2 divide-y divide-slate-100 dark:divide-slate-800/80">
                {academicDetails.map((item) => (
                  <div
                    key={item.label}
                    className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                  >
                    <dt className="text-xs font-medium text-slate-500 shrink-0 dark:text-slate-400">
                      {item.label}
                    </dt>
                    <dd
                      className={`text-sm font-medium text-slate-900 sm:text-right dark:text-slate-100 ${
                        item.tabular ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

