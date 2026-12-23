import { Project, RenderJobStatus } from '../types';

/**
 * Robust JSON response handler that guards against HTML responses
 * (such as Vite SPA fallback, Cloud Run 502/504 gateways, or proxy errors)
 * preventing "SyntaxError: Unexpected token '<'"
 */
async function handleJsonResponse<T>(res: Response, fallbackError: string): Promise<T> {
  const rawText = await res.text();
  const contentType = res.headers.get('content-type') || '';
  const isHtml = rawText.trim().startsWith('<') || contentType.includes('text/html');

  if (!res.ok) {
    let errorMsg = `${fallbackError} (HTTP ${res.status})`;
    if (!isHtml && rawText) {
      try {
        const parsed = JSON.parse(rawText);
        errorMsg = parsed.error || parsed.message || errorMsg;
      } catch {
        errorMsg = rawText.slice(0, 150);
      }
    } else if (isHtml) {
      if (res.status === 404) {
        errorMsg = `সার্ভার এন্ডপয়েন্ট পাওয়া যায়নি (HTTP 404)`;
      } else if (res.status === 413) {
        errorMsg = 'ফাইলের আকার ক্লাউড প্রক্সি সীমার চেয়ে বেশি (HTTP 413)';
      } else if (res.status >= 500) {
        errorMsg = `সার্ভার বা ক্লাউড গেটওয়ে ত্রুটি (HTTP ${res.status})। পুনরায় চেষ্টা করুন।`;
      }
    }
    throw new Error(errorMsg);
  }

  if (isHtml) {
    throw new Error(`সার্ভার থেকে অপ্রত্যাশিত HTML রেসপন্স এসেছে (HTTP ${res.status})। পুনরায় চেষ্টা করুন।`);
  }

  try {
    return JSON.parse(rawText) as T;
  } catch (err: any) {
    throw new Error(`রেসপন্স পার্স করা সম্ভব হয়নি: ${err.message || 'অবৈধ JSON'}`);
  }
}

/**
 * Fetch wrapper with exponential backoff retry for transient network hiccups
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  retries = 2,
  delayMs = 350
): Promise<Response> {
  let lastError: any;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fetch(url, options);
    } catch (err: any) {
      lastError = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * Math.pow(1.5, attempt)));
      }
    }
  }
  throw lastError;
}

export const api = {
  // System Status
  async getStatus(): Promise<{
    status: string;
    appName: string;
    developer: string;
    hasGeminiKey: boolean;
    ffmpeg: { installed: boolean; version: string };
  }> {
    const res = await fetchWithRetry('/api/status', {}, 2, 300);
    return handleJsonResponse(res, 'Failed to fetch status');
  },

  // Projects API
  async getProjects(): Promise<Project[]> {
    const res = await fetchWithRetry('/api/projects', {}, 2, 300);
    return handleJsonResponse(res, 'Failed to fetch projects');
  },

  async getProject(id: string): Promise<Project> {
    const res = await fetchWithRetry(`/api/projects/${id}`, {}, 2, 300);
    return handleJsonResponse(res, 'Project not found');
  },

  async createProject(data: Partial<Project>): Promise<Project> {
    const res = await fetchWithRetry('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }, 1, 400);
    return handleJsonResponse(res, 'Failed to create project');
  },

  async updateProject(id: string, data: Partial<Project>): Promise<Project> {
    const res = await fetchWithRetry(`/api/projects/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }, 2, 400);
    return handleJsonResponse(res, 'Failed to save project');
  },

  async deleteProject(id: string): Promise<void> {
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    await handleJsonResponse<{ success: boolean }>(res, 'Failed to delete project');
  },

  async duplicateProject(id: string): Promise<Project> {
    const res = await fetch(`/api/projects/${id}/duplicate`, { method: 'POST' });
    return handleJsonResponse(res, 'Failed to duplicate project');
  },

  // Media Upload with auto-chunking for large files to bypass cloud limits
  async uploadMedia(
    file: File,
    onProgress?: (percent: number, message: string) => void
  ): Promise<any> {
    const CHUNK_SIZE = 10 * 1024 * 1024; // 10MB per chunk
    const totalSize = file.size;

    // Use chunked upload if file exceeds 20MB (to stay well below Google Cloud Run's 32MB payload limit)
    if (totalSize > 20 * 1024 * 1024) {
      const totalChunks = Math.ceil(totalSize / CHUNK_SIZE);
      const uploadId = 'up-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9);
      let lastResult: any = null;

      for (let i = 0; i < totalChunks; i++) {
        const start = i * CHUNK_SIZE;
        const end = Math.min(totalSize, start + CHUNK_SIZE);
        const chunkBlob = file.slice(start, end);

        const chunkFormData = new FormData();
        chunkFormData.append('chunk', chunkBlob, file.name);
        chunkFormData.append('uploadId', uploadId);
        chunkFormData.append('chunkIndex', String(i));
        chunkFormData.append('totalChunks', String(totalChunks));
        chunkFormData.append('originalname', file.name);

        const pct = Math.round(((i + 1) / totalChunks) * 100);
        if (onProgress) {
          onProgress(pct, `আপলোড হচ্ছে: ${pct}% (অংশ ${i + 1}/${totalChunks})`);
        }

        const res = await fetch('/api/upload-chunk', {
          method: 'POST',
          body: chunkFormData,
        });

        lastResult = await handleJsonResponse(res, `অংশ ${i + 1} আপলোড ব্যর্থ`);
      }

      return lastResult;
    }

    // Direct single upload for files <= 20MB
    const formData = new FormData();
    formData.append('file', file);
    if (onProgress) {
      onProgress(50, 'ফাইল প্রসেসিং হচ্ছে...');
    }

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    return handleJsonResponse(res, 'আপলোড ব্যর্থ');
  },

  // Screenshot Capture
  async captureFrames(params: {
    videoPath: string;
    interval?: number;
    startTime?: number;
    endTime?: number;
    maxFrames?: number;
    format?: 'jpg' | 'png' | 'webp';
    quality?: number;
  }): Promise<{ success: boolean; total: number; frames: any[] }> {
    const res = await fetch('/api/capture-frames', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return handleJsonResponse(res, 'Frame capture failed');
  },

  // Download frames as ZIP
  async downloadFramesZip(frameUrls: string[]): Promise<Blob> {
    const res = await fetch('/api/frames/zip', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ frameUrls }),
    });
    if (!res.ok) {
      const rawText = await res.text();
      let errorMsg = 'Failed to create ZIP';
      try {
        const parsed = JSON.parse(rawText);
        errorMsg = parsed.error || errorMsg;
      } catch {}
      throw new Error(errorMsg);
    }
    return res.blob();
  },

  // Gemini AI Story Generator
  async generateStory(params: {
    topic: string;
    genre: string;
    language: string;
    duration: number;
    sceneCount: number;
    targetPlatform: string;
    tone: string;
  }): Promise<any> {
    const res = await fetch('/api/generate-story', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return handleJsonResponse(res, 'Story generation failed');
  },

  // Gemini AI Voice TTS
  async generateVoice(params: {
    text: string;
    voice: string;
    speed?: number;
    pitch?: number;
    style?: string;
  }): Promise<any> {
    const res = await fetch('/api/generate-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return handleJsonResponse(res, 'Voice generation failed');
  },

  // Built-in Audio Presets
  async getAudioPresets(): Promise<{ bgm: any[]; sfx: any[] }> {
    const res = await fetch('/api/audio/presets');
    return handleJsonResponse(res, 'Failed to fetch audio presets');
  },

  // Hook Video Generator
  async generateHook(params: {
    sourceVideoPath?: string;
    duration: number;
    hookText: string;
    soundEffectUrl?: string;
    zoomEffect: boolean;
    slowMotion: boolean;
    aspectRatio?: string;
  }): Promise<any> {
    const res = await fetch('/api/generate-hook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return handleJsonResponse(res, 'Failed to generate hook video');
  },

  // Video Rendering & Export
  async startRender(data: any): Promise<{ success: boolean; jobId: string }> {
    const res = await fetch('/api/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleJsonResponse(res, 'Render failed to start');
  },

  async getRenderStatus(jobId: string): Promise<RenderJobStatus> {
    const res = await fetch(`/api/render/${jobId}/status`);
    return handleJsonResponse(res, 'Job status check failed');
  },

  async cancelRender(jobId: string): Promise<void> {
    const res = await fetch(`/api/render/${jobId}/cancel`, { method: 'POST' });
    if (!res.ok) {
      console.warn('Cancel render request failed:', res.status);
    }
  },
};
