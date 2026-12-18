import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { About } from './components/About';
import { Achievements } from './components/Achievements';
import { Certifications } from './components/Certifications';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { PortfolioStudioModal } from './components/PortfolioStudioModal';
import { Projects } from './components/Projects';
import { Resume } from './components/Resume';
import { Skills } from './components/Skills';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  PROFILE_INFO,
  PROJECTS,
  ROLE_PROFILES,
  SKILL_CATEGORIES,
  type CertificationItem,
  type ProfileInfo,
  type ProjectItem,
  type SkillCategory,
} from './data/portfolioData';
import {
  deleteAsset,
  getAsset,
  getAssetsByPrefix,
  readFileAsDataUrl,
  saveAsset,
  type StoredAsset,
} from './utils/assetStorage';
import {
  getBundledCertImages,
  getBundledProfilePhotoUrl,
  getBundledProjectVideos,
  getBundledResumeAsset,
} from './utils/bundledAssets';
import {
  getRoleProfileById,
  sanitizeExternalUrl,
  type DynamicPortfolioContent,
  type PortfolioBackupBundle,
} from './utils/portfolioLogic';
import {
  deleteProjectVideoFromServer,
  fetchServerProjectVideos,
  saveProjectVideoLinkToServer,
  serverVideoToStoredAsset,
  uploadProjectVideoToServer,
} from './utils/videoApi';

const THEME_STORAGE_KEY = 'aas-portfolio-theme';
const CERT_LINKS_STORAGE_KEY = 'aas-portfolio-cert-links';
const CONTENT_STORAGE_KEY = 'aas-portfolio-content-v1';
const PROFILE_PHOTO_KEY = 'profile-photo';
const RESUME_PDF_KEY = 'resume-pdf';
const TRACKED_SECTIONS = [
  'top',
  'about',
  'skills',
  'projects',
  'certifications',
  'achievements',
  'resume',
  'contact',
];

function getDefaultContent(): DynamicPortfolioContent {
  return {
    profile: PROFILE_INFO,
    skillCategories: SKILL_CATEGORIES,
    projects: PROJECTS,
    certifications: CERTIFICATIONS,
    achievements: ACHIEVEMENTS,
  };
}

function getInitialContent(): DynamicPortfolioContent {
  const defaults = getDefaultContent();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = localStorage.getItem(CONTENT_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<DynamicPortfolioContent> | null;
    if (!parsed || typeof parsed !== 'object') return defaults;

    return {
      profile: parsed.profile ? { ...defaults.profile, ...parsed.profile } : defaults.profile,
      skillCategories: Array.isArray(parsed.skillCategories)
        ? parsed.skillCategories
        : defaults.skillCategories,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      certifications: Array.isArray(parsed.certifications)
        ? parsed.certifications
        : defaults.certifications,
      achievements: Array.isArray(parsed.achievements)
        ? parsed.achievements
        : defaults.achievements,
    };
  } catch {
    return defaults;
  }
}

function getInitialTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function getInitialCertLinks(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CERT_LINKS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, string>;
    }
  } catch {
    // Ignore malformed JSON
  }
  return {};
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(getInitialTheme);
  const [activeSection, setActiveSection] = useState<string>('about');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const [content, setContent] = useState<DynamicPortfolioContent>(getInitialContent);
  const [activeRoleId, setActiveRoleId] = useState<string>('all');
  const [studioOpen, setStudioOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);

  const [profilePhotoUrl, setProfilePhotoUrl] = useState<string | null>(() =>
    getBundledProfilePhotoUrl()
  );
  const [resumeAsset, setResumeAsset] = useState<StoredAsset | null>(() => getBundledResumeAsset());
  const [projectImages, setProjectImages] = useState<Record<string, StoredAsset[]>>({});
  const [projectVideos, setProjectVideos] = useState<Record<string, StoredAsset>>(() =>
    getBundledProjectVideos()
  );
  const [certImages, setCertImages] = useState<Record<string, StoredAsset>>(() =>
    getBundledCertImages()
  );
  const [certLinks, setCertLinks] = useState<Record<string, string>>(getInitialCertLinks);

  const activeRoleProfile = useMemo(
    () => getRoleProfileById(ROLE_PROFILES, activeRoleId) ?? ROLE_PROFILES[0],
    [activeRoleId]
  );

  const persistContent = useCallback((next: DynamicPortfolioContent) => {
    setContent(next);
    try {
      localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Sync theme with documentElement & localStorage
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Load persisted assets from IndexedDB + Express backend (merged with bundled fallbacks)
  useEffect(() => {
    let cancelled = false;

    async function loadAssets() {
      const [photo, resume, projectAssets, projectVideoAssets, certAssets, serverData] =
        await Promise.all([
          getAsset(PROFILE_PHOTO_KEY),
          getAsset(RESUME_PDF_KEY),
          getAssetsByPrefix('project-img:'),
          getAssetsByPrefix('project-vid:'),
          getAssetsByPrefix('cert-img:'),
          fetchServerProjectVideos(),
        ]);

      if (cancelled) return;

      setProfilePhotoUrl(photo?.dataUrl ?? getBundledProfilePhotoUrl());
      setResumeAsset(resume ?? getBundledResumeAsset());

      const groupedProjects: Record<string, StoredAsset[]> = {};
      for (const item of projectAssets) {
        const parts = item.key.split(':');
        const projectId = parts[1];
        if (!projectId) continue;
        if (!groupedProjects[projectId]) groupedProjects[projectId] = [];
        groupedProjects[projectId].push(item);
      }
      setProjectImages(groupedProjects);

      const mappedVideos: Record<string, StoredAsset> = { ...getBundledProjectVideos() };
      for (const item of projectVideoAssets) {
        const parts = item.key.split(':');
        const projectId = parts[1];
        if (projectId) mappedVideos[projectId] = item;
      }
      if (serverData?.videos) {
        for (const [projectId, srvVideo] of Object.entries(serverData.videos)) {
          mappedVideos[projectId] = serverVideoToStoredAsset(srvVideo);
        }
      }
      setProjectVideos(mappedVideos);

      if (serverData?.links && Object.keys(serverData.links).length > 0) {
        setContent((prev) => {
          let changed = false;
          const nextProjects = prev.projects.map((proj) => {
            const serverLink = serverData.links[proj.id];
            if (serverLink && proj.videoUrl !== serverLink) {
              changed = true;
              return { ...proj, videoUrl: serverLink };
            }
            return proj;
          });
          if (!changed) return prev;
          return { ...prev, projects: nextProjects };
        });
      }

      const mappedCerts: Record<string, StoredAsset> = { ...getBundledCertImages() };
      for (const item of certAssets) {
        const certId = item.key.replace('cert-img:', '');
        if (certId) mappedCerts[certId] = item;
      }
      setCertImages(mappedCerts);
    }

    void loadAssets();
    return () => {
      cancelled = true;
    };
  }, []);

  // Track active navigation section & scroll-to-top visibility
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 420);

      const scrollOffset = window.scrollY + 180;
      let current = 'top';
      for (const id of TRACKED_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= scrollOffset) {
          current = id;
        }
      }
      setActiveSection(current === 'achievements' ? 'certifications' : current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigate = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const handleUploadPhoto = useCallback(async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    const asset: StoredAsset = {
      key: PROFILE_PHOTO_KEY,
      name: file.name,
      type: file.type,
      dataUrl,
      updatedAt: Date.now(),
    };
    await saveAsset(asset);
    setProfilePhotoUrl(dataUrl);
  }, []);

  const handleRemovePhoto = useCallback(async () => {
    await deleteAsset(PROFILE_PHOTO_KEY);
    setProfilePhotoUrl(getBundledProfilePhotoUrl());
  }, []);

  const handleUploadResume = useCallback(async (file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    const asset: StoredAsset = {
      key: RESUME_PDF_KEY,
      name: file.name,
      type: file.type || 'application/pdf',
      dataUrl,
      updatedAt: Date.now(),
    };
    await saveAsset(asset);
    setResumeAsset(asset);
  }, []);

  const handleRemoveResume = useCallback(async () => {
    await deleteAsset(RESUME_PDF_KEY);
    setResumeAsset(getBundledResumeAsset());
  }, []);

  const handleDownloadResume = useCallback(() => {
    if (!resumeAsset) return;
    const link = document.createElement('a');
    link.href = resumeAsset.dataUrl;
    link.download = resumeAsset.name || 'Antony_Albert_Selvam_Resume.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [resumeAsset]);

  const handleUploadProjectImage = useCallback(async (projectId: string, file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    const asset: StoredAsset = {
      key: `project-img:${projectId}:${Date.now()}`,
      name: file.name,
      type: file.type,
      dataUrl,
      updatedAt: Date.now(),
    };
    await saveAsset(asset);
    setProjectImages((prev) => ({
      ...prev,
      [projectId]: [...(prev[projectId] ?? []), asset],
    }));
  }, []);

  const handleDeleteProjectImage = useCallback(async (assetKey: string) => {
    await deleteAsset(assetKey);
    const parts = assetKey.split(':');
    const projectId = parts[1];
    if (!projectId) return;
    setProjectImages((prev) => ({
      ...prev,
      [projectId]: (prev[projectId] ?? []).filter((item) => item.key !== assetKey),
    }));
  }, []);

  const handleUploadProjectVideo = useCallback(
    async (projectId: string, file: File, onProgress?: (percent: number) => void) => {
      try {
        const serverVideo = await uploadProjectVideoToServer(projectId, file, onProgress);
        const asset = serverVideoToStoredAsset(serverVideo);
        setProjectVideos((prev) => ({ ...prev, [projectId]: asset }));
        return;
      } catch (err) {
        if (file.size > 20 * 1024 * 1024) {
          throw err instanceof Error ? err : new Error('Server upload failed for large video.');
        }
        // Fallback to IndexedDB only for small videos if backend upload is unavailable
        const dataUrl = await readFileAsDataUrl(file);
        const key = `project-vid:${projectId}`;
        const asset: StoredAsset = {
          key,
          name: file.name,
          type: file.type || 'video/mp4',
          dataUrl,
          updatedAt: Date.now(),
        };
        await saveAsset(asset);
        setProjectVideos((prev) => ({ ...prev, [projectId]: asset }));
      }
    },
    []
  );

  const handleDeleteProjectVideo = useCallback(async (assetKey: string) => {
    const parts = assetKey.split(':');
    const projectId = parts[1];
    if (!projectId) return;

    await Promise.all([
      deleteProjectVideoFromServer(projectId),
      deleteAsset(`project-vid:${projectId}`),
    ]);

    const bundled = getBundledProjectVideos();
    setProjectVideos((prev) => {
      const next = { ...prev };
      if (bundled[projectId]) {
        next[projectId] = bundled[projectId];
      } else {
        delete next[projectId];
      }
      return next;
    });
  }, []);

  const handleSaveProjectVideoUrl = useCallback(
    (projectId: string, rawUrl: string) => {
      const cleanUrl = rawUrl.trim() ? sanitizeExternalUrl(rawUrl) ?? undefined : undefined;
      const nextProjects = content.projects.map((item) =>
        item.id === projectId ? { ...item, videoUrl: cleanUrl } : item
      );
      persistContent({ ...content, projects: nextProjects });
      void saveProjectVideoLinkToServer(projectId, cleanUrl ?? '');
    },
    [content, persistContent]
  );

  const handleUploadCertImage = useCallback(async (certId: string, file: File) => {
    const dataUrl = await readFileAsDataUrl(file);
    const asset: StoredAsset = {
      key: `cert-img:${certId}`,
      name: file.name,
      type: file.type,
      dataUrl,
      updatedAt: Date.now(),
    };
    await saveAsset(asset);
    setCertImages((prev) => ({ ...prev, [certId]: asset }));
  }, []);

  const handleRemoveCertImage = useCallback(async (certId: string) => {
    await deleteAsset(`cert-img:${certId}`);
    const bundled = getBundledCertImages();
    setCertImages((prev) => {
      const next = { ...prev };
      if (bundled[certId]) {
        next[certId] = bundled[certId];
      } else {
        delete next[certId];
      }
      return next;
    });
  }, []);

  const handleSaveCertUrl = useCallback((certId: string, url: string) => {
    setCertLinks((prev) => {
      const next = { ...prev };
      if (!url) {
        delete next[certId];
      } else {
        next[certId] = url;
      }
      try {
        localStorage.setItem(CERT_LINKS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const handleSaveCertificate = useCallback(
    async ({
      cert,
      credentialUrl,
      imageFile,
      removeExistingImage,
    }: {
      cert: CertificationItem;
      credentialUrl: string;
      imageFile: File | null;
      removeExistingImage: boolean;
    }) => {
      const exists = content.certifications.some((item) => item.id === cert.id);
      const nextCerts = exists
        ? content.certifications.map((item) => (item.id === cert.id ? cert : item))
        : [cert, ...content.certifications];
      persistContent({ ...content, certifications: nextCerts });

      handleSaveCertUrl(cert.id, credentialUrl);

      if (imageFile) {
        await handleUploadCertImage(cert.id, imageFile);
      } else if (removeExistingImage) {
        await handleRemoveCertImage(cert.id);
      }
    },
    [content, persistContent, handleSaveCertUrl, handleUploadCertImage, handleRemoveCertImage]
  );

  const handleDeleteCertificate = useCallback(
    async (certId: string) => {
      const nextCerts = content.certifications.filter((item) => item.id !== certId);
      persistContent({ ...content, certifications: nextCerts });
      await handleRemoveCertImage(certId);
      handleSaveCertUrl(certId, '');
    },
    [content, persistContent, handleRemoveCertImage, handleSaveCertUrl]
  );

  const handleSaveProject = useCallback(
    (project: ProjectItem) => {
      const exists = content.projects.some((item) => item.id === project.id);
      const nextProjects = exists
        ? content.projects.map((item) => (item.id === project.id ? project : item))
        : [project, ...content.projects];
      persistContent({ ...content, projects: nextProjects });
    },
    [content, persistContent]
  );

  const handleDeleteProject = useCallback(
    async (projectId: string) => {
      const nextProjects = content.projects.filter((item) => item.id !== projectId);
      persistContent({ ...content, projects: nextProjects });
      const imgs = projectImages[projectId] ?? [];
      await Promise.all(imgs.map((img) => deleteAsset(img.key)));
      if (projectVideos[projectId]) {
        await deleteAsset(projectVideos[projectId].key);
      }
      setProjectImages((prev) => {
        const next = { ...prev };
        delete next[projectId];
        return next;
      });
      setProjectVideos((prev) => {
        const next = { ...prev };
        delete next[projectId];
        return next;
      });
    },
    [content, persistContent, projectImages, projectVideos]
  );

  const handleUpdateProfile = useCallback(
    (profile: ProfileInfo) => {
      persistContent({ ...content, profile });
    },
    [content, persistContent]
  );

  const handleUpdateSkills = useCallback(
    (skillCategories: SkillCategory[]) => {
      persistContent({ ...content, skillCategories });
    },
    [content, persistContent]
  );

  const handleExportBackup = useCallback(async () => {
    const [photo, resume, projectAssets, projectVideoAssets, certAssets] = await Promise.all([
      getAsset(PROFILE_PHOTO_KEY),
      getAsset(RESUME_PDF_KEY),
      getAssetsByPrefix('project-img:'),
      getAssetsByPrefix('project-vid:'),
      getAssetsByPrefix('cert-img:'),
    ]);

    const assets: StoredAsset[] = [
      ...(photo ? [photo] : []),
      ...(resume ? [resume] : []),
      ...projectAssets,
      ...projectVideoAssets,
      ...certAssets,
    ];

    const bundle: PortfolioBackupBundle = {
      version: 1,
      exportedAt: Date.now(),
      content,
      certLinks,
      assets,
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'antony-portfolio-backup.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [content, certLinks]);

  const handleImportBackup = useCallback(
    async (bundle: PortfolioBackupBundle) => {
      persistContent(bundle.content);

      if (bundle.certLinks) {
        setCertLinks(bundle.certLinks);
        try {
          localStorage.setItem(CERT_LINKS_STORAGE_KEY, JSON.stringify(bundle.certLinks));
        } catch {
          // Ignore storage errors
        }
      }

      if (bundle.assets && bundle.assets.length > 0) {
        await Promise.all(bundle.assets.map((asset) => saveAsset(asset)));

        const [photo, resume, projectAssets, projectVideoAssets, certAssets] = await Promise.all([
          getAsset(PROFILE_PHOTO_KEY),
          getAsset(RESUME_PDF_KEY),
          getAssetsByPrefix('project-img:'),
          getAssetsByPrefix('project-vid:'),
          getAssetsByPrefix('cert-img:'),
        ]);

        setProfilePhotoUrl(photo?.dataUrl ?? getBundledProfilePhotoUrl());
        setResumeAsset(resume ?? getBundledResumeAsset());

        const groupedProjects: Record<string, StoredAsset[]> = {};
        for (const item of projectAssets) {
          const parts = item.key.split(':');
          const projectId = parts[1];
          if (!projectId) continue;
          if (!groupedProjects[projectId]) groupedProjects[projectId] = [];
          groupedProjects[projectId].push(item);
        }
        setProjectImages(groupedProjects);

        const mappedVideos: Record<string, StoredAsset> = { ...getBundledProjectVideos() };
        for (const item of projectVideoAssets) {
          const parts = item.key.split(':');
          const projectId = parts[1];
          if (projectId) mappedVideos[projectId] = item;
        }
        setProjectVideos(mappedVideos);

        const mappedCerts: Record<string, StoredAsset> = { ...getBundledCertImages() };
        for (const item of certAssets) {
          const certId = item.key.replace('cert-img:', '');
          if (certId) mappedCerts[certId] = item;
        }
        setCertImages(mappedCerts);
      }
    },
    [persistContent]
  );

  const handleResetDefaults = useCallback(async () => {
    const defaults = getDefaultContent();
    persistContent(defaults);
  }, [persistContent]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-[#070D19] dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Navbar
        brandName={content.profile.fullName}
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onNavigate={handleNavigate}
      />

      <main id="main-content">
        <Hero
          profile={content.profile}
          activeRoleId={activeRoleId}
          activeRoleProfile={activeRoleProfile}
          profilePhotoUrl={profilePhotoUrl}
          hasResumePdf={Boolean(resumeAsset)}
          certificationsCount={content.certifications.length}
          projectsCount={content.projects.length}
          isEditMode={isEditMode}
          onToggleEditMode={() => setIsEditMode((prev) => !prev)}
          onSelectRole={setActiveRoleId}
          onOpenStudio={() => setStudioOpen(true)}
          onUploadPhoto={handleUploadPhoto}
          onRemovePhoto={handleRemovePhoto}
          onDownloadResume={handleDownloadResume}
          onNavigate={handleNavigate}
        />

        <About
          profile={content.profile}
          activeRoleId={activeRoleId}
          onSelectRole={setActiveRoleId}
        />

        <Skills
          skillCategories={content.skillCategories}
          activeRoleProfile={activeRoleProfile}
          isEditMode={isEditMode}
          onOpenStudio={() => setStudioOpen(true)}
        />

        <Projects
          projects={content.projects}
          activeRoleProfile={activeRoleProfile}
          isEditMode={isEditMode}
          projectImages={projectImages}
          projectVideos={projectVideos}
          onSaveProject={handleSaveProject}
          onDeleteProject={handleDeleteProject}
          onUploadProjectImage={handleUploadProjectImage}
          onDeleteProjectImage={handleDeleteProjectImage}
          onUploadProjectVideo={handleUploadProjectVideo}
          onDeleteProjectVideo={handleDeleteProjectVideo}
          onSaveProjectVideoUrl={handleSaveProjectVideoUrl}
        />

        <Certifications
          certifications={content.certifications}
          isEditMode={isEditMode}
          certImages={certImages}
          certLinks={certLinks}
          onSaveCertificate={handleSaveCertificate}
          onDeleteCertificate={handleDeleteCertificate}
          onUploadImage={handleUploadCertImage}
          onRemoveImage={handleRemoveCertImage}
          onSaveCredentialUrl={handleSaveCertUrl}
        />

        <Achievements achievements={content.achievements} />

        <Resume
          profile={content.profile}
          projects={content.projects}
          certifications={content.certifications}
          achievements={content.achievements}
          skillCategories={content.skillCategories}
          isEditMode={isEditMode}
          resumeAsset={resumeAsset}
          onUploadResume={handleUploadResume}
          onRemoveResume={handleRemoveResume}
          onDownloadResume={handleDownloadResume}
        />

        <Contact profile={content.profile} />
      </main>

      <Footer
        profile={content.profile}
        isEditMode={isEditMode}
        onToggleEditMode={() => setIsEditMode((prev) => !prev)}
        onNavigate={handleNavigate}
        onOpenStudio={() => setStudioOpen(true)}
      />

      <PortfolioStudioModal
        open={studioOpen}
        content={content}
        profilePhotoUrl={profilePhotoUrl}
        onClose={() => setStudioOpen(false)}
        onUpdateProfile={handleUpdateProfile}
        onUpdateSkills={handleUpdateSkills}
        onUploadPhoto={handleUploadPhoto}
        onRemovePhoto={handleRemovePhoto}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
        onResetDefaults={handleResetDefaults}
      />

      {/* Active Owner Editing Bar (only shown when Edit Mode is toggled ON) */}
      {isEditMode && (
        <div className="fixed bottom-4 left-4 z-30 flex items-center gap-2 rounded-xl border border-slate-300 bg-white/95 px-3.5 py-2 text-xs shadow-lg backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
          <span className="font-semibold text-slate-900 dark:text-white">
            Portfolio Edit Mode
          </span>
          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            className="rounded-md border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Open Studio
          </button>
          <button
            type="button"
            onClick={() => setIsEditMode(false)}
            className="rounded-md bg-teal-600 px-2.5 py-1 font-semibold text-white hover:bg-teal-700"
          >
            Exit Edit Mode
          </button>
        </div>
      )}

      {/* Scroll-to-top button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={() => handleNavigate('top')}
          aria-label="Scroll to top"
          className="fixed right-5 bottom-5 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-800 shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

