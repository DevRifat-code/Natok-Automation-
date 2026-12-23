export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
  aspectRatio: string;
  fps: number;
  codec: string;
  audioCodec?: string;
  sampleRate?: number;
  channels?: number;
  bitrate?: string;
  size: number;
}

export interface MediaItem {
  id: string;
  filename: string;
  originalname?: string;
  url: string;
  thumbnailUrl?: string;
  type: 'video' | 'audio' | 'image' | 'font';
  metadata?: VideoMetadata;
  size?: number;
}

export interface FrameItem {
  id: string;
  filename: string;
  url: string;
  timestamp: number;
  timeFormatted: string;
  selected?: boolean;
}

export interface ExtraFrameItem {
  id: string;
  url: string;
  duration: number;
  transition: 'fade' | 'zoom' | 'slide' | 'dissolve';
  caption?: string;
  kenBurns: 'zoom-in' | 'zoom-out' | 'pan-left' | 'pan-right' | 'none';
}

export interface HookConfig {
  enabled: boolean;
  duration: number; // 3, 5, 10, 15
  clipUrl?: string;
  hookText: string;
  titleAnimation: 'neon-pulse' | 'fade' | 'pop' | 'slide-down';
  soundEffectUrl?: string;
  zoomEffect: boolean;
  slowMotion: boolean;
}

export interface StoryScene {
  sceneNumber: number;
  title: string;
  narration: string;
  duration: number;
  visualPrompt: string;
  cameraAction: string;
  bgmSuggestion: string;
  soundEffect: string;
  audioUrl?: string;
}

export interface StoryPackage {
  title: string;
  synopsis: string;
  hookOpening: string;
  characters: Array<{ name: string; role: string; description: string }>;
  scenes: StoryScene[];
  callToAction: string;
  suggestedTags: string[];
  note?: string;
}

export interface VoiceConfig {
  language: 'Bangla' | 'English';
  voiceName: string;
  speed: number;
  pitch: number;
  emotion: string;
  narrationText: string;
  generatedAudioUrl?: string;
}

export interface VideoEffects {
  brightness: number; // -100 to 100
  contrast: number;   // -100 to 100
  saturation: number; // -100 to 100
  blur: number;       // 0 to 20
  grayscale: boolean;
  sepia: boolean;
  hFlip: boolean;
  vFlip: boolean;
  speed: number;      // 0.5 to 2.0
  fadeIn: boolean;
  fadeOut: boolean;
  zoom: number;       // 1.0 to 2.0
}

export interface SubtitleItem {
  id: string;
  startTime: number;
  endTime: number;
  text: string;
  fontSize: number;
  color: string;
  outlineColor: string;
  outlineWidth: number;
  bgColor: string;
  position: 'bottom' | 'top' | 'middle';
  fontFamily: string;
}

export interface AudioConfig {
  originalVolume: number; // 0-100
  voiceoverVolume: number; // 0-100
  voiceoverUrl?: string;
  bgmUrl?: string;
  bgmVolume: number; // 0-100
  bgmFadeIn: boolean;
  bgmFadeOut: boolean;
  audioDucking: boolean;
  sfxUrl?: string;
  sfxVolume: number;
}

export interface BrandingConfig {
  enabled: boolean;
  channelName: string;
  logoUrl?: string;
  watermarkText: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  opacity: number;
  size: number;
  showChannelBanner: boolean;
}

export interface TimelineClip {
  id: string;
  track: 'video' | 'image' | 'voiceover' | 'bgm' | 'text';
  name: string;
  start: number;
  duration: number;
  sourceUrl?: string;
  text?: string;
  color?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  aspectRatio: '9:16' | '16:9' | '1:1' | 'custom';
  resolution: { width: number; height: number };
  fps: number;
  duration: number;
  primaryVideo: MediaItem | null;
  frames: FrameItem[];
  extraFrames: ExtraFrameItem[];
  hook: HookConfig;
  story: StoryPackage | null;
  voice: VoiceConfig;
  videoEffects: VideoEffects;
  subtitles: SubtitleItem[];
  audio: AudioConfig;
  branding: BrandingConfig;
  timelineClips: TimelineClip[];
}

export interface RenderJobStatus {
  id: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled';
  progress: number;
  stage: string;
  outputUrl?: string;
  error?: string;
  durationMs?: number;
}
