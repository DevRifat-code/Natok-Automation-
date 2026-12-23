import React, { useState } from 'react';
import {
  Zap,
  Play,
  Volume2,
  ZoomIn,
  Clock,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
  Film,
} from 'lucide-react';
import { Project, HookConfig } from '../types';
import { defaultHookConfig } from '../utils/defaults';
import { api } from '../services/api';

interface HookVideoPanelProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNavigateTab: (tab: string) => void;
}

export const HookVideoPanel: React.FC<HookVideoPanelProps> = ({
  project,
  onUpdateProject,
  onNavigateTab,
}) => {
  const [hook, setHook] = useState<HookConfig>(project.hook || defaultHookConfig);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const durations = [3, 5, 10, 15];
  const animations = [
    { id: 'neon-pulse', label: 'নিওন পালস (Neon Pulse)' },
    { id: 'pop', label: 'পপ-আপ জুম (Pop Jump)' },
    { id: 'slide-down', label: 'স্লাইড ডাউন (Slide Down)' },
    { id: 'fade', label: 'স্মুথ ফেড (Smooth Fade)' },
  ];

  const soundEffects = [
    { name: 'Dramatic Bass Boom', url: '/uploads/audio/sfx_dramatic_boom.mp3' },
    { name: 'Cinematic Whoosh', url: '/uploads/audio/sfx_whoosh.mp3' },
    { name: 'Tension Climax Riser', url: '/uploads/audio/sfx_tension_riser.mp3' },
  ];

  const handleGenerateHook = async () => {
    try {
      setIsGenerating(true);
      setErrorMsg(null);
      setSuccessMsg(null);

      const res = await api.generateHook({
        sourceVideoPath: project.primaryVideo?.url,
        duration: hook.duration,
        hookText: hook.hookText,
        soundEffectUrl: hook.soundEffectUrl,
        zoomEffect: hook.zoomEffect,
        slowMotion: hook.slowMotion,
        aspectRatio: project.aspectRatio,
      });

      if (res.success && res.hookUrl) {
        setPreviewUrl(res.hookUrl);
        setSuccessMsg('ভাইরাল হুক ক্লিপ সফলভাবে তৈরি হয়েছে!');

        // Update project
        onUpdateProject({
          hook: {
            ...hook,
            clipUrl: res.hookUrl,
          },
        });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'হুক ভিডিও তৈরিতে ব্যর্থ হয়েছে');
    } finally {
      setIsGenerating(false);
    }
  };

  const applyHookToTimeline = () => {
    onUpdateProject({
      hook: {
        ...hook,
        enabled: true,
      },
      timelineClips: [
        {
          id: 'tc-hook-' + Date.now(),
          track: 'video',
          name: `⚡ Hook (${hook.duration}s)`,
          start: 0,
          duration: hook.duration,
          sourceUrl: previewUrl || project.primaryVideo?.url,
          color: '#ef4444',
        },
        ...project.timelineClips.filter((c) => !c.name.includes('Hook')),
      ],
    });
    setSuccessMsg('হুক ভিডিও সফলভাবে মূল টাইমলাইনে যুক্ত করা হয়েছে!');
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-[#0b0d14] text-gray-100">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-mono font-semibold mb-2">
              <Zap className="w-3.5 h-3.5" />
              <span>3-Second Attention Retention Engine</span>
            </div>
            <h1 className="text-2xl font-bold font-bangla text-white">
              ভাইরাল হুক ভিডিও জেনারেটর
            </h1>
            <p className="text-sm font-bangla text-gray-400 mt-1">
              ইউটিউব শর্টস ও ফেসবুক রিলসে প্রথম ৩ সেকেন্ডে দর্শকের মনোযোগ আকর্ষণ করার জন্য আকর্ষণীয় হুক তৈরি করুন
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={applyHookToTimeline}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-red-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-white text-xs font-bangla font-semibold shadow-lg shadow-red-600/30 transition-all"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>মূল টাইমলাইনে যোগ করুন</span>
            </button>
          </div>
        </div>

        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 text-xs font-bangla flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
            <button
              onClick={() => onNavigateTab('editor')}
              className="underline font-bold hover:text-white"
            >
              এডিটরে প্রিভিউ দেখুন →
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Controls Form */}
          <div className="p-6 rounded-2xl bg-[#121522] border border-gray-800 shadow-xl space-y-5">
            {/* Hook text */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
                আকর্ষণীয় হুক টেক্সট (Catchy Hook Text)
              </label>
              <textarea
                value={hook.hookText}
                onChange={(e) => setHook({ ...hook, hookText: e.target.value })}
                rows={2}
                placeholder="যেমন: শেষ পর্যন্ত যা ঘটল দেখলে আপনার গায়ের লোম খাড়া হয়ে যাবে!"
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-3 text-xs font-bangla text-white focus:outline-none focus:border-red-500 leading-relaxed font-bold"
              />
            </div>

            {/* Hook Duration buttons */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
                হুক সময়কাল (Duration)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {durations.map((d) => (
                  <button
                    key={d}
                    onClick={() => setHook({ ...hook, duration: d })}
                    className={`py-2 rounded-xl text-xs font-mono font-bold transition-all border ${
                      hook.duration === d
                        ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/30'
                        : 'bg-black/40 text-gray-400 border-gray-800 hover:text-white'
                    }`}
                  >
                    {d} Seconds
                  </button>
                ))}
              </div>
            </div>

            {/* Title Animation */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
                টেক্সট অ্যানিমেশন স্টাইল
              </label>
              <select
                value={hook.titleAnimation}
                onChange={(e) => setHook({ ...hook, titleAnimation: e.target.value as any })}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500 font-bangla"
              >
                {animations.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sound Effects */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
                সাউন্ড ইফেক্ট (Impact SFX)
              </label>
              <select
                value={hook.soundEffectUrl || ''}
                onChange={(e) => setHook({ ...hook, soundEffectUrl: e.target.value })}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-red-500"
              >
                {soundEffects.map((sfx, idx) => (
                  <option key={idx} value={sfx.url}>
                    {sfx.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Toggles (Zoom & Slow Mo) */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                onClick={() => setHook({ ...hook, zoomEffect: !hook.zoomEffect })}
                className={`p-3 rounded-xl border text-left transition-all ${
                  hook.zoomEffect
                    ? 'bg-red-950/40 border-red-500 text-white'
                    : 'bg-black/40 border-gray-800 text-gray-400'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <ZoomIn className="w-4 h-4 text-yellow-400" />
                  <span className="text-xs font-bangla font-bold">ডায়নামিক জুম-ইন</span>
                </div>
                <span className="text-[10px] text-gray-500 mt-1 block">Zoompan effect</span>
              </button>

              <button
                onClick={() => setHook({ ...hook, slowMotion: !hook.slowMotion })}
                className={`p-3 rounded-xl border text-left transition-all ${
                  hook.slowMotion
                    ? 'bg-red-950/40 border-red-500 text-white'
                    : 'bg-black/40 border-gray-800 text-gray-400'
                }`}
              >
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bangla font-bold">স্লো মোশন</span>
                </div>
                <span className="text-[10px] text-gray-500 mt-1 block">0.75x Slow Motion</span>
              </button>
            </div>

            {/* Action button */}
            <button
              onClick={handleGenerateHook}
              disabled={isGenerating}
              className="w-full flex items-center justify-center space-x-2 py-3 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-purple-600 hover:from-red-500 hover:to-purple-500 text-white font-bangla font-bold text-sm shadow-xl shadow-red-600/30 transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'হুক রেন্ডার হচ্ছে...' : 'হুক ক্লিপ জেনারেট করুন'}</span>
            </button>

            {errorMsg && (
              <p className="text-xs text-red-400 font-bangla">{errorMsg}</p>
            )}
          </div>

          {/* Right Preview Player */}
          <div className="p-6 rounded-2xl bg-[#121522] border border-gray-800 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-xs font-bold text-gray-300 font-bangla block mb-3">
                হুক ভিডিও প্রিভিউ (Hook Preview)
              </span>

              <div className="relative aspect-[9/16] max-h-[460px] mx-auto bg-black rounded-xl overflow-hidden border border-gray-800 flex items-center justify-center shadow-2xl">
                {previewUrl ? (
                  <video
                    src={previewUrl}
                    controls
                    autoPlay
                    loop
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-6 text-center text-gray-500 space-y-2">
                    <Film className="w-10 h-10 mx-auto text-red-500/40" />
                    <p className="text-xs font-bangla text-gray-300">
                      হুক প্রিভিউ দেখার জন্য বামের বাটনে ক্লিক করুন
                    </p>
                  </div>
                )}

                {/* Simulated text banner overlay */}
                <div className="absolute top-12 left-4 right-4 pointer-events-none animate-pulse-soft">
                  <div className="bg-gradient-to-r from-red-600/90 via-purple-600/90 to-blue-600/90 p-3 rounded-xl text-center border border-white/20 shadow-2xl">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-yellow-300 block">
                      ★ ATTENTION HOOK ★
                    </span>
                    <span className="text-xs font-bangla font-extrabold text-white">
                      {hook.hookText}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center pt-2">
              <span className="text-[11px] text-gray-500 font-bangla">
                হুক ক্লিপ প্রস্তুত হওয়ার পর "মূল টাইমলাইনে যোগ করুন" বাটনে চাপ দিয়ে নাটকের শুরুতে প্লেসমেন্ট করুন
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
