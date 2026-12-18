import type { StoredAsset } from './assetStorage';
import { calculateChunkRanges, calculateUploadProgressPercent } from './portfolioLogic';

export const VIDEO_CHUNK_SIZE_BYTES = 4 * 1024 * 1024;

export interface ServerProjectVideo {
  projectId: string;
  fileName: string;
  mimeType: string;
  size: number;
  streamUrl: string;
  updatedAt: number;
}

export interface ServerVideosResponse {
  videos: Record<string, ServerProjectVideo>;
  links: Record<string, string>;
}

export function serverVideoToStoredAsset(video: ServerProjectVideo): StoredAsset {
  return {
    key: `project-vid:${video.projectId}:server`,
    name: video.fileName,
    type: video.mimeType,
    dataUrl: video.streamUrl,
    updatedAt: video.updatedAt,
  };
}

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const errBody = (await res.json()) as { error?: string };
    if (errBody?.error) return errBody.error;
  } catch {
    // Ignore parse failure
  }
  return fallback;
}

export async function fetchServerProjectVideos(): Promise<ServerVideosResponse | null> {
  try {
    const res = await fetch('/api/projects/videos', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = (await res.json()) as Partial<ServerVideosResponse>;
    return {
      videos: data?.videos && typeof data.videos === 'object' ? data.videos : {},
      links: data?.links && typeof data.links === 'object' ? data.links : {},
    };
  } catch {
    return null;
  }
}

export async function uploadProjectVideoToServer(
  projectId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<ServerProjectVideo> {
  const encodedProjectId = encodeURIComponent(projectId);

  if (file.size <= VIDEO_CHUNK_SIZE_BYTES) {
    onProgress?.(10);
    const res = await fetch(`/api/projects/${encodedProjectId}/video`, {
      method: 'POST',
      headers: {
        'Content-Type': file.type || 'video/mp4',
        'X-File-Name': encodeURIComponent(file.name),
      },
      body: file,
    });

    if (!res.ok) {
      throw new Error(await readErrorMessage(res, 'Video upload failed on server.'));
    }

    onProgress?.(100);
    return (await res.json()) as ServerProjectVideo;
  }

  onProgress?.(1);

  const initRes = await fetch(`/api/projects/${encodedProjectId}/video/upload-init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type || 'video/mp4',
      totalSize: file.size,
    }),
  });

  if (!initRes.ok) {
    throw new Error(await readErrorMessage(initRes, 'Unable to start chunked video upload.'));
  }

  const { uploadId } = (await initRes.json()) as { uploadId: string };
  const chunks = calculateChunkRanges(file.size, VIDEO_CHUNK_SIZE_BYTES);

  for (const chunk of chunks) {
    const slice = file.slice(chunk.start, chunk.end);
    const chunkRes = await fetch(`/api/projects/${encodedProjectId}/video/upload-chunk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/octet-stream',
        'X-Upload-Id': uploadId,
        'X-Chunk-Index': String(chunk.index),
      },
      body: slice,
    });

    if (!chunkRes.ok) {
      throw new Error(
        await readErrorMessage(chunkRes, `Chunk ${chunk.index + 1} failed during upload.`)
      );
    }

    onProgress?.(calculateUploadProgressPercent(chunk.end, file.size));
  }

  const completeRes = await fetch(`/api/projects/${encodedProjectId}/video/upload-complete`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ uploadId }),
  });

  if (!completeRes.ok) {
    throw new Error(await readErrorMessage(completeRes, 'Failed to finalize uploaded video.'));
  }

  onProgress?.(100);
  return (await completeRes.json()) as ServerProjectVideo;
}

export async function deleteProjectVideoFromServer(projectId: string): Promise<void> {
  try {
    await fetch(`/api/projects/${encodeURIComponent(projectId)}/video`, {
      method: 'DELETE',
    });
  } catch {
    // Ignore transient network errors on delete
  }
}

export async function saveProjectVideoLinkToServer(
  projectId: string,
  videoUrl: string
): Promise<void> {
  try {
    await fetch(`/api/projects/${encodeURIComponent(projectId)}/video-link`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ videoUrl }),
    });
  } catch {
    // Ignore transient errors; localStorage retains user entry
  }
}
