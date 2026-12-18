import { BarChart3, Calculator, Database, FileSpreadsheet, LineChart, Plus, Terminal } from 'lucide-react';
import type { RoleFocusProfile, SkillCategory } from '../data/portfolioData';
import { isSkillCategoryMatchedForRole } from '../utils/portfolioLogic';

const CATEGORY_ICONS: Record<string, typeof Database> = {
  'sql-databases': Database,
  'power-bi': BarChart3,
  excel: FileSpreadsheet,
  'python-viz': Terminal,
  'data-analytics': LineChart,
  statistics: Calculator,
};

interface SkillsProps {
  skillCategories: SkillCategory[];
  activeRoleProfile: RoleFocusProfile;
  isEditMode: boolean;
  onOpenStudio: () => void;
}

export function Skills({ skillCategories, activeRoleProfile, isEditMode, onOpenStudio }: SkillsProps) {
  const isFilteredByRole = activeRoleProfile.id !== 'all';

  return (
    <section
      id="skills"
      className="border-b border-slate-200/80 bg-white py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#070D19]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-700 dark:text-teal-400">
              Technical Skills
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl dark:text-white">
              Core Analytics Stack &amp; Quantitative Foundations
            </h2>
          </div>

          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="max-w-md text-sm leading-relaxed text-slate-600 sm:text-right dark:text-slate-400">
              {isFilteredByRole
                ? `Highlighting competencies most relevant to ${activeRoleProfile.label} roles.`
                : 'Organized across relational databases, Power BI, Excel MIS reporting, and statistical analysis.'}
            </p>
            {isEditMode && (
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-teal-400"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Manage Skills</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {skillCategories.map((category) => {
            const Icon = CATEGORY_ICONS[category.id] ?? Database;
            const isMatched = isSkillCategoryMatchedForRole(category.id, activeRoleProfile);

            return (
              <article
                key={category.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                  isFilteredByRole && isMatched
                    ? 'border-blue-400 bg-blue-50/30 shadow-sm dark:border-teal-500/60 dark:bg-[#0D182E]'
                    : isFilteredByRole && !isMatched
                      ? 'border-slate-200 bg-slate-50/40 opacity-65 dark:border-slate-800/80 dark:bg-[#0B1324]/60'
                      : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0B1324] dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                        {category.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                        {category.subtitle}
                      </p>
                    </div>
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-teal-400">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>

                  <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-slate-200/80 pt-4 sm:grid-cols-2 dark:border-slate-800">
                    {category.items.map((skill) => (
                      <li
                        key={skill}
                        className="text-sm text-slate-700 dark:text-slate-300"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-mono text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
                  <span>{category.items.length} competencies</span>
                  {isFilteredByRole && isMatched && (
                    <span className="font-sans font-semibold text-blue-700 dark:text-teal-400">
                      Core for {activeRoleProfile.label}
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

