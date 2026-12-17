import type { StoredAsset } from './assetStorage';

// Automatically picks up any portfolio assets added under src/assets/portfolio/
// Naming convention:
// - profile.* -> default profile portrait
// - cert-<certId>.* -> default certificate image for matching certificate ID
// - video-<projectId>.* -> default walkthrough video for matching project ID
// - resume*.pdf -> default resume PDF
const bundledImageModules = import.meta.glob(
  '/src/assets/portfolio/*.{png,jpg,jpeg,webp,PNG,JPG,JPEG,WEBP}',
  {
    eager: true,
    import: 'default',
  }
) as Record<string, string>;

const bundledVideoModules = import.meta.glob(
  '/src/assets/portfolio/*.{mp4,webm,mov,MP4,WEBM,MOV}',
  {
    eager: true,
    import: 'default',
  }
) as Record<string, string>;

const bundledPdfModules = import.meta.glob('/src/assets/portfolio/*.{pdf,PDF}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

export function getBundledProfilePhotoUrl(): string | null {
  for (const [path, url] of Object.entries(bundledImageModules)) {
    const filename = path.split('/').pop()?.toLowerCase() ?? '';
    if (filename.startsWith('profile.')) {
      return url;
    }
  }
  return null;
}

export function getBundledCertImages(): Record<string, StoredAsset> {
  const result: Record<string, StoredAsset> = {};
  for (const [path, url] of Object.entries(bundledImageModules)) {
    const filename = path.split('/').pop() ?? '';
    const lower = filename.toLowerCase();
    if (lower.startsWith('cert-')) {
      const certId = filename.replace(/\.[^.]+$/, '');
      result[certId] = {
        key: `cert-img:${certId}`,
        name: filename,
        type: 'image/png',
        dataUrl: url,
        updatedAt: 0,
      };
    }
  }
  return result;
}

export function getBundledProjectVideos(): Record<string, StoredAsset> {
  const result: Record<string, StoredAsset> = {};
  for (const [path, url] of Object.entries(bundledVideoModules)) {
    const filename = path.split('/').pop() ?? '';
    const lower = filename.toLowerCase();
    if (lower.startsWith('video-')) {
      const projectId = filename.replace(/^video-/i, '').replace(/\.[^.]+$/, '');
      const ext = lower.split('.').pop();
      result[projectId] = {
        key: `project-vid:${projectId}:bundled`,
        name: filename,
        type: ext === 'webm' ? 'video/webm' : ext === 'mov' ? 'video/quicktime' : 'video/mp4',
        dataUrl: url,
        updatedAt: 0,
      };
    }
  }
  return result;
}

export function getBundledResumeAsset(): StoredAsset | null {
  for (const [path, url] of Object.entries(bundledPdfModules)) {
    const filename = path.split('/').pop() ?? '';
    if (filename.toLowerCase().startsWith('resume')) {
      return {
        key: 'resume-pdf',
        name: filename,
        type: 'application/pdf',
        dataUrl: url,
        updatedAt: 0,
      };
    }
  }
  return null;
}
