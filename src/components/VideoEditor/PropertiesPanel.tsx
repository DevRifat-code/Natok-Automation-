import React, { useState } from 'react';
import {
  Sliders,
  Sun,
  Contrast,
  Droplets,
  Layers,
  FlipHorizontal,
  FlipVertical,
  Gauge,
  ZoomIn,
  Type,
  Music,
  Shield,
  Plus,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import { Project, VideoEffects, SubtitleItem } from '../../types';
import { defaultVideoEffects, defaultAudioConfig, defaultBrandingConfig } from '../../utils/defaults';

interface PropertiesPanelProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  project,
  onUpdateProject,
}) => {
  const [activeTab, setActiveTab] = useState<'effects' | 'subtitles' | 'audio' | 'branding'>('effects');
  const fx = project.videoEffects || defaultVideoEffects;
  const audio = project.audio || defaultAudioConfig;
  const branding = project.branding || defaultBrandingConfig;
  const subtitles = project.subtitles || [];

  const updateEffects = (patch: Partial<VideoEffects>) => {
    onUpdateProject({
      videoEffects: {
        ...fx,
        ...patch,
      },
    });
  };

  const resetEffects = () => {
    onUpdateProject({
      videoEffects: { ...defaultVideoEffects },
    });
  };

  // Subtitle management
  const addSubtitle = () => {
    const newSub: SubtitleItem = {
      id: 'sub-' + Date.now(),
      startTime: 0,
      endTime: 3,
      text: 'নতুন বাংলা সাবটাইটেল লিখুন',
      fontSize: 24,
      color: '#ffffff',
      outlineColor: '#000000',
      outlineWidth: 3,
      bgColor: 'rgba(0,0,0,0.6)',
      position: 'bottom',
      fontFamily: 'Hind Siliguri',
    };
    onUpdateProject({
      subtitles: [...subtitles, newSub],
    });
  };

  const updateSubtitle = (id: string, patch: Partial<SubtitleItem>) => {
    onUpdateProject({
      subtitles: subtitles.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    });
  };

  const removeSubtitle = (id: string) => {
    onUpdateProject({
      subtitles: subtitles.filter((s) => s.id !== id),
    });
  };

  return (
    <div className="w-full lg:w-80 bg-[#0d0f17] border-t lg:border-t-0 lg:border-l border-gray-800/80 p-3 sm:p-4 flex flex-col space-y-4 shrink-0 overflow-y-auto">
      {/* Top Header Tabs */}
      <div className="flex rounded-xl bg-gray-900/90 p-1 border border-gray-800 text-xs">
        <button
          onClick={() => setActiveTab('effects')}
          className={`flex-1 py-1.5 rounded-lg font-bangla font-semibold transition-all ${
            activeTab === 'effects' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          ইফেক্টস
        </button>
        <button
          onClick={() => setActiveTab('subtitles')}
          className={`flex-1 py-1.5 rounded-lg font-bangla font-semibold transition-all ${
            activeTab === 'subtitles' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          সাবটাইটেল
        </button>
        <button
          onClick={() => setActiveTab('audio')}
          className={`flex-1 py-1.5 rounded-lg font-bangla font-semibold transition-all ${
            activeTab === 'audio' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          অডিও মিক্স
        </button>
        <button
          onClick={() => setActiveTab('branding')}
          className={`flex-1 py-1.5 rounded-lg font-bangla font-semibold transition-all ${
            activeTab === 'branding' ? 'bg-purple-600 text-white shadow' : 'text-gray-400 hover:text-white'
          }`}
        >
          ব্র্যান্ডিং
        </button>
      </div>

      {/* 1. VIDEO EFFECTS TAB */}
      {activeTab === 'effects' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-300 font-bangla">ভিডিও কালার ও ভিজ্যুয়াল ফিল্টার</span>
            <button
              onClick={resetEffects}
              className="text-[10px] text-gray-500 hover:text-purple-400 flex items-center gap-1 font-mono"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Sliders */}
          <div className="space-y-3 bg-gray-900/60 p-3 rounded-xl border border-gray-800/80">
            {/* Brightness */}
            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="flex items-center gap-1.5 font-bangla">
                  <Sun className="w-3.5 h-3.5 text-amber-400" /> উজ্জ্বলতা (Brightness)
                </span>
                <span className="font-mono text-cyan-300">{fx.brightness}%</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                value={fx.brightness}
                onChange={(e) => updateEffects({ brightness: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Contrast */}
            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="flex items-center gap-1.5 font-bangla">
                  <Contrast className="w-3.5 h-3.5 text-blue-400" /> কনট্রাস্ট (Contrast)
                </span>
                <span className="font-mono text-cyan-300">{fx.contrast}%</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                value={fx.contrast}
                onChange={(e) => updateEffects({ contrast: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Saturation */}
            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="flex items-center gap-1.5 font-bangla">
                  <Droplets className="w-3.5 h-3.5 text-pink-400" /> স্যাচুরেশন (Color Saturation)
                </span>
                <span className="font-mono text-cyan-300">{fx.saturation}%</span>
              </div>
              <input
                type="range"
                min={-50}
                max={50}
                value={fx.saturation}
                onChange={(e) => updateEffects({ saturation: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Zoom */}
            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="flex items-center gap-1.5 font-bangla">
                  <ZoomIn className="w-3.5 h-3.5 text-emerald-400" /> জুম লেভেল (Zoom/Crop)
                </span>
                <span className="font-mono text-cyan-300">{(fx.zoom || 1).toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={1.8}
                step={0.05}
                value={fx.zoom || 1}
                onChange={(e) => updateEffects({ zoom: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Speed */}
            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="flex items-center gap-1.5 font-bangla">
                  <Gauge className="w-3.5 h-3.5 text-indigo-400" /> প্লেব্যাক স্পিড (Speed)
                </span>
                <span className="font-mono text-cyan-300">{fx.speed}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={fx.speed}
                onChange={(e) => updateEffects({ speed: parseFloat(e.target.value) })}
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>
          </div>

          {/* Toggle Filters */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => updateEffects({ grayscale: !fx.grayscale })}
              className={`p-2 rounded-xl border text-left transition-all ${
                fx.grayscale
                  ? 'bg-purple-900/40 border-purple-500 text-white'
                  : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <span className="font-bangla font-semibold block">সাদাকালো</span>
              <span className="text-[10px] text-gray-500">Grayscale B&W</span>
            </button>

            <button
              onClick={() => updateEffects({ sepia: !fx.sepia })}
              className={`p-2 rounded-xl border text-left transition-all ${
                fx.sepia
                  ? 'bg-purple-900/40 border-purple-500 text-white'
                  : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <span className="font-bangla font-semibold block">সেপিয়া ড্রামা</span>
              <span className="text-[10px] text-gray-500">Vintage Sepia</span>
            </button>

            <button
              onClick={() => updateEffects({ hFlip: !fx.hFlip })}
              className={`p-2 rounded-xl border text-left transition-all flex items-center justify-between ${
                fx.hFlip
                  ? 'bg-purple-900/40 border-purple-500 text-white'
                  : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <span className="font-bangla font-semibold">হরাইজন্টাল ফ্লিপ</span>
              <FlipHorizontal className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => updateEffects({ vFlip: !fx.vFlip })}
              className={`p-2 rounded-xl border text-left transition-all flex items-center justify-between ${
                fx.vFlip
                  ? 'bg-purple-900/40 border-purple-500 text-white'
                  : 'bg-gray-900/60 border-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              <span className="font-bangla font-semibold">ভার্টিকাল ফ্লিপ</span>
              <FlipVertical className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 2. SUBTITLES TAB */}
      {activeTab === 'subtitles' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-300 font-bangla">বাংলা সাবটাইটেল ওভারলে</span>
            <button
              onClick={addSubtitle}
              className="px-2 py-1 bg-purple-600/30 hover:bg-purple-600 text-purple-300 hover:text-white rounded-lg text-xs font-bangla flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3 h-3" /> সাবটাইটেল যোগ
            </button>
          </div>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {project.subtitles.length === 0 ? (
              <p className="text-xs font-bangla text-gray-500 text-center py-6">
                কোনো সাবটাইটেল নেই। ওপরের বাটনে ক্লিক করে যোগ করুন।
              </p>
            ) : (
              project.subtitles.map((sub, index) => (
                <div key={sub.id} className="p-3 bg-gray-900/70 border border-gray-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-gray-400">
                    <span className="font-bold text-purple-400 font-mono">#{index + 1}</span>
                    <button
                      onClick={() => removeSubtitle(sub.id)}
                      className="text-gray-500 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <textarea
                    value={sub.text}
                    onChange={(e) => updateSubtitle(sub.id, { text: e.target.value })}
                    rows={2}
                    className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs font-bangla text-white focus:outline-none focus:border-purple-500"
                    placeholder="সাবটাইটেল টেক্সট..."
                  />

                  {/* Timing & Position */}
                  <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                    <div>
                      <span className="text-gray-500 block">শুরু (s)</span>
                      <input
                        type="number"
                        step={0.5}
                        value={sub.startTime}
                        onChange={(e) => updateSubtitle(sub.id, { startTime: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-black/60 border border-gray-800 rounded p-1 text-white font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-gray-500 block">শেষ (s)</span>
                      <input
                        type="number"
                        step={0.5}
                        value={sub.endTime}
                        onChange={(e) => updateSubtitle(sub.id, { endTime: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-black/60 border border-gray-800 rounded p-1 text-white font-mono"
                      />
                    </div>
                    <div>
                      <span className="text-gray-500 block">অবস্থান</span>
                      <select
                        value={sub.position}
                        onChange={(e) => updateSubtitle(sub.id, { position: e.target.value as any })}
                        className="w-full bg-black/60 border border-gray-800 rounded p-1 text-white text-[10px]"
                      >
                        <option value="bottom">নিচে (Bottom)</option>
                        <option value="middle">মাঝে (Center)</option>
                        <option value="top">উপরে (Top)</option>
                      </select>
                    </div>
                  </div>

                  {/* Color & Size */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[10px] text-gray-400">রং:</span>
                      <input
                        type="color"
                        value={sub.color}
                        onChange={(e) => updateSubtitle(sub.id, { color: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                      />
                    </div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[10px] text-gray-400">সাইজ:</span>
                      <select
                        value={sub.fontSize}
                        onChange={(e) => updateSubtitle(sub.id, { fontSize: parseInt(e.target.value) })}
                        className="bg-black/60 border border-gray-800 rounded px-1.5 py-0.5 text-xs text-white"
                      >
                        <option value={18}>18px</option>
                        <option value={22}>22px</option>
                        <option value={26}>26px</option>
                        <option value={32}>32px</option>
                      </select>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 3. AUDIO MIX TAB */}
      {activeTab === 'audio' && (
        <div className="space-y-4">
          <span className="text-xs font-bold text-gray-300 font-bangla block">অডিও মিক্সার ও ডাক ফ্রিকোয়েন্সি</span>

          <div className="space-y-3 bg-gray-900/60 p-3 rounded-xl border border-gray-800/80">
            {/* Original Video Audio */}
            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="font-bangla">মূল ভিডিও সাউন্ড (Original)</span>
                <span className="font-mono text-cyan-300">{audio.originalVolume}%</span>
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

            {/* Voiceover Volume */}
            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="font-bangla">AI ভয়েসওভার (Narration)</span>
                <span className="font-mono text-cyan-300">{audio.voiceoverVolume}%</span>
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
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Background Music Volume */}
            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="font-bangla">ব্যাকগ্রাউন্ড মিউজিক (BGM)</span>
                <span className="font-mono text-cyan-300">{audio.bgmVolume}%</span>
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
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>
          </div>

          {/* Audio Ducking Toggle */}
          <div className="p-3 rounded-xl bg-purple-950/20 border border-purple-900/40 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-white font-bangla block">অটো অডিও ডাকিং (Audio Ducking)</span>
                <span className="text-[10px] text-gray-400 font-bangla">
                  ভয়েস চলাকালে ব্যাকগ্রাউন্ড মিউজিকের ভলিউম স্বয়ংক্রিয়ভাবে কমে যাবে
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
          </div>
        </div>
      )}

      {/* 4. BRANDING TAB */}
      {activeTab === 'branding' && (
        <div className="space-y-4">
          <span className="text-xs font-bold text-gray-300 font-bangla block">চ্যানেল ওয়াটারমার্ক ও লোগো</span>

          <div className="space-y-3 bg-gray-900/60 p-3 rounded-xl border border-gray-800/80">
            <div>
              <span className="text-xs text-gray-300 font-bangla block mb-1">ওয়াটারমার্ক টেক্সট</span>
              <input
                type="text"
                value={branding.watermarkText}
                onChange={(e) =>
                  onUpdateProject({
                    branding: { ...branding, watermarkText: e.target.value },
                  })
                }
                className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-purple-500 font-sans"
                placeholder="যেমন: Soft Cloud BD"
              />
            </div>

            <div>
              <span className="text-xs text-gray-300 font-bangla block mb-1">অবস্থান (Position)</span>
              <select
                value={branding.position}
                onChange={(e) =>
                  onUpdateProject({
                    branding: { ...branding, position: e.target.value as any },
                  })
                }
                className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="top-right">ডানে উপরে (Top-Right)</option>
                <option value="top-left">বামে উপরে (Top-Left)</option>
                <option value="bottom-right">ডানে নিচে (Bottom-Right)</option>
                <option value="bottom-left">বামে নিচে (Bottom-Left)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs text-gray-300 mb-1">
                <span className="font-bangla">স্বচ্ছতা (Opacity)</span>
                <span className="font-mono text-cyan-300">{branding.opacity}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={branding.opacity}
                onChange={(e) =>
                  onUpdateProject({
                    branding: { ...branding, opacity: parseInt(e.target.value) },
                  })
                }
                className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
