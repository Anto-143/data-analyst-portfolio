import { Code2, Database, Layers } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';
import { getSchemaDiagramNodes } from '../utils/portfolioLogic';

interface ProjectArchitecturePreviewProps {
  project: ProjectItem;
  onInspectSchema: () => void;
  onInspectSql: () => void;
}

export function ProjectArchitecturePreview({
  project,
  onInspectSchema,
  onInspectSql,
}: ProjectArchitecturePreviewProps) {
  const nodes = getSchemaDiagramNodes(project);

  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100 dark:border-slate-700/80">
      {/* Top Technical Schematic Bar */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/90 bg-slate-900/90 px-3.5 py-2.5 text-[11px]">
        <span className="inline-flex min-w-0 items-center gap-1.5 font-mono font-medium text-teal-300">
          <Database className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{project.schemaTitle}</span>
        </span>
        <div className="flex shrink-0 items-center gap-2 font-mono text-slate-400">
          <button
            type="button"
            onClick={onInspectSchema}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 whitespace-nowrap transition-colors hover:bg-slate-800 hover:text-white"
          >
            <Layers className="h-3 w-3" />
            <span>Schema</span>
          </button>
          <span aria-hidden="true" className="text-slate-700">
            |
          </span>
          <button
            type="button"
            onClick={onInspectSql}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 whitespace-nowrap transition-colors hover:bg-slate-800 hover:text-white"
          >
            <Code2 className="h-3 w-3" />
            <span>SQL ({project.sqlExamples.length})</span>
          </button>
        </div>
      </div>

      {/* Interactive Schema Nodes Grid with Relational Flow */}
      <button
        type="button"
        onClick={onInspectSchema}
        aria-label={`Inspect relational database schema for ${project.title}`}
        className="group relative block w-full bg-[radial-gradient(circle_at_top_right,rgba(20,184,166,0.12),transparent_55%)] p-4 text-left transition-colors hover:bg-slate-900/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
      >
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {nodes.map((node) => (
            <div
              key={node.id}
              className={`rounded-lg border px-2.5 py-2 transition-colors ${
                node.isFactOrCore
                  ? 'border-teal-500/50 bg-teal-950/40'
                  : 'border-slate-800 bg-slate-900/80 group-hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="truncate font-mono text-[11px] font-semibold text-slate-100">
                  {node.label}
                </span>
                {node.isFactOrCore && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" aria-hidden="true" />
                )}
              </div>
              <p className="mt-1 truncate font-mono text-[10px] text-slate-400">{node.keys}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 border-t border-slate-800/80 pt-2.5 font-mono text-[10px] text-slate-400">
          <span className="min-w-0 truncate">
            PK/FK Integrity · {project.technologies.join(' → ')}
          </span>
          <span className="shrink-0 whitespace-nowrap text-teal-300 group-hover:underline">
            Inspect Architecture →
          </span>
        </div>
      </button>
    </div>
  );
}
