import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import type { ProjectItem, RoleFocusProfile } from '../data/portfolioData';
import type { StoredAsset } from '../utils/assetStorage';
import {
  filterProjectsByTech,
  getAvailableProjectFilters,
  isProjectMatchedForRole,
} from '../utils/portfolioLogic';
import { AddProjectModal } from './AddProjectModal';
import { ProjectCard } from './ProjectCard';
import { ProjectModal, type ModalTab } from './ProjectModal';

interface ProjectsProps {
  projects: ProjectItem[];
  activeRoleProfile: RoleFocusProfile;
  isEditMode: boolean;
  projectImages: Record<string, StoredAsset[]>;
  projectVideos: Record<string, StoredAsset>;
  onSaveProject: (project: ProjectItem) => void;
  onDeleteProject: (projectId: string) => Promise<void>;
  onUploadProjectImage: (projectId: string, file: File) => Promise<void>;
  onDeleteProjectImage: (assetKey: string) => Promise<void>;
  onUploadProjectVideo: (
    projectId: string,
    file: File,
    onProgress?: (percent: number) => void
  ) => Promise<void>;
  onDeleteProjectVideo: (assetKey: string) => Promise<void>;
  onSaveProjectVideoUrl: (projectId: string, videoUrl: string) => void;
}

export function Projects({
  projects,
  activeRoleProfile,
  isEditMode,
  projectImages,
  projectVideos,
  onSaveProject,
  onDeleteProject,
  onUploadProjectImage,
  onDeleteProjectImage,
  onUploadProjectVideo,
  onDeleteProjectVideo,
  onSaveProjectVideoUrl,
}: ProjectsProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<ModalTab>('overview');
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);

  const filterOptions = useMemo(() => getAvailableProjectFilters(projects), [projects]);
  const effectiveFilter = filterOptions.includes(selectedFilter) ? selectedFilter : 'All';
  const filteredProjects = useMemo(
    () => filterProjectsByTech(projects, effectiveFilter),
    [projects, effectiveFilter]
  );

  const currentModalProject = activeProject
    ? projects.find((p) => p.id === activeProject.id) ?? null
    : null;

  return (
    <section
      id="projects"
      className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0A101E]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-700 dark:text-teal-400">
              Selected Case Studies
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl dark:text-white">
              SQL, Power BI &amp; MIS Analytics Projects
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
              Normalized relational modeling, analytical SQL queries, and executive Power BI reporting. Inspect any case study to review schema design and SQL logic.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Interactive Technology Filter Bar */}
            <div
              role="group"
              aria-label="Filter projects by technology"
              className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-[#0B1324]"
            >
              {filterOptions.map((tech) => {
                const isSelected = effectiveFilter === tech;
                return (
                  <button
                    key={tech}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedFilter(tech)}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-blue-600 dark:text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    {tech}
                  </button>
                );
              })}
            </div>

            {isEditMode && (
              <button
                type="button"
                onClick={() => {
                  setEditingProject(null);
                  setProjectModalOpen(true);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:border-blue-400 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-teal-500/60 dark:hover:text-teal-400"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Project</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isRoleMatch={isProjectMatchedForRole(project.id, activeRoleProfile)}
              isRoleFilterActive={activeRoleProfile.id !== 'all'}
              activeRoleLabel={activeRoleProfile.label}
              isEditMode={isEditMode}
              uploadedVisuals={projectImages[project.id] ?? []}
              uploadedVideo={projectVideos[project.id] ?? null}
              onSelect={(proj, tab = 'overview') => {
                setModalInitialTab(tab);
                setActiveProject(proj);
              }}
              onEdit={(proj) => {
                setEditingProject(proj);
                setProjectModalOpen(true);
              }}
              onDelete={(projectId) => void onDeleteProject(projectId)}
              onUploadProjectVideo={onUploadProjectVideo}
              onDeleteProjectVideo={onDeleteProjectVideo}
              onSaveVideoUrl={onSaveProjectVideoUrl}
            />
          ))}
        </div>

        <ProjectModal
          project={currentModalProject}
          initialTab={modalInitialTab}
          uploadedImages={currentModalProject ? (projectImages[currentModalProject.id] ?? []) : []}
          uploadedVideo={currentModalProject ? (projectVideos[currentModalProject.id] ?? null) : null}
          onUploadProjectImage={onUploadProjectImage}
          onDeleteProjectImage={onDeleteProjectImage}
          onUploadProjectVideo={onUploadProjectVideo}
          onDeleteProjectVideo={onDeleteProjectVideo}
          onSaveProjectVideoUrl={onSaveProjectVideoUrl}
          onClose={() => setActiveProject(null)}
        />

        <AddProjectModal
          open={projectModalOpen}
          editingProject={editingProject}
          onClose={() => {
            setProjectModalOpen(false);
            setEditingProject(null);
          }}
          onSave={onSaveProject}
        />
      </div>
    </section>
  );
}

