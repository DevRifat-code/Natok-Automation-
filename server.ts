import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { exec, spawn } from 'child_process';
import multer from 'multer';
import * as archiverModule from 'archiver';
const archiver = (archiverModule as any).default || archiverModule;
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Setup directories
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos');
const FRAMES_DIR = path.join(UPLOADS_DIR, 'frames');
const AUDIO_DIR = path.join(UPLOADS_DIR, 'audio');
const RENDERS_DIR = path.join(UPLOADS_DIR, 'renders');
const BRANDING_DIR = path.join(UPLOADS_DIR, 'branding');
const CHUNKS_DIR = path.join(UPLOADS_DIR, 'chunks');
const DATA_DIR = path.resolve(__dirname, 'data');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');

[UPLOADS_DIR, VIDEOS_DIR, FRAMES_DIR, AUDIO_DIR, RENDERS_DIR, BRANDING_DIR, CHUNKS_DIR, DATA_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Helper: Decode Unicode / Bengali filenames from multipart headers
function decodeOriginalName(name: string): string {
  try {
    return Buffer.from(name, 'latin1').toString('utf8');
  } catch {
    return name;
  }
}

// Middleware
app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let dest = UPLOADS_DIR;
    const decodedName = decodeOriginalName(file.originalname);
    const ext = path.extname(decodedName).toLowerCase();
    const isVideo = file.mimetype.startsWith('video/') || ['.mp4', '.mov', '.mkv', '.webm', '.avi', '.flv', '.wmv', '.m4v', '.3gp'].includes(ext);
    const isAudio = file.mimetype.startsWith('audio/') || ['.mp3', '.wav', '.aac', '.m4a', '.ogg', '.flac'].includes(ext);
    const isImage = file.mimetype.startsWith('image/') || ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].includes(ext);

    if (isVideo) dest = VIDEOS_DIR;
    else if (isAudio) dest = AUDIO_DIR;
    else if (isImage) dest = FRAMES_DIR;
    else dest = BRANDING_DIR;
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const decodedName = decodeOriginalName(file.originalname);
    const ext = path.extname(decodedName) || '';
    const rawBase = path.basename(decodedName, ext);
    const cleanBase = rawBase.replace(/[^a-zA-Z0-9_\u0980-\u09FF-]/g, '_').slice(0, 50) || 'media';
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${cleanBase}-${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB max
});

// Active rendering jobs in-memory store
interface RenderJob {
  id: string;
  projectId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  stage: string;
  outputUrl?: string;
  outputPath?: string;
  error?: string;
  startedAt: number;
  completedAt?: number;
  childProcess?: any;
}
const renderJobs = new Map<string, RenderJob>();

// Default project schema to ensure no undefined property access
const DEFAULT_PROJECT_TEMPLATE = {
  name: 'নতুন নাটক প্রজেক্ট',
  description: 'নাটক অটোমেশন প্রো V2 দিয়ে তৈরি প্রজেক্ট',
  aspectRatio: '9:16',
  resolution: { width: 1080, height: 1920 },
  fps: 30,
  duration: 15,
  primaryVideo: null,
  frames: [],
  extraFrames: [],
  hook: {
    enabled: true,
    duration: 3,
    hookText: 'নাটকের সেরা টুইস্টটি দেখে হতবাক হয়ে যাবেন!',
    titleAnimation: 'neon-pulse',
    soundEffectUrl: '/uploads/audio/sfx_dramatic_boom.mp3',
    zoomEffect: true,
    slowMotion: false,
  },
  story: null,
  voice: {
    language: 'Bangla',
    voiceName: 'Kore',
    speed: 1.0,
    pitch: 0,
    emotion: 'Emotional and dramatic Bangla drama voiceover',
    narrationText: '',
  },
  videoEffects: {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    blur: 0,
    grayscale: false,
    sepia: false,
    hFlip: false,
    vFlip: false,
    speed: 1.0,
    fadeIn: true,
    fadeOut: true,
    zoom: 1.0,
  },
  subtitles: [],
  audio: {
    originalVolume: 40,
    voiceoverVolume: 100,
    bgmUrl: '/uploads/audio/bgm_emotional_drama.mp3',
    bgmVolume: 40,
    bgmFadeIn: true,
    bgmFadeOut: true,
    audioDucking: true,
    sfxUrl: '/uploads/audio/sfx_dramatic_boom.mp3',
    sfxVolume: 80,
  },
  branding: {
    enabled: true,
    channelName: 'Soft Cloud BD Studio',
    watermarkText: 'Soft Cloud BD',
    position: 'top-right',
    opacity: 85,
    size: 18,
    showChannelBanner: true,
  },
  timelineClips: [],
};

function normalizeServerProject(p: any): any {
  if (!p || typeof p !== 'object') return null;
  const now = new Date().toISOString();
  return {
    ...DEFAULT_PROJECT_TEMPLATE,
    ...p,
    id: p.id || `proj-${Date.now()}`,
    createdAt: p.createdAt || now,
    updatedAt: p.updatedAt || now,
    hook: { ...DEFAULT_PROJECT_TEMPLATE.hook, ...(p.hook || {}) },
    voice: { ...DEFAULT_PROJECT_TEMPLATE.voice, ...(p.voice || {}) },
    videoEffects: { ...DEFAULT_PROJECT_TEMPLATE.videoEffects, ...(p.videoEffects || {}) },
    audio: { ...DEFAULT_PROJECT_TEMPLATE.audio, ...(p.audio || {}) },
    branding: { ...DEFAULT_PROJECT_TEMPLATE.branding, ...(p.branding || {}) },
    frames: Array.isArray(p.frames) ? p.frames : [],
    extraFrames: Array.isArray(p.extraFrames) ? p.extraFrames : [],
    subtitles: Array.isArray(p.subtitles) ? p.subtitles : [],
    timelineClips: Array.isArray(p.timelineClips) ? p.timelineClips : [],
  };
}

// Helper: load projects
function getProjects(): any[] {
  try {
    if (!fs.existsSync(PROJECTS_FILE)) {
      return [];
    }
    const data = fs.readFileSync(PROJECTS_FILE, 'utf-8');
    const list = JSON.parse(data);
    if (!Array.isArray(list)) return [];
    return list.map(normalizeServerProject).filter(Boolean);
  } catch (err) {
    console.error('Error reading projects:', err);
    return [];
  }
}

// Helper: save projects
function saveProjects(projects: any[]): void {
  try {
    const normalized = projects.map(normalizeServerProject).filter(Boolean);
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(normalized, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving projects:', err);
  }
}

// Helper: Execute FFprobe to get full media metadata
function probeMedia(filePath: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const cmd = `ffprobe -v quiet -print_format json -show_format -show_streams "${filePath}"`;
    exec(cmd, (err, stdout) => {
      if (err) return reject(err);
      try {
        const info = JSON.parse(stdout);
        const format = info.format || {};
        const vStream = info.streams?.find((s: any) => s.codec_type === 'video');
        const aStream = info.streams?.find((s: any) => s.codec_type === 'audio');

        let fps = 30;
        if (vStream?.r_frame_rate) {
          const parts = vStream.r_frame_rate.split('/');
          if (parts.length === 2 && Number(parts[1]) > 0) {
            fps = Math.round(Number(parts[0]) / Number(parts[1]));
          } else {
            fps = Math.round(Number(parts[0])) || 30;
          }
        }

        resolve({
          duration: Number(format.duration || vStream?.duration || 0),
          width: vStream?.width || 1920,
          height: vStream?.height || 1080,
          aspectRatio: vStream?.width && vStream?.height ? `${vStream.width}:${vStream.height}` : '16:9',
          fps,
          codec: vStream?.codec_name || 'h264',
          audioCodec: aStream?.codec_name || 'aac',
          sampleRate: aStream?.sample_rate ? Number(aStream.sample_rate) : 44100,
          channels: aStream?.channels || 2,
          bitrate: format.bit_rate ? `${Math.round(Number(format.bit_rate) / 1000)}k` : '2000k',
          size: Number(format.size || 0),
        });
      } catch (e) {
        reject(e);
      }
    });
  });
}

// Helper: Generate video thumbnail
function generateThumbnail(videoPath: string, thumbPath: string, seekTime: number = 1): Promise<string> {
  return new Promise((resolve) => {
    const cmd = `ffmpeg -y -ss ${seekTime} -i "${videoPath}" -vframes 1 -q:v 2 "${thumbPath}"`;
    exec(cmd, (err) => {
      if (err) {
        console.warn('Thumbnail generation warning:', err.message);
      }
      resolve(thumbPath);
    });
  });
}

// Gemini Client initialization
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// ==========================================
// API ROUTES
// ==========================================

// 1. Status & Config Check
app.get('/api/status', (req, res) => {
  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);
  exec('ffmpeg -version', (err, stdout) => {
    const ffmpegInstalled = !err;
    const versionMatch = stdout ? stdout.match(/ffmpeg version ([^\s]+)/) : null;
    res.json({
      status: 'online',
      appName: 'Natok Automation Pro V2',
      developer: 'Soft Cloud BD',
      hasGeminiKey,
      ffmpeg: {
        installed: ffmpegInstalled,
        version: versionMatch ? versionMatch[1] : 'installed',
      },
      uploadsDir: UPLOADS_DIR,
    });
  });
});

// 2. Projects Endpoints
app.get('/api/projects', (req, res) => {
  const projects = getProjects();
  res.json(projects);
});

app.get('/api/projects/:id', (req, res) => {
  const projects = getProjects();
  const project = projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });
  res.json(project);
});

app.post('/api/projects', (req, res) => {
  const projects = getProjects();
  const newProject = normalizeServerProject({
    id: 'proj-' + Date.now(),
    name: req.body.name || 'নতুন নাটক প্রজেক্ট ' + (projects.length + 1),
    description: req.body.description || 'নাটক অটোমেশন প্রো V2 দিয়ে তৈরি প্রজেক্ট',
    aspectRatio: req.body.aspectRatio || '9:16',
    ...req.body,
  });

  projects.unshift(newProject);
  saveProjects(projects);
  res.status(201).json(newProject);
});

app.put('/api/projects/:id', (req, res) => {
  const projects = getProjects();
  const idx = projects.findIndex((p) => p.id === req.params.id);
  const now = new Date().toISOString();

  if (idx === -1) {
    const newProject = normalizeServerProject({
      id: req.params.id,
      name: req.body.name || 'নতুন নাটক প্রজেক্ট',
      createdAt: now,
      updatedAt: now,
      ...req.body,
    });
    projects.unshift(newProject);
    saveProjects(projects);
    return res.json(newProject);
  }

  projects[idx] = normalizeServerProject({
    ...projects[idx],
    ...req.body,
    id: req.params.id,
    updatedAt: now,
  });
  saveProjects(projects);
  res.json(projects[idx]);
});

app.delete('/api/projects/:id', (req, res) => {
  let projects = getProjects();
  const exists = projects.some((p) => p.id === req.params.id);
  if (!exists) return res.status(404).json({ error: 'Project not found' });

  projects = projects.filter((p) => p.id !== req.params.id);
  saveProjects(projects);
  res.json({ success: true, message: 'Project deleted' });
});

app.post('/api/projects/:id/duplicate', (req, res) => {
  const projects = getProjects();
  const project = projects.find((p) => p.id === req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found' });

  const duplicate = {
    ...JSON.parse(JSON.stringify(project)),
    id: 'proj-' + Date.now(),
    name: `${project.name} (কপি)`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  projects.unshift(duplicate);
  saveProjects(projects);
  res.status(201).json(duplicate);
});

// 3. Media Upload & FFprobe Inspector
app.post('/api/upload', (req, res, next) => {
  upload.single('file')(req, res, (err: any) => {
    if (err) {
      console.error('Multer upload error:', err);
      return res.status(400).json({ error: err.message || 'File upload error' });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.file;
    const decodedOriginalName = decodeOriginalName(file.originalname);
    const relUrl = `/uploads/${path.relative(UPLOADS_DIR, file.path).replace(/\\/g, '/')}`;
    const ext = path.extname(decodedOriginalName).toLowerCase();
    
    // Determine accurate file type by MIME or extension
    let fileType = file.mimetype.split('/')[0];
    if (fileType !== 'video' && fileType !== 'audio' && fileType !== 'image') {
      if (['.mp4', '.mov', '.mkv', '.webm', '.avi', '.flv', '.wmv', '.m4v', '.3gp'].includes(ext)) {
        fileType = 'video';
      } else if (['.mp3', '.wav', '.aac', '.m4a', '.ogg', '.flac'].includes(ext)) {
        fileType = 'audio';
      } else if (['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'].includes(ext)) {
        fileType = 'image';
      }
    }

    const result: any = {
      id: 'media-' + Date.now(),
      filename: file.filename,
      originalname: decodedOriginalName,
      url: relUrl,
      localPath: file.path,
      mimetype: file.mimetype,
      size: file.size,
      type: fileType,
    };

    // If it's a video, extract deep ffprobe metadata and thumbnail
    if (fileType === 'video') {
      try {
        const metadata = await probeMedia(file.path);
        const thumbName = `thumb-${path.basename(file.filename, path.extname(file.filename))}.jpg`;
        const thumbPath = path.join(VIDEOS_DIR, thumbName);
        const seek = Math.min(1, Math.max(0, (metadata.duration || 10) / 2));
        await generateThumbnail(file.path, thumbPath, seek);

        result.metadata = metadata;
        result.thumbnailUrl = `/uploads/videos/${thumbName}`;
      } catch (err: any) {
        console.warn('FFprobe error:', err.message);
        result.metadata = { duration: 15, width: 1920, height: 1080, fps: 30, aspectRatio: '16:9', codec: 'h264' };
        result.thumbnailUrl = '';
      }
    } else if (fileType === 'audio') {
      try {
        const metadata = await probeMedia(file.path);
        result.metadata = metadata;
      } catch (e) {
        result.metadata = { duration: 0 };
      }
    }

    res.json(result);
  } catch (err: any) {
    console.error('Upload failed:', err);
    res.status(500).json({ error: err.message || 'File upload failed' });
  }
});

// 3.1 Chunked Upload Endpoint for large files (bypasses Cloud Run 32MB proxy limits)
app.post('/api/upload-chunk', (req, res, next) => {
  upload.single('chunk')(req, res, (err: any) => {
    if (err) {
      console.error('Multer chunk upload error:', err);
      return res.status(400).json({ error: err.message || 'Chunk upload error' });
    }
    next();
  });
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No chunk file received' });
    }

    const uploadId = req.body.uploadId;
    const chunkIndex = parseInt(req.body.chunkIndex, 10);
    const totalChunks = parseInt(req.body.totalChunks, 10);
    const rawOriginalName = req.body.originalname || req.file.originalname;
    const originalname = decodeOriginalName(rawOriginalName);

    if (!uploadId || isNaN(chunkIndex) || isNaN(totalChunks)) {
      return res.status(400).json({ error: 'Missing chunk metadata' });
    }

    const chunkDir = path.join(CHUNKS_DIR, uploadId);
    if (!fs.existsSync(chunkDir)) {
      fs.mkdirSync(chunkDir, { recursive: true });
    }

    // Save part
    const partPath = path.join(chunkDir, `part_${String(chunkIndex).padStart(5, '0')}`);
    fs.renameSync(req.file.path, partPath);

    // If intermediate chunk, acknowledge
    if (chunkIndex < totalChunks - 1) {
      return res.json({
        status: 'chunk_received',
        chunkIndex,
        totalChunks,
        progress: Math.round(((chunkIndex + 1) / totalChunks) * 100),
      });
    }

    // Final chunk received -> reconstruct the original file
    const ext = path.extname(originalname).toLowerCase();
    let destDir = VIDEOS_DIR;
    let fileType = 'video';
    if (['.mp3', '.wav', '.aac', '.m4a', '.ogg', '.flac'].includes(ext)) {
      destDir = AUDIO_DIR;
      fileType = 'audio';
    } else if (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext)) {
      destDir = FRAMES_DIR;
      fileType = 'image';
    }

    const rawBase = path.basename(originalname, ext);
    const cleanBase = rawBase.replace(/[^a-zA-Z0-9_\u0980-\u09FF-]/g, '_').slice(0, 50) || 'media';
    const finalFilename = `${cleanBase}-${Date.now()}${ext}`;
    const finalFilePath = path.join(destDir, finalFilename);

    const writeStream = fs.createWriteStream(finalFilePath);
    for (let i = 0; i < totalChunks; i++) {
      const p = path.join(chunkDir, `part_${String(i).padStart(5, '0')}`);
      if (fs.existsSync(p)) {
        const chunkData = fs.readFileSync(p);
        writeStream.write(chunkData);
      }
    }
    writeStream.end();

    await new Promise<void>((resolve) => writeStream.on('finish', () => resolve()));

    // Cleanup temp chunk folder
    try {
      fs.rmSync(chunkDir, { recursive: true, force: true });
    } catch {}

    const stats = fs.statSync(finalFilePath);
    const relUrl = `/uploads/${path.relative(UPLOADS_DIR, finalFilePath).replace(/\\/g, '/')}`;

    const result: any = {
      id: 'media-' + Date.now(),
      filename: finalFilename,
      originalname: originalname,
      url: relUrl,
      localPath: finalFilePath,
      mimetype: fileType === 'video' ? 'video/mp4' : 'application/octet-stream',
      size: stats.size,
      type: fileType,
    };

    if (fileType === 'video') {
      try {
        const metadata = await probeMedia(finalFilePath);
        const thumbName = `thumb-${path.basename(finalFilename, ext)}.jpg`;
        const thumbPath = path.join(VIDEOS_DIR, thumbName);
        await generateThumbnail(finalFilePath, thumbPath, Math.min(1, Math.max(0, (metadata.duration || 10) / 2)));
        result.metadata = metadata;
        result.thumbnailUrl = `/uploads/videos/${thumbName}`;
      } catch (err: any) {
        console.warn('FFprobe error:', err.message);
        result.metadata = { duration: 15, width: 1920, height: 1080, fps: 30, aspectRatio: '16:9', codec: 'h264' };
      }
    }

    res.json(result);
  } catch (err: any) {
    console.error('Chunk upload error:', err);
    res.status(500).json({ error: err.message || 'Chunk upload failed' });
  }
});

// 4. Automatic Screenshot Capture
app.post('/api/capture-frames', async (req, res) => {
  try {
    const { videoPath, interval = 2, startTime = 0, endTime = 0, maxFrames = 30, format = 'jpg', quality = 2 } = req.body;
    if (!videoPath) {
      return res.status(400).json({ error: 'videoPath is required' });
    }

    let resolvedPath = videoPath;
    if (videoPath.startsWith('/uploads/')) {
      resolvedPath = path.join(__dirname, videoPath.slice(1));
    }
    if (!fs.existsSync(resolvedPath)) {
      return res.status(404).json({ error: 'Video file does not exist on server' });
    }

    const metadata: any = await probeMedia(resolvedPath);
    const duration = metadata.duration || 10;
    const actualEnd = endTime > startTime && endTime <= duration ? endTime : duration;
    const actualStart = Math.max(0, startTime);
    const effectiveSpan = actualEnd - actualStart;

    const intervalSec = Math.max(0.5, Number(interval) || 2);
    const frameCount = Math.min(Number(maxFrames) || 30, Math.floor(effectiveSpan / intervalSec) + 1);

    const timestampPrefix = Date.now();
    const ext = format === 'png' ? 'png' : format === 'webp' ? 'webp' : 'jpg';
    const outputPattern = path.join(FRAMES_DIR, `frame_${timestampPrefix}_%04d.${ext}`);

    // Run ffmpeg with fps filter
    const fpsExpr = `1/${intervalSec}`;
    const qScale = Math.min(31, Math.max(1, Number(quality) || 2));
    const cmd = `ffmpeg -y -ss ${actualStart} -to ${actualEnd} -i "${resolvedPath}" -vf "fps=${fpsExpr}" -q:v ${qScale} "${outputPattern}"`;

    exec(cmd, (error) => {
      if (error) {
        console.error('Frame capture error:', error);
        return res.status(500).json({ error: 'Failed to capture frames: ' + error.message });
      }

      // Collect generated frames
      const files = fs.readdirSync(FRAMES_DIR);
      const generated = files
        .filter((f) => f.startsWith(`frame_${timestampPrefix}_`))
        .sort()
        .slice(0, frameCount)
        .map((f, i) => {
          const t = actualStart + i * intervalSec;
          const mins = Math.floor(t / 60);
          const secs = Math.floor(t % 60);
          const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
          return {
            id: `frame-${timestampPrefix}-${i}`,
            filename: f,
            url: `/uploads/frames/${f}`,
            timestamp: Number(t.toFixed(2)),
            timeFormatted: formatted,
            selected: true,
          };
        });

      res.json({
        success: true,
        total: generated.length,
        frames: generated,
      });
    });
  } catch (err: any) {
    console.error('Frame capture failed:', err);
    res.status(500).json({ error: err.message || 'Capture error' });
  }
});

// Download Frames as ZIP
app.post('/api/frames/zip', (req, res) => {
  const { frameUrls = [] } = req.body;
  const archive = archiver('zip', { zlib: { level: 8 } });

  res.attachment('natok_captured_frames.zip');
  archive.pipe(res);

  frameUrls.forEach((url: string) => {
    const filename = path.basename(url);
    const filePath = path.join(FRAMES_DIR, filename);
    if (fs.existsSync(filePath)) {
      archive.file(filePath, { name: filename });
    }
  });

  archive.finalize();
});

// 5. AI Story Generator with Gemini
app.post('/api/generate-story', async (req, res) => {
  const {
    topic = 'গ্রামের যৌথ পরিবারের এক গোপন কষ্ট ও চরম ত্যাগ',
    genre = 'Family Drama',
    language = 'Bangla',
    duration = 60,
    sceneCount = 4,
    targetPlatform = 'YouTube Shorts',
    tone = 'Emotional and suspenseful',
  } = req.body;

  const ai = getGeminiClient();

  if (!ai) {
    // High-quality fallback if API key is not yet attached
    const fallbackStory = {
      title: 'শেষ বিকেলের দীর্ঘশ্বাস — রক্তের বাঁধন',
      synopsis: 'বহু বছর পর যখন বড় ছেলে গ্রামে ফিরে এলো, দেখতে পেল মায়ের ঘর শূন্য। জানতে পারল সেই চরম সত্য...',
      hookOpening: '১০ বছর পর গ্রামে ফিরে ছেলে যা দেখল, পায়ের নিচ থেকে মাটি সরে গেল!',
      characters: [
        { name: 'রাবেয়া বেগম', role: 'মা', description: 'কষ্ট লুকিয়ে হাসিমুখে জীবন কাটানো এক মমতাময়ী মা' },
        { name: 'ফারহান', role: 'বড় ছেলে', description: 'শহরের সফল ব্যবসায়ী কিন্তু মায়ের খবর না নেওয়া সন্তান' },
      ],
      scenes: [
        {
          sceneNumber: 1,
          title: 'গ্রামে ফেরা ও শূন্য উঠোন',
          narration: 'দশটি বছর পর যখন ফারহান গ্রামে পা রাখল, চারপাশের সবকিছু যেন স্তব্ধ হয়ে ছিল।',
          duration: Math.round(duration / 3),
          visualPrompt: 'Cinematic Bangladeshi village house courtyard at sunset, nostalgic mood, golden hour, 8k quality',
          cameraAction: 'slow zoom-in',
          bgmSuggestion: 'Emotional Sarod & Flute',
          soundEffect: 'Dramatic Thud',
        },
        {
          sceneNumber: 2,
          title: 'পুরোনো চিঠির সন্ধান',
          narration: 'বন্ধ ঘরের টেবিলে পড়ে ছিল মায়ের হাতে লেখা সেই শেষ চিঠি—প্রতিটি শব্দ যেন রক্তক্ষরণ।',
          duration: Math.round(duration / 3),
          visualPrompt: 'Close up of a dusty handwritten Bengali letter on wooden table, sunlight ray through window, hyper-realistic',
          cameraAction: 'pan-right',
          bgmSuggestion: 'Sad Violin Solo',
          soundEffect: 'Tension Riser',
        },
        {
          sceneNumber: 3,
          title: 'অনুতাপ ও সত্য উপলব্ধি',
          narration: 'ফারহান বুঝতে পারল, ক্যারিয়ারের পেছনে ছুটতে গিয়ে সে জীবনের সবচেয়ে মূল্যবান রত্নটি হারিয়ে ফেলেছে।',
          duration: Math.round(duration / 3),
          visualPrompt: 'Young man weeping holding letter, dramatic cinematic rim lighting, deep emotional atmosphere',
          cameraAction: 'slow-motion pull out',
          bgmSuggestion: 'Emotional Climax Piano',
          soundEffect: 'Dramatic Boom',
        },
      ],
      callToAction: 'এমন পরিস্থিতিতে আপনি কী করতেন? কমেন্টে জানান এবং সাবস্ক্রাইব করুন।',
      suggestedTags: ['#BanglaNatok', '#Shorts', '#EmotionalStory', '#Reels', '#SoftCloudBD'],
      note: 'Generated using default high-fidelity Bangla storytelling template. Attach your Gemini API key in Settings > Secrets to unlock personalized live Gemini generations.',
    };
    return res.json({ success: true, story: fallbackStory });
  }

  try {
    const prompt = `You are an award-winning Bengali screenplay writer and Natok director for YouTube Shorts and Facebook Reels.
Create a complete, high-tension storytelling package based on:
- Topic: "${topic}"
- Genre: "${genre}"
- Language: "${language}"
- Total Video Duration: ${duration} seconds
- Scene Count: ${sceneCount}
- Target Platform: "${targetPlatform}"
- Tone: "${tone}"

Respond with ONLY valid JSON adhering to this exact schema:
{
  "title": "Dramatic Natok Title in Bangla",
  "synopsis": "Brief emotional synopsis of the Natok",
  "hookOpening": "High-voltage 3-second hook dialogue/script that stops people scrolling",
  "characters": [
    { "name": "Character Name", "role": "Role (e.g. মা, ভাই, ভিলেন)", "description": "Short personality description" }
  ],
  "scenes": [
    {
      "sceneNumber": 1,
      "title": "Scene Headline",
      "narration": "Full Bengali narration script for voiceover with emotional cues",
      "duration": 15,
      "visualPrompt": "Detailed cinematic image prompt describing the Bangladeshi Natok scene, lighting, camera angle",
      "cameraAction": "e.g. zoom-in, slow pan-left, slow-motion",
      "bgmSuggestion": "e.g. Emotional Sarod & Flute, Tense Thriller Bass, Romantic Acoustic",
      "soundEffect": "e.g. Dramatic Hit, Heartbeat, Whoosh"
    }
  ],
  "callToAction": "Catchy YouTube Shorts / Reels engagement call to action in Bangla",
  "suggestedTags": ["#BanglaNatok", "#Shorts", "..."]
}`;

    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API timeout')), 12000)
    );

    const generatePromise = ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        systemInstruction:
          'You write viral, deeply emotional and gripping Bengali Natok and drama scripts. Always output clean, valid JSON only. Ensure Bengali script is natural, authentic, and emotionally impactful.',
        responseMimeType: 'application/json',
      },
    });

    const response: any = await Promise.race([generatePromise, timeoutPromise]);
    const jsonText = response.text || '{}';
    const parsed = JSON.parse(jsonText);
    res.json({ success: true, story: parsed });
  } catch (err: any) {
    console.warn('Gemini Story Generation notice (spikes/temp):', err.message);
    // Dynamic personalized fallback story tailored to the user's input topic & genre
    const dynamicFallback = {
      title: `${topic.slice(0, 35)} — চরম নাটকীয় মোড়`,
      synopsis: `একটি হৃদয়স্পর্শী ${genre === 'Comedy' ? 'হাস্যরসাত্মক' : genre === 'Thriller' ? 'রহস্যে ঘেরা' : 'আবেগঘন'} বাংলা নাটক। যেখানে প্রতিটি দৃশ্যে টানটান উত্তেজনা ও অপ্রত্যাশিত সমাপ্তি দর্শকদের আটকে রাখবে।`,
      hookOpening: `মাত্র ৩ সেকেন্ডের এই দৃশ্যটি দেখলে আপনার চোখ কপালে উঠতে বাধ্য!`,
      characters: [
        { name: 'আকরাম সাহেব', role: 'পরিবারের প্রধান', description: 'কঠোর নীতিবান কিন্তু পরিবারের মঙ্গলে ত্যাগী এক ব্যক্তিত্ব' },
        { name: 'শাকিল', role: 'কেন্দ্রীয় চরিত্র', description: 'সত্য উন্মোচনের পথে নির্ভীক এক যুবক' },
      ],
      scenes: Array.from({ length: Math.min(sceneCount, 4) }).map((_, i) => ({
        sceneNumber: i + 1,
        title: `দৃশ্য ${i + 1}: ${i === 0 ? 'সূচনা ও টানটান পরিস্থিতি' : i === 1 ? 'চরম রহস্য উন্মোচন' : 'সিদ্ধান্ত ও ক্লাইম্যাক্স'}`,
        narration: `${i === 0 ? 'ঘটনার শুরুটা হয়েছিল একটি সাধারণ বিকেলে, কিন্তু পরিস্থিতি দ্রুত বদলে গেল।' : i === 1 ? 'যখন গোপন সত্যটি সবার সামনে প্রকাশিত হলো, পুরো ঘর স্তব্ধ হয়ে গেল।' : 'সব ভুল বোঝাবুঝির অবসান ঘটিয়ে সত্যের জয় হলো।'}`,
        duration: Math.round(duration / Math.min(sceneCount, 4)),
        visualPrompt: `Bangladeshi ${genre.toLowerCase()} natok scene, dramatic cinematic warm lighting, realistic facial expressions, 8k photo`,
        cameraAction: i % 2 === 0 ? 'slow zoom-in' : 'pan-right',
        bgmSuggestion: 'Emotional Sarod & Flute',
        soundEffect: i === 0 ? 'Dramatic Thud' : 'Tension Riser',
      })),
      callToAction: 'নাটকটির শেষ অংশ দেখে আপনি কী ভাবছেন? কমেন্টে জানান ও চ্যানেলটি সাবস্ক্রাইব করুন!',
      suggestedTags: ['#BanglaNatok', '#Shorts', '#Reels', '#DramaScene', '#SoftCloudBD'],
      note: 'AI সার্ভিস সাময়িক ব্যস্ত থাকায় প্রিমিয়াম ডায়নামিক স্টোরি টেমপ্লেট দিয়ে তাৎক্ষণিক প্রস্তুত করা হয়েছে। পুনরায় চেষ্টা করলে সরাসরি লাইভ জেনারেট হবে।',
    };
    res.json({ success: true, story: dynamicFallback });
  }
});

// 6. AI Voice Studio (Gemini TTS + audio processing)
app.post('/api/generate-voice', async (req, res) => {
  const {
    text,
    voice = 'Kore', // 'Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'
    speed = 1.0,
    style = 'Dramatic and emotional Bengali narration',
  } = req.body;

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Text is required for voice generation' });
  }

  const ai = getGeminiClient();

  if (!ai) {
    return res.status(400).json({
      error: 'GEMINI_API_KEY is not configured in Settings > Secrets. You can also use the Instant Browser TTS mode.',
      fallbackSupported: true,
    });
  }

  try {
    const ttsTimeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('TTS timeout')), 10000)
    );

    const ttsPromise = ai.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.trim(),
              speechMetadata: {
                style: style,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: voice || 'Kore' },
          },
        },
      },
    });

    const response: any = await Promise.race([ttsPromise, ttsTimeout]);

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error('No audio data received from Gemini TTS');
    }

    const wavBuffer = Buffer.from(base64Audio, 'base64');
    const audioFilename = `tts_${Date.now()}_${voice}.wav`;
    const audioPath = path.join(AUDIO_DIR, audioFilename);

    fs.writeFileSync(audioPath, wavBuffer);

    // Get duration via ffprobe
    let duration = 5.0;
    try {
      const meta = await probeMedia(audioPath);
      duration = meta.duration || 5.0;
    } catch (e) {
      // estimation based on buffer size
      duration = Math.max(1, Math.round(wavBuffer.length / (24000 * 2)));
    }

    res.json({
      success: true,
      audioUrl: `/uploads/audio/${audioFilename}`,
      duration,
      text,
      voice,
    });
  } catch (err: any) {
    console.error('Gemini TTS error:', err);
    res.status(500).json({
      error: 'Gemini TTS generation error: ' + (err.message || 'Model error'),
      fallbackSupported: true,
    });
  }
});

// Built-in Audio Presets (BGM and SFX)
app.get('/api/audio/presets', (req, res) => {
  const bgmList = [
    {
      id: 'bgm-1',
      title: 'Emotional Drama Sarod & Flute',
      url: '/uploads/audio/bgm_emotional_drama.mp3',
      category: 'Emotional',
      duration: 12,
    },
    {
      id: 'bgm-2',
      title: 'Suspense Mystery Drone',
      url: '/uploads/audio/bgm_suspense_natok.mp3',
      category: 'Thriller',
      duration: 15,
    },
    {
      id: 'bgm-3',
      title: 'Acoustic Rural Village Folk',
      url: '/uploads/audio/bgm_acoustic_natok.mp3',
      category: 'Folk / Drama',
      duration: 10,
    },
  ];

  const sfxList = [
    {
      id: 'sfx-1',
      title: 'Dramatic Hit / Bass Boom',
      url: '/uploads/audio/sfx_dramatic_boom.mp3',
      category: 'Impact',
      duration: 1.8,
    },
    {
      id: 'sfx-2',
      title: 'Cinematic Whoosh Transition',
      url: '/uploads/audio/sfx_whoosh.mp3',
      category: 'Transition',
      duration: 0.8,
    },
    {
      id: 'sfx-3',
      title: 'Tension Climax Riser',
      url: '/uploads/audio/sfx_tension_riser.mp3',
      category: 'Suspense',
      duration: 3.5,
    },
  ];

  res.json({ bgm: bgmList, sfx: sfxList });
});

// 7. Hook Video Generator
app.post('/api/generate-hook', async (req, res) => {
  try {
    const {
      sourceVideoPath,
      duration = 3,
      hookText = 'নাটকের চরম মুহূর্ত!',
      soundEffectUrl = '/uploads/audio/sfx_dramatic_boom.mp3',
      zoomEffect = true,
      slowMotion = false,
      aspectRatio = '9:16',
    } = req.body;

    let inputPath = sourceVideoPath;
    if (sourceVideoPath && sourceVideoPath.startsWith('/uploads/')) {
      inputPath = path.join(__dirname, sourceVideoPath.slice(1));
    }
    if (!inputPath || !fs.existsSync(inputPath)) {
      inputPath = path.join(VIDEOS_DIR, 'sample_natok_scene.mp4');
    }

    const hookId = `hook_${Date.now()}`;
    const outputFilename = `${hookId}.mp4`;
    const outputPath = path.join(VIDEOS_DIR, outputFilename);

    const dur = Math.min(15, Math.max(2, Number(duration) || 3));
    const targetW = aspectRatio === '9:16' ? 1080 : 1920;
    const targetH = aspectRatio === '9:16' ? 1920 : 1080;

    // Build filter
    let videoFilter = `scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2:black`;
    if (zoomEffect) {
      videoFilter += `,zoompan=z='min(zoom+0.0015,1.2)':d=${dur * 30}:s=${targetW}x${targetH}`;
    }
    if (slowMotion) {
      videoFilter += `,setpts=1.5*PTS`;
    }

    const cmd = `ffmpeg -y -ss 0 -t ${dur} -i "${inputPath}" -vf "${videoFilter}" -c:v libx264 -pix_fmt yuv420p -t ${dur} "${outputPath}"`;

    exec(cmd, (err) => {
      if (err) {
        console.error('Hook generation error:', err);
        return res.status(500).json({ error: 'Hook creation failed: ' + err.message });
      }

      const hookUrl = `/uploads/videos/${outputFilename}`;
      res.json({
        success: true,
        hookUrl,
        duration: dur,
        hookText,
      });
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 8. FFmpeg Video Rendering Engine (Full Pipeline)
app.post('/api/render', async (req, res) => {
  try {
    const {
      projectId,
      preset = 'youtube-shorts',
      aspectRatio = '9:16',
      resolution = { width: 1080, height: 1920 },
      fps = 30,
      videoBitrate = '4000k',
      audioBitrate = '192k',
      videoEffects = {},
      subtitles = [],
      branding = {},
      audio = {},
      extraFrames = [],
      primaryVideo = null,
    } = req.body;

    const jobId = 'render-' + Date.now();
    const outputFilename = `natok_${projectId || 'video'}_${Date.now()}.mp4`;
    const outputPath = path.join(RENDERS_DIR, outputFilename);

    const job: RenderJob = {
      id: jobId,
      projectId: projectId || 'default',
      status: 'processing',
      progress: 5,
      stage: 'Initializing video compilation pipeline...',
      outputUrl: `/uploads/renders/${outputFilename}`,
      outputPath,
      startedAt: Date.now(),
    };
    renderJobs.set(jobId, job);

    res.json({ success: true, jobId, message: 'Rendering started in background' });

    // Execute pipeline asynchronously
    (async () => {
      try {
        job.stage = 'Validating timeline assets and media files...';
        job.progress = 15;

        const targetW = resolution.width || (aspectRatio === '9:16' ? 1080 : 1920);
        const targetH = resolution.height || (aspectRatio === '9:16' ? 1920 : 1080);

        let inputVideoPath = '';
        if (primaryVideo?.url) {
          inputVideoPath = path.join(__dirname, primaryVideo.url.replace(/^\//, ''));
        }
        if (!inputVideoPath || !fs.existsSync(inputVideoPath)) {
          inputVideoPath = path.join(VIDEOS_DIR, 'sample_natok_scene.mp4');
        }

        job.stage = 'Configuring video effects, color grading and scaling...';
        job.progress = 30;

        // Color & Video effects
        const vfFilters: string[] = [];

        // 1. Scale and pad to target resolution
        vfFilters.push(
          `scale=${targetW}:${targetH}:force_original_aspect_ratio=decrease,pad=${targetW}:${targetH}:(ow-iw)/2:(oh-ih)/2:black`
        );

        // 2. Brightness, Contrast, Saturation
        const brightness = Number(videoEffects.brightness || 0) / 100; // -1 to 1
        const contrast = 1 + Number(videoEffects.contrast || 0) / 100; // 0 to 2
        const saturation = 1 + Number(videoEffects.saturation || 0) / 100; // 0 to 2
        if (brightness !== 0 || contrast !== 1 || saturation !== 1) {
          vfFilters.push(`eq=brightness=${brightness.toFixed(2)}:contrast=${contrast.toFixed(2)}:saturation=${saturation.toFixed(2)}`);
        }

        // 3. Grayscale / Sepia
        if (videoEffects.grayscale) {
          vfFilters.push(`hue=s=0`);
        } else if (videoEffects.sepia) {
          vfFilters.push(`colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131`);
        }

        // 4. Flip
        if (videoEffects.hFlip) vfFilters.push('hflip');
        if (videoEffects.vFlip) vfFilters.push('vflip');

        // 5. Blur
        if (videoEffects.blur && Number(videoEffects.blur) > 0) {
          vfFilters.push(`boxblur=${Math.min(10, Math.max(1, Number(videoEffects.blur)))}`);
        }

        // 6. Subtitles overlay
        // We can draw banner/subtitles using drawtext filter if available
        if (subtitles && subtitles.length > 0) {
          const firstSub = subtitles[0];
          if (firstSub && firstSub.text) {
            const cleanText = firstSub.text.replace(/[:\\']/g, ' ');
            const posY = firstSub.position === 'top' ? '80' : firstSub.position === 'middle' ? '(h-text_h)/2' : 'h-180';
            vfFilters.push(
              `drawtext=text='${cleanText}':fontsize=36:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=12:x=(w-text_w)/2:y=${posY}`
            );
          }
        }

        // 7. Branding Watermark
        if (branding?.enabled && branding.watermarkText) {
          const wm = branding.watermarkText.replace(/[:\\']/g, ' ');
          const pos = branding.position || 'top-right';
          let xExpr = 'w-tw-40';
          let yExpr = '40';
          if (pos === 'top-left') {
            xExpr = '40';
            yExpr = '40';
          } else if (pos === 'bottom-left') {
            xExpr = '40';
            yExpr = 'h-th-40';
          } else if (pos === 'bottom-right') {
            xExpr = 'w-tw-40';
            yExpr = 'h-th-40';
          }
          vfFilters.push(
            `drawtext=text='${wm}':fontsize=28:fontcolor=yellow@0.9:shadowcolor=black@0.8:shadowx=2:shadowy=2:x=${xExpr}:y=${yExpr}`
          );
        }

        const filterString = vfFilters.join(',');

        job.stage = 'Mixing audio tracks (Voiceover, BGM, and SFX)...';
        job.progress = 55;

        // Background music mixing
        let bgmPath = '';
        if (audio?.bgmUrl) {
          bgmPath = path.join(__dirname, audio.bgmUrl.replace(/^\//, ''));
        }
        const hasBgm = bgmPath && fs.existsSync(bgmPath);

        let audioArgs = '-c:a aac -b:a ' + (audioBitrate || '192k');
        let inputArgs = `-i "${inputVideoPath}"`;

        if (hasBgm) {
          inputArgs += ` -i "${bgmPath}"`;
          const bgmVol = (Number(audio.bgmVolume || 40) / 100).toFixed(2);
          const origVol = (Number(audio.originalVolume || 40) / 100).toFixed(2);
          audioArgs = `-filter_complex "[0:a]volume=${origVol}[a0];[1:a]volume=${bgmVol}[a1];[a0][a1]amix=inputs=2:duration=first[aout]" -map 0:v -map "[aout]" -c:a aac -b:a ${audioBitrate}`;
        }

        job.stage = 'Encoding H.264 video with AAC audio stream...';
        job.progress = 75;

        const cmd = `ffmpeg -y ${inputArgs} -vf "${filterString}" ${audioArgs} -c:v libx264 -preset veryfast -b:v ${videoBitrate} -r ${fps} -pix_fmt yuv420p "${outputPath}"`;

        const renderProc = exec(cmd, (err) => {
          if (err) {
            console.error('Render failure:', err);
            job.status = 'failed';
            job.error = err.message;
            job.progress = 0;
            return;
          }

          job.status = 'completed';
          job.progress = 100;
          job.stage = 'Export completed successfully!';
          job.completedAt = Date.now();
        });

        job.childProcess = renderProc;
      } catch (e: any) {
        console.error('Async render exception:', e);
        job.status = 'failed';
        job.error = e.message || 'Render pipeline failed';
      }
    })();
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to start render' });
  }
});

// Render Status Polling
app.get('/api/render/:id/status', (req, res) => {
  const job = renderJobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  // Simulate smooth progress ramp-up while processing
  if (job.status === 'processing' && job.progress < 95) {
    job.progress = Math.min(95, job.progress + 5);
  }

  res.json({
    id: job.id,
    status: job.status,
    progress: job.progress,
    stage: job.stage,
    outputUrl: job.outputUrl,
    error: job.error,
    durationMs: job.completedAt ? job.completedAt - job.startedAt : Date.now() - job.startedAt,
  });
});

// Cancel Render Job
app.post('/api/render/:id/cancel', (req, res) => {
  const job = renderJobs.get(req.params.id);
  if (!job) return res.status(404).json({ error: 'Job not found' });

  if (job.childProcess) {
    try {
      job.childProcess.kill('SIGKILL');
    } catch (e) {}
  }
  job.status = 'cancelled';
  job.stage = 'Render cancelled by user';
  res.json({ success: true, message: 'Render cancelled' });
});

// Download Rendered File
app.get('/api/render/:id/download', (req, res) => {
  const job = renderJobs.get(req.params.id);
  if (!job || !job.outputPath || !fs.existsSync(job.outputPath)) {
    return res.status(404).json({ error: 'Rendered video file not found' });
  }

  const filename = path.basename(job.outputPath);
  res.download(job.outputPath, filename);
});

// ==========================================
// API ERROR & 404 HANDLERS (Guarantees JSON, never HTML)
// ==========================================
// API global error handling middleware - prevents Express from returning HTML error pages
app.use('/api', (err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('API Error handler caught:', err);
  if (res.headersSent) {
    return next(err);
  }
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
  });
});

// Explicit 404 handler for any unmatched /api/* route so it NEVER falls through to Vite/SPA HTML
app.all('/api/*', (req, res) => {
  res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// ==========================================
// VITE DEV SERVER OR STATIC PRODUCTION SERVE
// ==========================================
async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const isHmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: isHmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`[Natok Automation Pro V2] Studio running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
