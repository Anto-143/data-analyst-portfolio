import type {
  AchievementItem,
  CertificationItem,
  ProfileInfo,
  ProjectItem,
  RoleFocusProfile,
  SkillCategory,
} from '../data/portfolioData';

export interface ContactFormInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export interface DynamicPortfolioContent {
  profile: ProfileInfo;
  skillCategories: SkillCategory[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  achievements: AchievementItem[];
}

export interface PortfolioBackupBundle {
  version: number;
  exportedAt: number;
  content: DynamicPortfolioContent;
  certLinks?: Record<string, string>;
  assets?: Array<{
    key: string;
    name: string;
    type: string;
    dataUrl: string;
    updatedAt: number;
  }>;
}

export function getAvailableProjectFilters(projects: ProjectItem[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = ['All'];

  for (const project of projects) {
    for (const tech of project.technologies) {
      if (!seen.has(tech)) {
        seen.add(tech);
        ordered.push(tech);
      }
    }
  }

  return ordered;
}

export function filterProjectsByTech(projects: ProjectItem[], selectedTech: string): ProjectItem[] {
  if (!selectedTech || selectedTech === 'All') {
    return projects;
  }

  const normalized = selectedTech.trim().toLowerCase();
  return projects.filter((project) =>
    project.technologies.some((tech) => tech.toLowerCase() === normalized)
  );
}

export function getAvailableCertIssuers(certifications: CertificationItem[]): string[] {
  const seen = new Set<string>();
  const ordered: string[] = ['All'];

  for (const cert of certifications) {
    const issuer = cert.issuer.trim();
    if (issuer && !seen.has(issuer)) {
      seen.add(issuer);
      ordered.push(issuer);
    }
  }

  return ordered;
}

export function filterCertificationsByIssuer(
  certifications: CertificationItem[],
  selectedIssuer: string
): CertificationItem[] {
  if (!selectedIssuer || selectedIssuer === 'All') {
    return certifications;
  }
  const normalized = selectedIssuer.trim().toLowerCase();
  return certifications.filter((cert) => cert.issuer.trim().toLowerCase() === normalized);
}

export function getRoleProfileById(
  roleProfiles: RoleFocusProfile[],
  roleId: string
): RoleFocusProfile | null {
  return roleProfiles.find((role) => role.id === roleId) ?? roleProfiles[0] ?? null;
}

export function isSkillCategoryMatchedForRole(
  categoryId: string,
  roleProfile: RoleFocusProfile | null
): boolean {
  if (!roleProfile || roleProfile.id === 'all') return true;
  return roleProfile.skillCategoryIds.includes(categoryId);
}

export function isProjectMatchedForRole(
  projectId: string,
  roleProfile: RoleFocusProfile | null
): boolean {
  if (!roleProfile || roleProfile.id === 'all') return true;
  return roleProfile.projectIds.includes(projectId);
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(input: ContactFormInput): {
  isValid: boolean;
  errors: ContactFormErrors;
} {
  const errors: ContactFormErrors = {};

  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim();
  const message = input.message.trim();

  if (name.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (subject.length < 3) {
    errors.subject = 'Please provide a brief subject (at least 3 characters).';
  }

  if (message.length < 10) {
    errors.message = 'Please write a message of at least 10 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildMailtoHref(recipientEmail: string, input: ContactFormInput): string {
  const cleanSubject = input.subject.trim() || 'Portfolio Inquiry';
  const bodyLines = [
    `Name: ${input.name.trim()}`,
    `Reply Email: ${input.email.trim()}`,
    '',
    input.message.trim(),
  ];

  const params = new URLSearchParams({
    subject: cleanSubject,
    body: bodyLines.join('\n'),
  });

  return `mailto:${recipientEmail}?${params.toString()}`;
}

export function sanitizeExternalUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function validateUploadFile(
  file: { name: string; type: string; size: number },
  kind: 'image' | 'pdf' | 'video'
): { valid: boolean; error?: string } {
  const maxBytes =
    kind === 'video'
      ? 500 * 1024 * 1024
      : kind === 'pdf'
        ? 15 * 1024 * 1024
        : 8 * 1024 * 1024;
  if (file.size <= 0) {
    return { valid: false, error: 'The selected file is empty.' };
  }
  if (file.size > maxBytes) {
    return {
      valid: false,
      error:
        kind === 'video'
          ? 'Video must be 500 MB or smaller.'
          : kind === 'pdf'
            ? 'PDF must be 15 MB or smaller.'
            : 'Image must be 8 MB or smaller.',
    };
  }

  const lowerName = file.name.toLowerCase();
  if (kind === 'pdf') {
    const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
    return isPdf
      ? { valid: true }
      : { valid: false, error: 'Please select a valid PDF (.pdf) file.' };
  }

  if (kind === 'video') {
    const allowedVideoTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/ogg'];
    const allowedVideoExt = ['.mp4', '.webm', '.mov', '.ogv'];
    const isVideo =
      allowedVideoTypes.includes(file.type) ||
      allowedVideoExt.some((ext) => lowerName.endsWith(ext));
    return isVideo
      ? { valid: true }
      : { valid: false, error: 'Please select an MP4, WebM, MOV, or OGV video file.' };
  }

  const allowedImageTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
  const allowedImageExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
  const isImage =
    allowedImageTypes.includes(file.type) ||
    allowedImageExt.some((ext) => lowerName.endsWith(ext));

  return isImage
    ? { valid: true }
    : { valid: false, error: 'Please select a PNG, JPG, WebP, or GIF image.' };
}

export function slugifyId(text: string): string {
  const cleaned = text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `item-${Date.now()}`;
}

export function validateCertificationInput(input: {
  title: string;
  issuer: string;
  date: string;
  focus: string;
  credentialUrl?: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (input.title.trim().length < 2) {
    errors.title = 'Enter the certificate title (at least 2 characters).';
  }
  if (input.issuer.trim().length < 2) {
    errors.issuer = 'Enter the issuing organization.';
  }
  if (input.date.trim().length < 3) {
    errors.date = 'Enter the completion date (e.g. December 2026).';
  }
  if (input.focus.trim().length < 6) {
    errors.focus = 'Add a short summary of skills or topics covered.';
  }
  if (input.credentialUrl && input.credentialUrl.trim()) {
    if (!sanitizeExternalUrl(input.credentialUrl)) {
      errors.credentialUrl = 'Enter a valid URL starting with https:// or http://.';
    }
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateProjectInput(input: {
  title: string;
  category: string;
  technologies: string[];
  summary: string;
  repoUrl?: string;
  videoUrl?: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (input.title.trim().length < 3) {
    errors.title = 'Enter a project title (at least 3 characters).';
  }
  if (input.category.trim().length < 2) {
    errors.category = 'Enter a project category.';
  }
  if (input.technologies.filter((t) => t.trim().length > 0).length === 0) {
    errors.technologies = 'Specify at least one tool or technology (e.g. SQL, Power BI).';
  }
  if (input.summary.trim().length < 10) {
    errors.summary = 'Provide a concise project summary (at least 10 characters).';
  }
  if (input.repoUrl && input.repoUrl.trim()) {
    if (!sanitizeExternalUrl(input.repoUrl)) {
      errors.repoUrl = 'Enter a valid repository URL starting with https:// or http://.';
    }
  }
  if (input.videoUrl && input.videoUrl.trim()) {
    if (!sanitizeExternalUrl(input.videoUrl)) {
      errors.videoUrl = 'Enter a valid video URL starting with https:// or http://.';
    }
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function parsePortfolioBackup(rawJson: string): {
  valid: boolean;
  error?: string;
  bundle?: PortfolioBackupBundle;
} {
  try {
    const parsed = JSON.parse(rawJson) as Partial<PortfolioBackupBundle> | null;
    if (!parsed || typeof parsed !== 'object' || !parsed.content) {
      return { valid: false, error: 'Invalid portfolio backup file format.' };
    }
    const content = parsed.content as Partial<DynamicPortfolioContent>;
    if (
      !content.profile ||
      typeof content.profile.fullName !== 'string' ||
      !Array.isArray(content.projects) ||
      !Array.isArray(content.certifications) ||
      !Array.isArray(content.skillCategories)
    ) {
      return { valid: false, error: 'Backup file is missing required portfolio sections.' };
    }
    return {
      valid: true,
      bundle: {
        version: typeof parsed.version === 'number' ? parsed.version : 1,
        exportedAt: typeof parsed.exportedAt === 'number' ? parsed.exportedAt : Date.now(),
        content: content as DynamicPortfolioContent,
        certLinks:
          parsed.certLinks && typeof parsed.certLinks === 'object' ? parsed.certLinks : undefined,
        assets: Array.isArray(parsed.assets) ? parsed.assets : undefined,
      },
    };
  } catch {
    return { valid: false, error: 'Could not parse JSON backup file.' };
  }
}

export function getInitials(fullName: string): string {
  const words = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'DA';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words
    .slice(0, 3)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export interface SchemaDiagramNode {
  id: string;
  label: string;
  keys: string;
  isFactOrCore: boolean;
}

export function getSchemaDiagramNodes(project: ProjectItem): SchemaDiagramNode[] {
  const tables = project.schemaTables ?? [];
  return tables.slice(0, 6).map((table) => {
    const cleanName = table.name.split('&')[0]?.trim() || table.name;
    const isFactOrCore = /\bfk\b/i.test(table.keys) && /order|flight|fact/i.test(cleanName);
    return {
      id: table.name,
      label: cleanName,
      keys: table.keys.split('·')[0]?.trim() || table.keys,
      isFactOrCore,
    };
  });
}

export interface ChunkByteRange {
  index: number;
  start: number;
  end: number;
}

export function calculateChunkRanges(totalSize: number, chunkSize: number): ChunkByteRange[] {
  if (!Number.isFinite(totalSize) || totalSize <= 0 || chunkSize <= 0) {
    return [];
  }
  const ranges: ChunkByteRange[] = [];
  let start = 0;
  let index = 0;
  while (start < totalSize) {
    const end = Math.min(start + chunkSize, totalSize);
    ranges.push({ index, start, end });
    start = end;
    index += 1;
  }
  return ranges;
}

export function calculateUploadProgressPercent(uploadedBytes: number, totalBytes: number): number {
  if (!Number.isFinite(totalBytes) || totalBytes <= 0) return 0;
  const pct = Math.round((uploadedBytes / totalBytes) * 100);
  return Math.max(0, Math.min(100, pct));
}


