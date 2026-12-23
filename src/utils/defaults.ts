import {
  Project,
  VideoEffects,
  AudioConfig,
  BrandingConfig,
  HookConfig,
  VoiceConfig,
} from '../types';

export const defaultVideoEffects: VideoEffects = {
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
};

export const defaultAudioConfig: AudioConfig = {
  originalVolume: 40,
  voiceoverVolume: 100,
  bgmUrl: '/uploads/audio/bgm_emotional_drama.mp3',
  bgmVolume: 40,
  bgmFadeIn: true,
  bgmFadeOut: true,
  audioDucking: true,
  sfxUrl: '/uploads/audio/sfx_dramatic_boom.mp3',
  sfxVolume: 80,
};

export const defaultBrandingConfig: BrandingConfig = {
  enabled: true,
  channelName: 'Soft Cloud BD Studio',
  watermarkText: 'Soft Cloud BD',
  position: 'top-right',
  opacity: 85,
  size: 18,
  showChannelBanner: true,
};

export const defaultHookConfig: HookConfig = {
  enabled: true,
  duration: 3,
  hookText: 'নাটকের সেরা টুইস্টটি দেখে হতবাক হয়ে যাবেন!',
  titleAnimation: 'neon-pulse',
  soundEffectUrl: '/uploads/audio/sfx_dramatic_boom.mp3',
  zoomEffect: true,
  slowMotion: false,
};

export const defaultVoiceConfig: VoiceConfig = {
  language: 'Bangla',
  voiceName: 'Kore',
  speed: 1.0,
  pitch: 0,
  emotion: 'Emotional and dramatic Bangla drama voiceover',
  narrationText: '',
};

export function normalizeProject(raw: Partial<Project> | null | undefined): Project {
  const now = new Date().toISOString();
  const id = raw?.id || `proj-${Date.now()}`;

  return {
    id,
    name: raw?.name || 'নতুন নাটক প্রজেক্ট',
    description: raw?.description || 'নাটক অটোমেশন প্রো V2 দিয়ে তৈরি প্রজেক্ট',
    createdAt: raw?.createdAt || now,
    updatedAt: raw?.updatedAt || now,
    aspectRatio: (raw?.aspectRatio as any) || '9:16',
    resolution: raw?.resolution || { width: 1080, height: 1920 },
    fps: raw?.fps || 30,
    duration: typeof raw?.duration === 'number' && raw.duration > 0 ? raw.duration : 15,
    primaryVideo: raw?.primaryVideo || null,
    frames: Array.isArray(raw?.frames) ? raw.frames : [],
    extraFrames: Array.isArray(raw?.extraFrames) ? raw.extraFrames : [],
    hook: {
      ...defaultHookConfig,
      ...(raw?.hook || {}),
    },
    story: raw?.story || null,
    voice: {
      ...defaultVoiceConfig,
      ...(raw?.voice || {}),
    },
    videoEffects: {
      ...defaultVideoEffects,
      ...(raw?.videoEffects || {}),
    },
    subtitles: Array.isArray(raw?.subtitles) ? raw.subtitles : [],
    audio: {
      ...defaultAudioConfig,
      ...(raw?.audio || {}),
    },
    branding: {
      ...defaultBrandingConfig,
      ...(raw?.branding || {}),
    },
    timelineClips: Array.isArray(raw?.timelineClips) ? raw.timelineClips : [],
  };
}
