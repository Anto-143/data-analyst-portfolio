import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';

import crypto from 'node:crypto';

interface StoredVideoRecord {
  projectId: string;
  storedFileName: string;
  originalFileName: string;
  mimeType: string;
  size: number;
  updatedAt: number;
}

interface VideoRegistry {
  videos: Record<string, StoredVideoRecord>;
  links: Record<string, string>;
}

interface PendingChunkSession {
  uploadId: string;
  projectId: string;
  originalFileName: string;
  mimeType: string;
  ext: string;
  expectedSize: number;
  receivedBytes: number;
  partFileName: string;
  createdAt: number;
}

const PORT = Number(process.env.PORT) || 3000;
const MAX_VIDEO_BYTES = 500 * 1024 * 1024;
const CHUNK_SESSION_TTL_MS = 60 * 60 * 1000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const REGISTRY_PATH = path.resolve(DATA_DIR, 'videos.json');
const pendingSessions = new Map<string, PendingChunkSession>();

const ALLOWED_VIDEO_MIMES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/ogg',
]);

const EXT_TO_MIME: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.ogv': 'video/ogg',
};

function ensureStorageDirs(): void {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readRegistry(): VideoRegistry {
  ensureStorageDirs();
  try {
    if (!fs.existsSync(REGISTRY_PATH)) {
      return { videos: {}, links: {} };
    }
    const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<VideoRegistry> | null;
    return {
      videos: parsed?.videos && typeof parsed.videos === 'object' ? parsed.videos : {},
      links: parsed?.links && typeof parsed.links === 'object' ? parsed.links : {},
    };
  } catch {
    return { videos: {}, links: {} };
  }
}

function writeRegistry(registry: VideoRegistry): void {
  ensureStorageDirs();
  fs.writeFileSync(REGISTRY_PATH, JSON.stringify(registry, null, 2), 'utf8');
}

function sanitizeProjectId(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function sanitizeOriginalFileName(rawName: string): string {
  const decodedName = (() => {
    try {
      return decodeURIComponent(rawName);
    } catch {
      return rawName;
    }
  })();
  return path.basename(decodedName).replace(/[^\w.\- ()]/g, '_') || 'walkthrough.mp4';
}

function sanitizeHttpUrl(rawUrl: string): string | null {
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

function resolveSafeUploadPath(storedFileName: string): string | null {
  const baseName = path.basename(storedFileName);
  if (!baseName || baseName !== storedFileName) {
    return null;
  }
  const fullPath = path.resolve(UPLOADS_DIR, baseName);
  if (!fullPath.startsWith(`${UPLOADS_DIR}${path.sep}`)) {
    return null;
  }
  return fullPath;
}

function inferMimeAndExtension(rawMime: string, rawFileName: string): { mime: string; ext: string } | null {
  const baseName = path.basename(rawFileName || 'walkthrough.mp4');
  const ext = path.extname(baseName).toLowerCase();
  const normalizedMime = rawMime.split(';')[0]?.trim().toLowerCase() ?? '';

  if (ALLOWED_VIDEO_MIMES.has(normalizedMime)) {
    const resolvedExt =
      EXT_TO_MIME[ext] ? ext : normalizedMime === 'video/webm' ? '.webm' : normalizedMime === 'video/quicktime' ? '.mov' : normalizedMime === 'video/ogg' ? '.ogv' : '.mp4';
    return { mime: normalizedMime, ext: resolvedExt };
  }

  if (ext && EXT_TO_MIME[ext]) {
    return { mime: EXT_TO_MIME[ext], ext };
  }

  return null;
}

function cleanupExpiredSessions(): void {
  const cutoff = Date.now() - CHUNK_SESSION_TTL_MS;
  for (const [id, session] of pendingSessions.entries()) {
    if (session.createdAt < cutoff) {
      const partPath = resolveSafeUploadPath(session.partFileName);
      if (partPath && fs.existsSync(partPath)) {
        try {
          fs.unlinkSync(partPath);
        } catch {
          // Ignore stale cleanup failure
        }
      }
      pendingSessions.delete(id);
    }
  }
}

function removePreviousVideo(registry: VideoRegistry, projectId: string): void {
  const previous = registry.videos[projectId];
  if (previous) {
    const prevPath = resolveSafeUploadPath(previous.storedFileName);
    if (prevPath && fs.existsSync(prevPath)) {
      try {
        fs.unlinkSync(prevPath);
      } catch {
        // Ignore cleanup failure for previous file
      }
    }
  }
}

function toClientVideoPayload(record: StoredVideoRecord) {
  return {
    projectId: record.projectId,
    fileName: record.originalFileName,
    mimeType: record.mimeType,
    size: record.size,
    streamUrl: `/api/projects/${encodeURIComponent(record.projectId)}/video/stream?v=${record.updatedAt}`,
    updatedAt: record.updatedAt,
  };
}

async function startServer() {
  ensureStorageDirs();

  const app = express();
  app.disable('x-powered-by');

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // List persisted project videos & external video links
  app.get('/api/projects/videos', (_req: Request, res: Response) => {
    const registry = readRegistry();
    const videos: Record<string, ReturnType<typeof toClientVideoPayload>> = {};

    for (const [projectId, record] of Object.entries(registry.videos)) {
      const safePath = resolveSafeUploadPath(record.storedFileName);
      if (safePath && fs.existsSync(safePath)) {
        videos[projectId] = toClientVideoPayload(record);
      }
    }

    res.json({ videos, links: registry.links });
  });

  // Single-request upload (for videos up to ~25 MB)
  app.post(
    '/api/projects/:projectId/video',
    express.raw({ type: '*/*', limit: '25mb' }),
    (req: Request, res: Response) => {
      const projectId = sanitizeProjectId(
        typeof req.params.projectId === 'string' ? req.params.projectId : undefined
      );
      if (!projectId) {
        res.status(400).json({ error: 'Invalid project identifier.' });
        return;
      }

      const bodyBuffer = Buffer.isBuffer(req.body) ? req.body : null;
      if (!bodyBuffer || bodyBuffer.length === 0) {
        res.status(400).json({ error: 'No video file data received.' });
        return;
      }
      if (bodyBuffer.length > MAX_VIDEO_BYTES) {
        res.status(413).json({ error: 'Video must be 500 MB or smaller.' });
        return;
      }

      const cleanOriginalName = sanitizeOriginalFileName(req.header('x-file-name') ?? 'walkthrough.mp4');
      const mimeInfo = inferMimeAndExtension(req.header('content-type') ?? '', cleanOriginalName);
      if (!mimeInfo) {
        res.status(400).json({ error: 'Please upload an MP4, WebM, MOV, or OGV video file.' });
        return;
      }

      const registry = readRegistry();
      removePreviousVideo(registry, projectId);

      const now = Date.now();
      const storedFileName = `${projectId}-${now}${mimeInfo.ext}`;
      const destPath = resolveSafeUploadPath(storedFileName);
      if (!destPath) {
        res.status(400).json({ error: 'Invalid destination path.' });
        return;
      }

      fs.writeFileSync(destPath, bodyBuffer);

      const record: StoredVideoRecord = {
        projectId,
        storedFileName,
        originalFileName: cleanOriginalName,
        mimeType: mimeInfo.mime,
        size: bodyBuffer.length,
        updatedAt: now,
      };
      registry.videos[projectId] = record;
      writeRegistry(registry);

      res.status(201).json(toClientVideoPayload(record));
    }
  );

  // Chunked upload Step 1: initialize session (supports up to 500 MB cleanly without proxy body limits)
  app.post('/api/projects/:projectId/video/upload-init', express.json(), (req: Request, res: Response) => {
    cleanupExpiredSessions();
    const projectId = sanitizeProjectId(
      typeof req.params.projectId === 'string' ? req.params.projectId : undefined
    );
    if (!projectId) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }

    const body = req.body as { fileName?: unknown; mimeType?: unknown; totalSize?: unknown } | undefined;
    const rawName = typeof body?.fileName === 'string' ? body.fileName : 'walkthrough.mp4';
    const rawMime = typeof body?.mimeType === 'string' ? body.mimeType : '';
    const totalSize = typeof body?.totalSize === 'number' ? body.totalSize : 0;

    if (!Number.isFinite(totalSize) || totalSize <= 0) {
      res.status(400).json({ error: 'The selected video file is empty.' });
      return;
    }
    if (totalSize > MAX_VIDEO_BYTES) {
      res.status(413).json({ error: 'Video must be 500 MB or smaller.' });
      return;
    }

    const cleanOriginalName = sanitizeOriginalFileName(rawName);
    const mimeInfo = inferMimeAndExtension(rawMime, cleanOriginalName);
    if (!mimeInfo) {
      res.status(400).json({ error: 'Please upload an MP4, WebM, MOV, or OGV video file.' });
      return;
    }

    const uploadId = crypto.randomUUID();
    const partFileName = `${projectId}-${uploadId}.part`;
    const partPath = resolveSafeUploadPath(partFileName);
    if (!partPath) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.writeFileSync(partPath, Buffer.alloc(0));

    pendingSessions.set(uploadId, {
      uploadId,
      projectId,
      originalFileName: cleanOriginalName,
      mimeType: mimeInfo.mime,
      ext: mimeInfo.ext,
      expectedSize: totalSize,
      receivedBytes: 0,
      partFileName,
      createdAt: Date.now(),
    });

    res.status(201).json({ uploadId });
  });

  // Chunked upload Step 2: append raw binary chunk directly to disk
  app.post(
    '/api/projects/:projectId/video/upload-chunk',
    express.raw({ type: '*/*', limit: '10mb' }),
    async (req: Request, res: Response) => {
      const projectId = sanitizeProjectId(
        typeof req.params.projectId === 'string' ? req.params.projectId : undefined
      );
      const uploadId = req.header('x-upload-id')?.trim();
      const chunkBuffer = Buffer.isBuffer(req.body) ? req.body : null;

      if (!projectId || !uploadId || !chunkBuffer || chunkBuffer.length === 0) {
        res.status(400).json({ error: 'Invalid video chunk payload.' });
        return;
      }

      const session = pendingSessions.get(uploadId);
      if (!session || session.projectId !== projectId) {
        res.status(404).json({ error: 'Upload session expired or not found.' });
        return;
      }

      if (session.receivedBytes + chunkBuffer.length > MAX_VIDEO_BYTES) {
        res.status(413).json({ error: 'Video exceeds the 500 MB upload limit.' });
        return;
      }

      const partPath = resolveSafeUploadPath(session.partFileName);
      if (!partPath) {
        res.status(400).json({ error: 'Invalid chunk file path.' });
        return;
      }

      await fs.promises.appendFile(partPath, chunkBuffer);
      session.receivedBytes += chunkBuffer.length;

      res.json({ ok: true, receivedBytes: session.receivedBytes });
    }
  );

  // Chunked upload Step 3: finalize upload and register video
  app.post('/api/projects/:projectId/video/upload-complete', express.json(), (req: Request, res: Response) => {
    const projectId = sanitizeProjectId(
      typeof req.params.projectId === 'string' ? req.params.projectId : undefined
    );
    const body = req.body as { uploadId?: unknown } | undefined;
    const uploadId = typeof body?.uploadId === 'string' ? body.uploadId.trim() : '';

    if (!projectId || !uploadId) {
      res.status(400).json({ error: 'Missing upload completion identifier.' });
      return;
    }

    const session = pendingSessions.get(uploadId);
    if (!session || session.projectId !== projectId) {
      res.status(404).json({ error: 'Upload session not found.' });
      return;
    }

    const partPath = resolveSafeUploadPath(session.partFileName);
    if (!partPath || !fs.existsSync(partPath)) {
      pendingSessions.delete(uploadId);
      res.status(404).json({ error: 'Uploaded video data missing on server.' });
      return;
    }

    const stat = fs.statSync(partPath);
    if (stat.size <= 0 || stat.size > MAX_VIDEO_BYTES) {
      try {
        fs.unlinkSync(partPath);
      } catch {
        // Ignore cleanup failure
      }
      pendingSessions.delete(uploadId);
      res.status(400).json({ error: 'Uploaded file size is invalid.' });
      return;
    }

    const registry = readRegistry();
    removePreviousVideo(registry, projectId);

    const now = Date.now();
    const storedFileName = `${projectId}-${now}${session.ext}`;
    const finalPath = resolveSafeUploadPath(storedFileName);
    if (!finalPath) {
      res.status(400).json({ error: 'Invalid destination file path.' });
      return;
    }

    fs.renameSync(partPath, finalPath);
    pendingSessions.delete(uploadId);

    const record: StoredVideoRecord = {
      projectId,
      storedFileName,
      originalFileName: session.originalFileName,
      mimeType: session.mimeType,
      size: stat.size,
      updatedAt: now,
    };
    registry.videos[projectId] = record;
    writeRegistry(registry);

    res.status(201).json(toClientVideoPayload(record));
  });

  // Stream project video with HTTP Range (206 Partial Content) support for seamless scrub & scroll autoplay
  app.get('/api/projects/:projectId/video/stream', (req: Request, res: Response) => {
    const projectId = sanitizeProjectId(
      typeof req.params.projectId === 'string' ? req.params.projectId : undefined
    );
    if (!projectId) {
      res.status(400).end();
      return;
    }

    const registry = readRegistry();
    const record = registry.videos[projectId];
    if (!record) {
      res.status(404).end();
      return;
    }

    const filePath = resolveSafeUploadPath(record.storedFileName);
    if (!filePath || !fs.existsSync(filePath)) {
      res.status(404).end();
      return;
    }

    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const rangeHeader = req.headers.range;

    if (rangeHeader) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(rangeHeader);
      if (!match) {
        res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
        return;
      }

      const start = Number(match[1]);
      const requestedEnd = match[2] ? Number(match[2]) : totalSize - 1;
      const end = Math.min(requestedEnd, totalSize - 1);

      if (start >= totalSize || start > end) {
        res.status(416).setHeader('Content-Range', `bytes */${totalSize}`).end();
        return;
      }

      const chunkSize = end - start + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': record.mimeType,
        'Cache-Control': 'public, max-age=3600',
      });

      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Accept-Ranges': 'bytes',
      'Content-Length': totalSize,
      'Content-Type': record.mimeType,
      'Cache-Control': 'public, max-age=3600',
    });
    fs.createReadStream(filePath).pipe(res);
  });

  // Delete uploaded video for a project
  app.delete('/api/projects/:projectId/video', (req: Request, res: Response) => {
    const projectId = sanitizeProjectId(
      typeof req.params.projectId === 'string' ? req.params.projectId : undefined
    );
    if (!projectId) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }

    const registry = readRegistry();
    const record = registry.videos[projectId];
    if (record) {
      const filePath = resolveSafeUploadPath(record.storedFileName);
      if (filePath && fs.existsSync(filePath)) {
        try {
          fs.unlinkSync(filePath);
        } catch {
          // Ignore file unlink errors
        }
      }
      delete registry.videos[projectId];
      writeRegistry(registry);
    }

    res.json({ ok: true });
  });

  // Save or clear external LinkedIn / walkthrough video URL
  app.put('/api/projects/:projectId/video-link', express.json(), (req: Request, res: Response) => {
    const projectId = sanitizeProjectId(
      typeof req.params.projectId === 'string' ? req.params.projectId : undefined
    );
    if (!projectId) {
      res.status(400).json({ error: 'Invalid project identifier.' });
      return;
    }

    const body = req.body as { videoUrl?: unknown } | undefined;
    const rawUrl = typeof body?.videoUrl === 'string' ? body.videoUrl.trim() : '';

    const registry = readRegistry();
    if (!rawUrl) {
      delete registry.links[projectId];
      writeRegistry(registry);
      res.json({ projectId, videoUrl: '' });
      return;
    }

    const safeUrl = sanitizeHttpUrl(rawUrl);
    if (!safeUrl) {
      res.status(400).json({ error: 'Enter a valid http:// or https:// URL.' });
      return;
    }

    registry.links[projectId] = safeUrl;
    writeRegistry(registry);
    res.json({ projectId, videoUrl: safeUrl });
  });

  // Frontend middleware (Vite in dev, dist/ static assets in production)
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
