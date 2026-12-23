import React, { useState, useEffect } from 'react';
import {
  Download,
  Film,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Play,
  Clock,
  Gauge,
  Sliders,
  Share2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Project, RenderJobStatus } from '../types';
import { defaultVideoEffects, defaultBrandingConfig, defaultAudioConfig } from '../utils/defaults';
import { api } from '../services/api';

interface ExportCenterProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNavigateTab: (tab: string) => void;
}

export const ExportCenter: React.FC<ExportCenterProps> = ({
  project,
  onUpdateProject,
  onNavigateTab,
}) => {
  const [preset, setPreset] = useState<'youtube-shorts' | 'facebook-reels' | 'youtube-landscape' | 'square' | 'custom'>('youtube-shorts');
  const [resolution, setResolution] = useState<{ width: number; height: number }>({ width: 1080, height: 1920 });
  const [fps, setFps] = useState<number>(30);
  const [quality, setQuality] = useState<'1080p' | '720p'>('1080p');
  const [videoBitrate, setVideoBitrate] = useState<'8000k' | '4000k' | '2000k'>('4000k');
  const [audioBitrate, setAudioBitrate] = useState<'192k' | '128k'>('192k');
  const [outputFilename, setOutputFilename] = useState(`natok_video_${Date.now()}`);

  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<RenderJobStatus | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [renderHistory, setRenderHistory] = useState<any[]>([]);

  // Update resolution when preset changes
  const handlePresetSelect = (p: typeof preset) => {
    setPreset(p);
    if (p === 'youtube-shorts' || p === 'facebook-reels') {
      setResolution({ width: 1080, height: 1920 });
    } else if (p === 'youtube-landscape') {
      setResolution({ width: 1920, height: 1080 });
    } else if (p === 'square') {
      setResolution({ width: 1080, height: 1080 });
    }
  };

  // Poll job status
  useEffect(() => {
    if (!activeJobId) return;

    const interval = setInterval(async () => {
      try {
        const status = await api.getRenderStatus(activeJobId);
        setJobStatus(status);

        if (status.status === 'completed') {
          clearInterval(interval);
          setActiveJobId(null);
          // Trigger victory confetti!
          try {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 },
            });
          } catch (e) {}

          setRenderHistory((prev) => [
            {
              id: status.id,
              url: status.outputUrl,
              filename: `${outputFilename}.mp4`,
              preset,
              date: new Date().toLocaleTimeString(),
            },
            ...prev,
          ]);
        } else if (status.status === 'failed' || status.status === 'cancelled') {
          clearInterval(interval);
          setActiveJobId(null);
        }
      } catch (e) {
        console.error('Polling error', e);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [activeJobId, outputFilename, preset]);

  const handleStartRender = async () => {
    try {
      setIsStarting(true);
      setJobStatus({
        id: 'init',
        status: 'queued',
        progress: 0,
        stage: 'রেন্ডারিং টাস্ক শুরু হচ্ছে...',
      });

      const res = await api.startRender({
        projectId: project.id,
        preset,
        aspectRatio: resolution.width < resolution.height ? '9:16' : resolution.width === resolution.height ? '1:1' : '16:9',
        resolution,
        fps,
        videoBitrate,
        audioBitrate,
        outputFilename,
        videoEffects: project.videoEffects || defaultVideoEffects,
        subtitles: project.subtitles || [],
        branding: project.branding || defaultBrandingConfig,
        audio: project.audio || defaultAudioConfig,
        extraFrames: project.extraFrames || [],
        primaryVideo: project.primaryVideo,
      });

      if (res.jobId) {
        setActiveJobId(res.jobId);
      }
    } catch (err: any) {
      console.error(err);
      setJobStatus({
        id: 'err',
        status: 'failed',
        progress: 0,
        stage: 'রেন্ডারিং ব্যর্থ হয়েছে',
        error: err.message,
      });
    } finally {
      setIsStarting(false);
    }
  };

  const handleCancelRender = async () => {
    if (activeJobId) {
      await api.cancelRender(activeJobId);
      setActiveJobId(null);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-[#0b0d14] text-gray-100">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-semibold mb-2">
              <Download className="w-3.5 h-3.5" />
              <span>FFmpeg H.264 / AAC Native Hardware Render Engine</span>
            </div>
            <h1 className="text-2xl font-bold font-bangla text-white">
              এক্সপোর্ট ও রেন্ডার সেন্টার
            </h1>
            <p className="text-sm font-bangla text-gray-400 mt-1">
              ইউটিউব শর্টস, ফেসবুক রিলস এবং পূর্ণাঙ্গ নাটকের জন্য হাই-কোয়ালিটি MP4 ভিডিও এক্সপোর্ট করুন
            </p>
          </div>
        </div>

        {/* Live Rendering Status Banner (if active) */}
        {jobStatus && (
          <div
            className={`p-6 rounded-2xl border transition-all shadow-2xl ${
              jobStatus.status === 'completed'
                ? 'bg-gradient-to-r from-emerald-950/60 via-[#121522] to-cyan-950/40 border-emerald-500/50'
                : jobStatus.status === 'failed'
                ? 'bg-red-950/40 border-red-500/50'
                : 'bg-gradient-to-r from-purple-950/60 via-[#121522] to-blue-950/60 border-purple-500/50'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                {jobStatus.status === 'completed' ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                ) : jobStatus.status === 'failed' ? (
                  <XCircle className="w-6 h-6 text-red-400 shrink-0" />
                ) : (
                  <div className="w-6 h-6 rounded-full border-2 border-purple-400 border-t-transparent animate-spin shrink-0" />
                )}
                <div>
                  <h3 className="text-sm font-bold text-white font-bangla">
                    {jobStatus.status === 'completed'
                      ? 'রেন্ডারিং সফলভাবে সম্পন্ন হয়েছে!'
                      : jobStatus.status === 'failed'
                      ? 'রেন্ডারিং ত্রুটি'
                      : 'ভিডিও রেন্ডারিং ও এনকোডিং চলছে...'}
                  </h3>
                  <p className="text-xs text-gray-300 font-mono mt-0.5">
                    {jobStatus.stage}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <span className="text-lg font-mono font-bold text-cyan-300">
                  {jobStatus.progress}%
                </span>

                {activeJobId && (
                  <button
                    onClick={handleCancelRender}
                    className="px-3 py-1.5 rounded-lg bg-red-950 hover:bg-red-900 border border-red-800 text-red-300 text-xs font-bangla transition-colors"
                  >
                    বাতিল করুন
                  </button>
                )}
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2.5 bg-black/60 rounded-full overflow-hidden border border-gray-800">
              <div
                className={`h-full transition-all duration-300 rounded-full ${
                  jobStatus.status === 'completed'
                    ? 'bg-emerald-500'
                    : jobStatus.status === 'failed'
                    ? 'bg-red-500'
                    : 'bg-gradient-to-r from-purple-500 via-indigo-500 to-cyan-400'
                }`}
                style={{ width: `${jobStatus.progress}%` }}
              />
            </div>

            {/* Error detail */}
            {jobStatus.error && (
              <p className="text-xs text-red-400 font-mono mt-2">{jobStatus.error}</p>
            )}

            {/* Download button if completed */}
            {jobStatus.status === 'completed' && jobStatus.outputUrl && (
              <div className="mt-4 pt-4 border-t border-gray-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-2 text-xs text-emerald-300 font-bangla">
                  <span>ফাইলটি আপনার ডিভাইসে সেভ করতে ডাউনলোড বাটনে ক্লিক করুন</span>
                </div>

                <div className="flex items-center space-x-2">
                  <a
                    href={jobStatus.outputUrl}
                    download={`${outputFilename}.mp4`}
                    className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bangla font-bold text-xs shadow-lg shadow-emerald-600/30 transition-transform hover:scale-105 active:scale-95"
                  >
                    <Download className="w-4 h-4" />
                    <span>রেন্ডার করা MP4 ডাউনলোড করুন</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Export Configuration Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Presets Column */}
          <div className="space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono block">
              1. Platform Presets (প্ল্যাটফর্ম সিলেক্ট করুন)
            </span>

            <div className="space-y-2.5">
              {[
                {
                  id: 'youtube-shorts',
                  name: 'YouTube Shorts',
                  res: '1080 × 1920',
                  ratio: '9:16',
                  desc: 'ভার্টিকাল রিলস ও শর্টসের জন্য সেরা',
                },
                {
                  id: 'facebook-reels',
                  name: 'Facebook Reels',
                  res: '1080 × 1920',
                  ratio: '9:16',
                  desc: 'মেটা ফেসবুক রিলস অ্যালগরিদম অপ্টিমাইজড',
                },
                {
                  id: 'youtube-landscape',
                  name: 'YouTube Landscape (ফুল ড্রামা)',
                  res: '1920 × 1080',
                  ratio: '16:9',
                  desc: 'ফুল এইচডি ল্যান্ডস্কেপ ভিডিও',
                },
                {
                  id: 'square',
                  name: 'Square Video (স্কয়ার)',
                  res: '1080 × 1080',
                  ratio: '1:1',
                  desc: 'ইনস্টাগ্রাম ও ফেসবুক পোস্টের জন্য',
                },
              ].map((p) => {
                const isSelected = preset === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => handlePresetSelect(p.id as any)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-purple-950/40 border-purple-500 shadow-lg shadow-purple-950/30 ring-1 ring-purple-500/50'
                        : 'bg-[#121522] border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white font-bangla">{p.name}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gray-800 text-cyan-300">
                        {p.ratio}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-1 text-[11px] text-gray-400">
                      <span className="font-mono">{p.res}</span>
                      <span className="font-bangla text-[10px] text-gray-500">{p.desc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Technical Specs & Encoding Settings */}
          <div className="lg:col-span-2 space-y-5 p-6 rounded-2xl bg-[#121522] border border-gray-800 shadow-xl">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono block pb-2 border-b border-gray-800">
              2. Technical Encoding Parameters (কোডিং স্পেক্স)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Output filename */}
              <div className="sm:col-span-2">
                <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                  আউটপুট ফাইলের নাম (Filename)
                </label>
                <div className="flex items-center bg-black/60 border border-gray-800 rounded-xl overflow-hidden focus-within:border-purple-500">
                  <input
                    type="text"
                    value={outputFilename}
                    onChange={(e) => setOutputFilename(e.target.value.replace(/[^a-zA-Z0-9_-]/g, '_'))}
                    className="w-full bg-transparent p-2.5 text-xs font-mono text-white focus:outline-none"
                  />
                  <span className="px-3 text-xs font-mono text-gray-500 bg-gray-900 border-l border-gray-800">
                    .mp4
                  </span>
                </div>
              </div>

              {/* Quality / Resolution */}
              <div>
                <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                  রেজুলেশন কোয়ালিটি
                </label>
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value as any)}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                >
                  <option value="1080p">1080p Full HD (Crystal Clear)</option>
                  <option value="720p">720p HD (Faster Render)</option>
                </select>
              </div>

              {/* Framerate FPS */}
              <div>
                <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                  ফ্রেমরেট (Frame Rate)
                </label>
                <select
                  value={fps}
                  onChange={(e) => setFps(parseInt(e.target.value))}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                >
                  <option value={30}>30 FPS (Standard Online)</option>
                  <option value={60}>60 FPS (Ultra Smooth Drama)</option>
                  <option value={24}>24 FPS (Cinematic Motion)</option>
                </select>
              </div>

              {/* Video Bitrate */}
              <div>
                <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                  ভিডিও বিটরেট (Bitrate)
                </label>
                <select
                  value={videoBitrate}
                  onChange={(e) => setVideoBitrate(e.target.value as any)}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                >
                  <option value="8000k">8,000 Kbps (High Quality)</option>
                  <option value="4000k">4,000 Kbps (Recommended)</option>
                  <option value="2000k">2,000 Kbps (Lightweight)</option>
                </select>
              </div>

              {/* Audio Bitrate */}
              <div>
                <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                  অডিও এনকোডিং (AAC)
                </label>
                <select
                  value={audioBitrate}
                  onChange={(e) => setAudioBitrate(e.target.value as any)}
                  className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
                >
                  <option value="192k">192 Kbps (Studio Quality)</option>
                  <option value="128k">128 Kbps (Standard)</option>
                </select>
              </div>
            </div>

            {/* Inclusions summary */}
            <div className="p-3.5 rounded-xl bg-black/40 border border-gray-800 text-[11px] text-gray-400 space-y-1">
              <span className="font-bangla font-bold text-gray-300 block">
                এই এক্সপোর্টে স্বয়ংক্রিয়ভাবে প্রসেস হবে:
              </span>
              <ul className="list-disc list-inside space-y-0.5 font-bangla text-gray-400">
                <li>কালার গ্রেডিং ফিল্টার (উজ্জ্বলতা: {project.videoEffects.brightness}%, কনট্রাস্ট: {project.videoEffects.contrast}%)</li>
                <li>বাংলা সাবটাইটেল ওভারলে ({project.subtitles.length} টি সাবটাইটেল)</li>
                <li>চ্যানেল ওয়াটারমার্ক: "{project.branding.watermarkText}" ({project.branding.position})</li>
                <li>অডিও ডাকিং সহ ব্যাকগ্রাউন্ড মিউজিক ও ভয়েসওভার মিক্সিং</li>
              </ul>
            </div>

            {/* Launch Render Button */}
            <div className="pt-2">
              <button
                onClick={handleStartRender}
                disabled={Boolean(activeJobId) || isStarting}
                className="w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bangla font-bold text-sm shadow-xl shadow-purple-600/30 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50"
              >
                <Film className={`w-4 h-4 ${isStarting ? 'animate-spin' : ''}`} />
                <span>
                  {activeJobId ? 'রেন্ডারিং চলমান...' : 'FFmpeg দিয়ে ফাইনাল ভিডিও রেন্ডার শুরু করুন'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Previous Exports in this session */}
        {renderHistory.length > 0 && (
          <div className="space-y-4 pt-4">
            <h3 className="text-base font-bold text-white font-bangla">
              এই সেশনে সফলভাবে এক্সপোর্ট হওয়া ভিডিওসমূহ ({renderHistory.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {renderHistory.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#121522] border border-gray-800 space-y-3"
                >
                  <div className="aspect-video bg-black rounded-xl overflow-hidden relative">
                    <video src={item.url} controls className="w-full h-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-white truncate max-w-[140px]">
                      {item.filename}
                    </span>
                    <a
                      href={item.url}
                      download={item.filename}
                      className="p-1.5 rounded-lg bg-purple-600 text-white hover:bg-purple-500 transition-colors"
                      title="ডাউনলোড"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
