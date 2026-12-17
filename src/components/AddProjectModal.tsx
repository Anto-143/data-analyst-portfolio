import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { sanitizeExternalUrl, slugifyId, validateProjectInput } from '../utils/portfolioLogic';

interface AddProjectModalProps {
  open: boolean;
  editingProject: ProjectItem | null;
  onClose: () => void;
  onSave: (project: ProjectItem) => void;
}

export function AddProjectModal({
  open,
  editingProject,
  onClose,
  onSave,
}: AddProjectModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [technologiesText, setTechnologiesText] = useState('');
  const [summary, setSummary] = useState('');
  const [overview, setOverview] = useState('');
  const [contributionsText, setContributionsText] = useState('');
  const [sqlTitle, setSqlTitle] = useState('');
  const [sqlQuery, setSqlQuery] = useState('');
  const [repoUrl, setRepoUrl] = useState('https://github.com/Anto-143');
  const [videoUrl, setVideoUrl] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setTitle(editingProject?.title ?? '');
    setCategory(editingProject?.category ?? 'Data & BI Analytics');
    setTechnologiesText(editingProject?.technologies.join(', ') ?? 'SQL, Power BI, Excel');
    setSummary(editingProject?.summary ?? '');
    setOverview(editingProject?.overview ?? '');
    setContributionsText(editingProject?.keyContributions.join('\n') ?? '');
    setSqlTitle(editingProject?.sqlExamples[0]?.title ?? '');
    setSqlQuery(editingProject?.sqlExamples[0]?.query ?? '');
    setRepoUrl(editingProject?.repoUrl ?? 'https://github.com/Anto-143');
    setVideoUrl(editingProject?.videoUrl ?? '');
    setErrors({});
  }, [open, editingProject]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const technologies = technologiesText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const check = validateProjectInput({
      title,
      category,
      technologies,
      summary,
      repoUrl,
      videoUrl,
    });

    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    const contributions = contributionsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const projectId = editingProject?.id ?? `${slugifyId(title)}-${Date.now().toString(36)}`;
    const cleanRepoUrl = sanitizeExternalUrl(repoUrl) ?? 'https://github.com/Anto-143';
    const cleanVideoUrl = sanitizeExternalUrl(videoUrl) ?? undefined;

    const nextSqlExamples = sqlQuery.trim()
      ? [
          {
            id: `${projectId}-sql-1`,
            title: sqlTitle.trim() || 'Primary Analytical Query',
            purpose: 'Analytical SQL query used for project reporting and validation.',
            concepts: technologies.filter((t) => t.toLowerCase().includes('sql') || t === 'MySQL').length > 0
              ? ['SQL', 'Aggregation']
              : ['SQL'],
            query: sqlQuery.trim(),
          },
          ...(editingProject?.sqlExamples.slice(1) ?? []),
        ]
      : editingProject?.sqlExamples ?? [];

    const nextProject: ProjectItem = {
      id: projectId,
      title: title.trim(),
      category: category.trim(),
      technologies,
      summary: summary.trim(),
      overview: overview.trim() || summary.trim(),
      keyContributions:
        contributions.length > 0
          ? contributions
          : ['Analyzed dataset quality, modeled KPIs, and prepared structured stakeholder insights.'],
      businessQuestions: editingProject?.businessQuestions ?? [
        'Which operational segments and KPIs drive the strongest performance?',
        'Where do anomalies, bottlenecks, or data quality gaps occur?',
      ],
      analysisMethodology: editingProject?.analysisMethodology ?? [
        'Cleaned and validated source tables for consistency and accuracy.',
        'Built structured metrics and visual summaries to highlight actionable trends.',
      ],
      keyLearnings: editingProject?.keyLearnings ?? [
        'Reliable upstream data validation improves downstream dashboard clarity and trust.',
      ],
      schemaTitle: editingProject?.schemaTitle ?? 'Project Data Model',
      schemaSummary:
        editingProject?.schemaSummary ??
        'Structured analytical dataset modeled for KPI tracking and operational reporting.',
      schemaTables: editingProject?.schemaTables ?? [
        { name: 'fact_metrics', role: 'Core transactional & KPI records', keys: 'PK: record_id' },
      ],
      sqlExamples: nextSqlExamples,
      galleryTitle: editingProject?.galleryTitle ?? 'Dashboard Screenshots & Visuals',
      galleryNote:
        editingProject?.galleryNote ??
        'Upload Power BI, Excel, or SQL visual outputs to attach them to this case study.',
      repoUrl: cleanRepoUrl,
      videoUrl: cleanVideoUrl,
    };

    onSave(nextProject);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B1324]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h3
              id="add-project-modal-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              {editingProject ? 'Edit Project Case Study' : 'Add New Analytics Project'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Showcase SQL, Power BI, MIS, Excel, or Business Analysis work dynamically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project form"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Project Title
              </label>
              <input
                id="proj-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Retail Sales MIS & Power BI Dashboard"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {errors.title && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.title}</p>}
            </div>

            <div>
              <label htmlFor="proj-category" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Category
              </label>
              <input
                id="proj-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. MIS Reporting & Power BI"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {errors.category && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.category}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-tech" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Technologies (comma-separated)
              </label>
              <input
                id="proj-tech"
                type="text"
                value={technologiesText}
                onChange={(e) => setTechnologiesText(e.target.value)}
                placeholder="MySQL, SQL, Power BI, DAX, Excel"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {errors.technologies && (
                <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.technologies}</p>
              )}
            </div>

            <div>
              <label htmlFor="proj-repo" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                GitHub URL
              </label>
              <input
                id="proj-repo"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/Anto-143"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              {errors.repoUrl && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.repoUrl}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="proj-video" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Walkthrough Video / LinkedIn Post URL (Optional)
            </label>
            <input
              id="proj-video"
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.linkedin.com/posts/..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {errors.videoUrl && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.videoUrl}</p>}
          </div>

          <div>
            <label htmlFor="proj-summary" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Card Summary
            </label>
            <textarea
              id="proj-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Concise 1–2 sentence overview shown on the project card."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {errors.summary && <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.summary}</p>}
          </div>

          <div>
            <label htmlFor="proj-contributions" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Key Contributions (one per line)
            </label>
            <textarea
              id="proj-contributions"
              rows={3}
              value={contributionsText}
              onChange={(e) => setContributionsText(e.target.value)}
              placeholder={"Cleaned raw sales logs in SQL.\nBuilt DAX revenue and margin KPIs in Power BI."}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="proj-overview" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Detailed Overview (Optional)
              </label>
              <textarea
                id="proj-overview"
                rows={3}
                value={overview}
                onChange={(e) => setOverview(e.target.value)}
                placeholder="Extended context shown inside the Explore Case Study modal."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="proj-sql" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                Featured SQL Query (Optional)
              </label>
              <input
                type="text"
                value={sqlTitle}
                onChange={(e) => setSqlTitle(e.target.value)}
                placeholder="Query title (optional)"
                aria-label="Featured SQL query title"
                className="mt-1.5 mb-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <textarea
                id="proj-sql"
                rows={2}
                value={sqlQuery}
                onChange={(e) => setSqlQuery(e.target.value)}
                placeholder="SELECT region, SUM(revenue) FROM sales GROUP BY region;"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[40px] rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              {editingProject ? 'Save Project' : 'Add Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
