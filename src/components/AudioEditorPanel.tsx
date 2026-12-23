import React, { useState, useEffect, useRef } from 'react';
import {
  Music,
  Play,
  Pause,
  Upload,
  Volume2,
  Sliders,
  CheckCircle2,
  Sparkles,
  Zap,
  Disc,
} from 'lucide-react';
import { Project } from '../types';
import { defaultAudioConfig, defaultHookConfig } from '../utils/defaults';
import { api } from '../services/api';

interface AudioEditorPanelProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNavigateTab: (tab: string) => void;
}

export const AudioEditorPanel: React.FC<AudioEditorPanelProps> = ({
  project,
  onUpdateProject,
  onNavigateTab,
}) => {
  const audio = project.audio || defaultAudioConfig;
  const hook = project.hook || defaultHookConfig;
  const timelineClips = project.timelineClips || [];

  const [bgmPresets, setBgmPresets] = useState<any[]>([]);
  const [sfxPresets, setSfxPresets] = useState<any[]>([]);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.getAudioPresets().then((res) => {
      setBgmPresets(res.bgm || []);
      setSfxPresets(res.sfx || []);
    }).catch(console.error);
  }, []);

  const togglePreview = (url: string) => {
    if (!audioPlayerRef.current) return;
    if (playingUrl === url) {
      audioPlayerRef.current.pause();
      setPlayingUrl(null);
    } else {
      audioPlayerRef.current.src = url;
      audioPlayerRef.current.play().then(() => setPlayingUrl(url)).catch(() => {});
    }
  };

  const selectBgm = (url: string, title: string) => {
    onUpdateProject({
      audio: {
        ...audio,
        bgmUrl: url,
      },
      timelineClips: [
        ...timelineClips.filter((c) => c.track !== 'bgm'),
        {
          id: 'tc-bgm-' + Date.now(),
          track: 'bgm',
          name: title,
          start: 0,
          duration: project.duration || 15,
          sourceUrl: url,
          color: '#06b6d4',
        },
      ],
    });
    setStatusMsg(`"${title}" ব্যাকগ্রাউন্ড মিউজিক হিসেবে যুক্ত হয়েছে!`);
  };

  const selectSfx = (url: string, title: string) => {
    onUpdateProject({
      audio: {
        ...audio,
        sfxUrl: url,
      },
      hook: {
        ...hook,
        soundEffectUrl: url,
      },
    });
    setStatusMsg(`"${title}" সাউন্ড ইফেক্ট হিসেবে যুক্ত হয়েছে!`);
  };

  const handleCustomAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    try {
      setStatusMsg('অডিও আপলোড হচ্ছে...');
      const res = await api.uploadMedia(e.target.files[0]);
      if (res.url) {
        selectBgm(res.url, res.originalname || res.filename);
      }
    } catch (err: any) {
      setStatusMsg('অডিও আপলোড ব্যর্থ হয়েছে');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-[#0b0d14] text-gray-100">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* Hidden preview player */}
        <audio
          ref={audioPlayerRef}
          onEnded={() => setPlayingUrl(null)}
          className="hidden"
        />

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono font-semibold mb-2">
              <Music className="w-3.5 h-3.5" />
              <span>Multi-Stream Natok Audio Mixing Console</span>
            </div>
            <h1 className="text-2xl font-bold font-bangla text-white">
              ব্যাকগ্রাউন্ড মিউজিক ও সাউন্ড ইফেক্ট স্টুডিও
            </h1>
            <p className="text-sm font-bangla text-gray-400 mt-1">
              রয়্যালটি-ফ্রি আবেগঘন বাংলা নাটকের ব্যাকগ্রাউন্ড মিউজিক, সাসপেন্স সাউন্ড ইফেক্ট এবং অডিও ডাকিং কন্ট্রোল
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <input
              ref={uploadInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleCustomAudioUpload}
            />
            <button
              onClick={() => uploadInputRef.current?.click()}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bangla font-semibold transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              <span>নিজের মিউজিক আপলোড</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-500/50 text-cyan-300 text-xs font-bangla flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400" />
              <span>{statusMsg}</span>
            </div>
            <button
              onClick={() => onNavigateTab('editor')}
              className="underline font-bold hover:text-white"
            >
              টাইমলাইনে দেখুন →
            </button>
          </div>
        )}

        {/* Master Mix Levels & Audio Ducking */}
        <div className="p-6 rounded-2xl bg-[#121522] border border-gray-800 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-gray-800">
            <div className="flex items-center space-x-2">
              <Sliders className="w-4 h-4 text-purple-400" />
              <h3 className="text-sm font-bold text-white font-bangla">মাস্টার অডিও মিক্সার (Master Mixer)</h3>
            </div>
            <span className="text-[10px] font-mono text-cyan-300 bg-black/40 px-2 py-0.5 rounded border border-gray-800">
              Zero Clipping Protected
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Original */}
            <div className="p-4 rounded-xl bg-black/50 border border-gray-800 space-y-2">
              <div className="flex justify-between text-xs text-gray-300">
                <span className="font-bangla font-semibold">ভিডিওর মূল সাউন্ড</span>
                <span className="font-mono text-purple-400">{audio.originalVolume}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={audio.originalVolume}
                onChange={(e) =>
                  onUpdateProject({
                    audio: { ...audio, originalVolume: parseInt(e.target.value) },
                  })
                }
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Voiceover */}
            <div className="p-4 rounded-xl bg-black/50 border border-gray-800 space-y-2">
              <div className="flex justify-between text-xs text-gray-300">
                <span className="font-bangla font-semibold">AI বাংলা নারেশন</span>
                <span className="font-mono text-blue-400">{audio.voiceoverVolume}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={150}
                value={audio.voiceoverVolume}
                onChange={(e) =>
                  onUpdateProject({
                    audio: { ...audio, voiceoverVolume: parseInt(e.target.value) },
                  })
                }
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* BGM */}
            <div className="p-4 rounded-xl bg-black/50 border border-gray-800 space-y-2">
              <div className="flex justify-between text-xs text-gray-300">
                <span className="font-bangla font-semibold">ব্যাকগ্রাউন্ড মিউজিক (BGM)</span>
                <span className="font-mono text-cyan-400">{audio.bgmVolume}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={audio.bgmVolume}
                onChange={(e) =>
                  onUpdateProject({
                    audio: { ...audio, bgmVolume: parseInt(e.target.value) },
                  })
                }
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-cyan-500"
              />
            </div>
          </div>

          {/* Ducking & Fades */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-900/40 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white font-bangla block">
                  স্মার্ট অডিও ডাকিং (Sidechain Ducking)
                </span>
                <span className="text-[10px] text-gray-400 font-bangla">
                  ভয়েস চলাকালে ব্যাকগ্রাউন্ড মিউজিক স্বয়ংক্রিয়ভাবে ডিম করবে
                </span>
              </div>
              <button
                onClick={() =>
                  onUpdateProject({
                    audio: { ...audio, audioDucking: !audio.audioDucking },
                  })
                }
                className={`w-10 h-5 rounded-full transition-colors relative ${
                  audio.audioDucking ? 'bg-purple-600' : 'bg-gray-800'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    audio.audioDucking ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-gray-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white font-bangla block">
                  ফেড-ইন ও ফেড-আউট (Fade In/Out)
                </span>
                <span className="text-[10px] text-gray-400 font-bangla">
                  মিউজিক মসৃণভাবে শুরু ও শেষ হবে
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-[10px] text-gray-400 font-mono">1.5s Ease</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Royalty-Free Natok BGM Library */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white font-bangla flex items-center space-x-2">
            <Disc className="w-4 h-4 text-cyan-400" />
            <span>নাটক ব্যাকগ্রাউন্ড মিউজিক লাইব্রেরি (BGM Presets)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {bgmPresets.map((bgm) => {
              const isSelected = audio.bgmUrl === bgm.url;
              const isCurrentPlaying = playingUrl === bgm.url;

              return (
                <div
                  key={bgm.id}
                  className={`p-4 rounded-2xl bg-[#121522] border transition-all flex flex-col justify-between space-y-3 ${
                    isSelected ? 'border-cyan-500/80 shadow-lg shadow-cyan-950/40' : 'border-gray-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider block">
                        {bgm.category}
                      </span>
                      <h4 className="text-xs font-bold text-white font-bangla mt-0.5">{bgm.title}</h4>
                    </div>

                    <button
                      onClick={() => togglePreview(bgm.url)}
                      className="p-2 rounded-full bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500 hover:text-black transition-colors"
                      title="শুনুন"
                    >
                      {isCurrentPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-800/80">
                    <span className="text-[10px] font-mono text-gray-400">{bgm.duration}s Loop</span>
                    <button
                      onClick={() => selectBgm(bgm.url, bgm.title)}
                      className={`px-3 py-1 rounded-lg text-xs font-bangla font-semibold transition-all ${
                        isSelected
                          ? 'bg-cyan-500 text-black font-bold'
                          : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                      }`}
                    >
                      {isSelected ? 'যুক্ত আছে ✓' : 'ব্যবহার করুন'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Dramatic Sound Effects SFX */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-white font-bangla flex items-center space-x-2">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span>নাটকীয় সাউন্ড ইফেক্টস (Dramatic SFX)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {sfxPresets.map((sfx) => {
              const isSelected = audio.sfxUrl === sfx.url;
              const isCurrentPlaying = playingUrl === sfx.url;

              return (
                <div
                  key={sfx.id}
                  className={`p-4 rounded-2xl bg-[#121522] border transition-all flex flex-col justify-between space-y-3 ${
                    isSelected ? 'border-yellow-500/80' : 'border-gray-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-yellow-400 uppercase tracking-wider block">
                        {sfx.category}
                      </span>
                      <h4 className="text-xs font-bold text-white font-bangla mt-0.5">{sfx.title}</h4>
                    </div>

                    <button
                      onClick={() => togglePreview(sfx.url)}
                      className="p-2 rounded-full bg-yellow-500/20 text-yellow-300 hover:bg-yellow-500 hover:text-black transition-colors"
                    >
                      {isCurrentPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-800/80">
                    <span className="text-[10px] font-mono text-gray-400">{sfx.duration}s</span>
                    <button
                      onClick={() => selectSfx(sfx.url, sfx.title)}
                      className={`px-3 py-1 rounded-lg text-xs font-bangla font-semibold transition-all ${
                        isSelected
                          ? 'bg-yellow-500 text-black font-bold'
                          : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                      }`}
                    >
                      {isSelected ? 'যুক্ত আছে ✓' : 'ব্যবহার করুন'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
