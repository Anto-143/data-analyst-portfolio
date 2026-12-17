import { useEffect, useRef, useState } from 'react';
import { Camera, Download, Plus, RotateCcw, Trash2, Upload, X } from 'lucide-react';
import type { ProfileInfo, SkillCategory } from '../data/portfolioData';
import type { DynamicPortfolioContent, PortfolioBackupBundle } from '../utils/portfolioLogic';
import { parsePortfolioBackup, validateUploadFile } from '../utils/portfolioLogic';

type StudioTab = 'profile' | 'skills' | 'backup';

interface PortfolioStudioModalProps {
  open: boolean;
  content: DynamicPortfolioContent;
  profilePhotoUrl: string | null;
  onClose: () => void;
  onUpdateProfile: (profile: ProfileInfo) => void;
  onUpdateSkills: (skills: SkillCategory[]) => void;
  onUploadPhoto: (file: File) => Promise<void>;
  onRemovePhoto: () => Promise<void>;
  onExportBackup: () => Promise<void>;
  onImportBackup: (bundle: PortfolioBackupBundle) => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

const SUGGESTED_ROLES = [
  'Data Analyst',
  'MIS Analyst',
  'Power BI Developer',
  'SQL Developer',
  'Business Analyst',
  'Reporting Analyst',
  'BI Analyst',
  'Data Operations Analyst',
];

export function PortfolioStudioModal({
  open,
  content,
  profilePhotoUrl,
  onClose,
  onUpdateProfile,
  onUpdateSkills,
  onUploadPhoto,
  onRemovePhoto,
  onExportBackup,
  onImportBackup,
  onResetDefaults,
}: PortfolioStudioModalProps) {
  const [activeTab, setActiveTab] = useState<StudioTab>('profile');
  const [draftProfile, setDraftProfile] = useState<ProfileInfo>(content.profile);
  const [newRoleInput, setNewRoleInput] = useState('');
  const [selectedSkillCatId, setSelectedSkillCatId] = useState(
    content.skillCategories[0]?.id ?? 'sql-databases'
  );
  const [newSkillInput, setNewSkillInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setDraftProfile(content.profile);
    setStatusMessage(null);
    setErrorMessage(null);
  }, [open, content.profile]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftProfile.fullName.trim() || !draftProfile.title.trim()) {
      setErrorMessage('Full name and headline title are required.');
      return;
    }
    setErrorMessage(null);
    onUpdateProfile({
      ...draftProfile,
      fullName: draftProfile.fullName.trim(),
      title: draftProfile.title.trim(),
      tagline: draftProfile.tagline.trim(),
      intro: draftProfile.intro.trim(),
      aboutText: draftProfile.aboutText.trim(),
      location: draftProfile.location.trim(),
      email: draftProfile.email.trim(),
    });
    setStatusMessage('Profile details and target roles updated.');
  };

  const handleAddRole = (roleName: string) => {
    const clean = roleName.trim();
    if (!clean) return;
    if (draftProfile.targetRoles.some((r) => r.toLowerCase() === clean.toLowerCase())) {
      setNewRoleInput('');
      return;
    }
    const updated = {
      ...draftProfile,
      targetRoles: [...draftProfile.targetRoles, clean],
    };
    setDraftProfile(updated);
    onUpdateProfile(updated);
    setNewRoleInput('');
    setStatusMessage(`Added "${clean}" to Target Roles.`);
  };

  const handleRemoveRole = (roleName: string) => {
    const updated = {
      ...draftProfile,
      targetRoles: draftProfile.targetRoles.filter((r) => r !== roleName),
    };
    setDraftProfile(updated);
    onUpdateProfile(updated);
  };

  const handlePhotoPick = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const check = validateUploadFile(file, 'image');
    if (!check.valid) {
      setErrorMessage(check.error ?? 'Invalid photo file.');
      return;
    }
    setErrorMessage(null);
    await onUploadPhoto(file);
    setStatusMessage('Profile picture updated.');
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSkillInput.trim();
    if (!clean) return;
    const updated = content.skillCategories.map((cat) => {
      if (cat.id !== selectedSkillCatId) return cat;
      if (cat.items.some((item) => item.toLowerCase() === clean.toLowerCase())) return cat;
      return { ...cat, items: [...cat.items, clean] };
    });
    onUpdateSkills(updated);
    setNewSkillInput('');
    setStatusMessage(`Added "${clean}" to skills.`);
  };

  const handleRemoveSkill = (categoryId: string, skillName: string) => {
    const updated = content.skillCategories.map((cat) =>
      cat.id === categoryId
        ? { ...cat, items: cat.items.filter((item) => item !== skillName) }
        : cat
    );
    onUpdateSkills(updated);
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parsePortfolioBackup(text);
      if (!parsed.valid || !parsed.bundle) {
        setErrorMessage(parsed.error ?? 'Invalid backup JSON.');
        return;
      }
      setErrorMessage(null);
      await onImportBackup(parsed.bundle);
      setStatusMessage('Portfolio backup imported with your saved data and media.');
    } catch {
      setErrorMessage('Failed to read backup file.');
    }
  };

  const selectedCategory =
    content.skillCategories.find((c) => c.id === selectedSkillCatId) ?? content.skillCategories[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-studio-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0B1324]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h3
              id="portfolio-studio-title"
              className="font-display text-lg font-bold text-slate-900 dark:text-white"
            >
              Customize Portfolio Content
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Update your photo, target roles, bio, skills, or export/import a complete portfolio backup.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customize portfolio modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Studio Tabs */}
        <div
          role="tablist"
          aria-label="Portfolio customization sections"
          className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-6 py-2 dark:border-slate-800 dark:bg-slate-900/60"
        >
          {(
            [
              { id: 'profile', label: 'Profile & Target Roles' },
              { id: 'skills', label: 'Skills Matrix' },
              { id: 'backup', label: 'Export / Import Backup' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setStatusMessage(null);
                setErrorMessage(null);
              }}
              className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white dark:bg-blue-600'
                  : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {statusMessage && (
            <p
              role="status"
              className="rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-medium text-teal-800 dark:border-teal-500/30 dark:bg-teal-950/30 dark:text-teal-300"
            >
              {statusMessage}
            </p>
          )}
          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300"
            >
              {errorMessage}
            </p>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              {/* Profile Picture Quick Control */}
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex items-center gap-3.5">
                  <div className="h-14 w-14 overflow-hidden rounded-full border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
                    {profilePhotoUrl ? (
                      <img
                        src={profilePhotoUrl}
                        alt={draftProfile.fullName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-slate-400">
                        Photo
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Profile Portrait</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {profilePhotoUrl ? 'Photo saved in browser storage.' : 'Upload a portrait PNG, JPG, or WebP.'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => void handlePhotoPick(e)}
                    className="sr-only"
                    aria-label="Upload profile photo from studio"
                  />
                  <button
                    type="button"
                    onClick={() => photoInputRef.current?.click()}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  >
                    <Camera className="h-3.5 w-3.5 text-blue-600 dark:text-teal-400" />
                    <span>{profilePhotoUrl ? 'Change Photo' : 'Upload Photo'}</span>
                  </button>
                  {profilePhotoUrl && (
                    <button
                      type="button"
                      onClick={() => void onRemovePhoto()}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Target Roles Manager */}
              <div className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
                <label htmlFor="studio-add-role" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Target Roles Shown to Recruiters
                </label>
                <div className="flex flex-wrap gap-2">
                  {draftProfile.targetRoles.map((role) => (
                    <span
                      key={role}
                      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    >
                      <span>{role}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveRole(role)}
                        aria-label={`Remove ${role} role`}
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    id="studio-add-role"
                    type="text"
                    value={newRoleInput}
                    onChange={(e) => setNewRoleInput(e.target.value)}
                    placeholder="Add role (e.g. Business Intelligence Analyst)"
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddRole(newRoleInput)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Role</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>Quick add:</span>
                  {SUGGESTED_ROLES.filter(
                    (r) => !draftProfile.targetRoles.some((t) => t.toLowerCase() === r.toLowerCase())
                  ).map((suggested) => (
                    <button
                      key={suggested}
                      type="button"
                      onClick={() => handleAddRole(suggested)}
                      className="font-medium text-blue-700 underline-offset-2 hover:underline dark:text-teal-400"
                    >
                      + {suggested}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="studio-name" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Full Name
                  </label>
                  <input
                    id="studio-name"
                    type="text"
                    value={draftProfile.fullName}
                    onChange={(e) => setDraftProfile((p) => ({ ...p, fullName: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label htmlFor="studio-location" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Location
                  </label>
                  <input
                    id="studio-location"
                    type="text"
                    value={draftProfile.location}
                    onChange={(e) => setDraftProfile((p) => ({ ...p, location: e.target.value }))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="studio-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Hero Role Headline
                </label>
                <input
                  id="studio-title"
                  type="text"
                  value={draftProfile.title}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, title: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="studio-intro" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Hero Intro Summary
                </label>
                <textarea
                  id="studio-intro"
                  rows={2}
                  value={draftProfile.intro}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, intro: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="studio-about" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  About Me Bio
                </label>
                <textarea
                  id="studio-about"
                  rows={3}
                  value={draftProfile.aboutText}
                  onChange={(e) => setDraftProfile((p) => ({ ...p, aboutText: e.target.value }))}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="submit"
                  className="min-h-[40px] rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Save Profile Changes
                </button>
              </div>
            </form>
          )}

          {activeTab === 'skills' && (
            <div className="space-y-4">
              <div>
                <label htmlFor="studio-skill-cat" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Skill Category
                </label>
                <select
                  id="studio-skill-cat"
                  value={selectedSkillCatId}
                  onChange={(e) => setSelectedSkillCatId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {content.skillCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title}
                    </option>
                  ))}
                </select>
              </div>

              <form onSubmit={handleAddSkill} className="flex gap-2">
                <label htmlFor="studio-new-skill" className="sr-only">
                  New skill name
                </label>
                <input
                  id="studio-new-skill"
                  type="text"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  placeholder={`Add competency to ${selectedCategory?.title ?? 'category'}...`}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Skill</span>
                </button>
              </form>

              {selectedCategory && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {selectedCategory.title} ({selectedCategory.items.length})
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedCategory.items.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <span>{item}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(selectedCategory.id, item)}
                          aria-label={`Remove ${item} from ${selectedCategory.title}`}
                          className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'backup' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/50">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Export Complete Portfolio Bundle
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Downloads a single JSON file containing your profile, target roles, projects, certifications, and all uploaded images (profile photo, certificates, dashboard screenshots, and resume PDF) so you can restore them on any device.
                </p>
                <button
                  type="button"
                  onClick={() => void onExportBackup()}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Portfolio Backup (.json)</span>
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-900/50">
                <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                  Import Portfolio Backup
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Restore a previously exported portfolio JSON bundle to immediately load your photos, certificates, and custom edits.
                </p>
                <input
                  ref={backupInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={(e) => void handleImportFile(e)}
                  className="sr-only"
                  aria-label="Import portfolio backup JSON"
                />
                <button
                  type="button"
                  onClick={() => backupInputRef.current?.click()}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <Upload className="h-4 w-4 text-blue-600 dark:text-teal-400" />
                  <span>Choose Backup JSON File</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 rounded-xl border border-rose-200/80 bg-rose-50/50 p-4 dark:border-rose-900/40 dark:bg-rose-950/20">
                <div>
                  <p className="text-xs font-bold text-rose-800 dark:text-rose-300">
                    Reset Text Content to Defaults
                  </p>
                  <p className="text-xs text-rose-700/80 dark:text-rose-400/80">
                    Restores default projects, skills, and certifications (keeps uploaded photos unless manually removed).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onResetDefaults()}
                  className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:bg-slate-900 dark:text-rose-300"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset Defaults</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
