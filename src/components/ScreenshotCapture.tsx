import React, { useState } from 'react';
import {
  Camera,
  Download,
  Trash2,
  CheckSquare,
  Square,
  Clock,
  Sparkles,
  Layers,
  Archive,
  Image as ImageIcon,
  CheckCircle2,
  Eye,
  X,
  Play,
} from 'lucide-react';
import { Project, FrameItem } from '../types';
import { api } from '../services/api';

interface ScreenshotCaptureProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNavigateTab: (tab: string) => void;
}

export const ScreenshotCapture: React.FC<ScreenshotCaptureProps> = ({
  project,
  onUpdateProject,
  onNavigateTab,
}) => {
  const [interval, setInterval] = useState(2);
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(project.duration || 12);
  const [maxFrames, setMaxFrames] = useState(24);
  const [format, setFormat] = useState<'jpg' | 'png' | 'webp'>('jpg');
  const [quality, setQuality] = useState(2); // 1-31 in ffmpeg (2 is high quality)

  const [isCapturing, setIsCapturing] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const frames = project.frames || [];

  const handleCapture = async () => {
    const videoUrl = project.primaryVideo?.url;
    if (!videoUrl) {
      setStatusMessage('ফ্রেম ক্যাপচার করার পূর্বে দয়া করে একটি ভিডিও ফুটেজ সিলেক্ট করুন');
      return;
    }

    try {
      setIsCapturing(true);
      setStatusMessage('FFmpeg দিয়ে নির্ভুল টাইমস্ট্যাম্প অনুযায়ী ফ্রেম এক্সট্র্যাক্ট হচ্ছে...');

      const res = await api.captureFrames({
        videoPath: videoUrl,
        interval,
        startTime,
        endTime,
        maxFrames,
        format,
        quality,
      });

      if (res.success && res.frames) {
        const updatedFrames = [...frames, ...res.frames];
        onUpdateProject({ frames: updatedFrames });
        setStatusMessage(`সফলভাবে ${res.frames.length} টি হাই-রেজুলেশন ফ্রেম ক্যাপচার হয়েছে!`);
      }
    } catch (err: any) {
      console.error(err);
      setStatusMessage(err.message || 'ফ্রেম ক্যাপচার ব্যর্থ হয়েছে');
    } finally {
      setIsCapturing(false);
    }
  };

  const clearGallery = () => {
    onUpdateProject({ frames: [] });
    setSelectedIds(new Set());
    setStatusMessage('গ্যালারি খালি করা হয়েছে');
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === frames.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(frames.map((f) => f.id)));
    }
  };

  const deleteSelected = () => {
    const remaining = frames.filter((f) => !selectedIds.has(f.id));
    onUpdateProject({ frames: remaining });
    setSelectedIds(new Set());
    setStatusMessage('নির্বাচিত ফ্রেমসমূহ মুছে ফেলা হয়েছে');
  };

  const downloadSelectedZip = async () => {
    const targetFrames =
      selectedIds.size > 0 ? frames.filter((f) => selectedIds.has(f.id)) : frames;

    if (targetFrames.length === 0) return;

    try {
      setStatusMessage('ZIP আর্কাইভ প্রস্তুত হচ্ছে...');
      const urls = targetFrames.map((f) => f.url);
      const blob = await api.downloadFramesZip(urls);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `natok_frames_${Date.now()}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      setStatusMessage('ZIP ডাউনলোড সম্পন্ন হয়েছে');
    } catch (e: any) {
      setStatusMessage('ZIP তৈরিতে সমস্যা হয়েছে');
    }
  };

  const addSelectedToTimeline = () => {
    const targetFrames =
      selectedIds.size > 0 ? frames.filter((f) => selectedIds.has(f.id)) : frames;

    if (targetFrames.length === 0) return;

    let currentTimeCursor = 0;
    const newClips = targetFrames.map((f, i) => {
      const clipDuration = 3;
      const start = currentTimeCursor;
      currentTimeCursor += clipDuration;

      return {
        id: 'tc-img-' + Date.now() + '-' + i,
        track: 'image' as const,
        name: `Frame @ ${f.timeFormatted}`,
        start,
        duration: clipDuration,
        sourceUrl: f.url,
        color: '#ec4899',
      };
    });

    onUpdateProject({
      timelineClips: [
        ...project.timelineClips.filter((c) => c.track !== 'image'),
        ...newClips,
      ],
      extraFrames: targetFrames.map((f) => ({
        id: 'ef-' + f.id,
        url: f.url,
        duration: 3,
        transition: 'fade',
        kenBurns: 'zoom-in',
      })),
    });

    setStatusMessage(`${targetFrames.length} টি ছবি টাইমলাইনে যুক্ত করা হয়েছে`);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-[#0b0d14] text-gray-100">
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 text-xs font-mono font-semibold mb-2">
              <Camera className="w-3.5 h-3.5" />
              <span>FFmpeg High-Speed Precision Frame Extractor</span>
            </div>
            <h1 className="text-2xl font-bold font-bangla text-white">
              অটোমেটিক স্ক্রিনশট ফ্রেম ক্যাপচার ও গ্যালারি
            </h1>
            <p className="text-sm font-bangla text-gray-400 mt-1">
              ভিডিওর প্রতি N সেকেন্ডে নির্দিষ্ট ব্যবধানে নিখুঁত ছবি ক্যাপচার করুন এবং স্লাইডশো রিলস তৈরি করুন
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={downloadSelectedZip}
              disabled={frames.length === 0}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-gray-200 text-xs font-bangla font-semibold transition-colors"
            >
              <Archive className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                {selectedIds.size > 0 ? `সিলেক্টেড ZIP (${selectedIds.size})` : 'সব ZIP ডাউনলোড'}
              </span>
            </button>

            <button
              onClick={addSelectedToTimeline}
              disabled={frames.length === 0}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-40 text-white text-xs font-bangla font-semibold shadow-lg shadow-purple-600/30 transition-all"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>টাইমলাইনে যোগ করুন</span>
            </button>
          </div>
        </div>

        {/* Capture Control Panel */}
        <div className="p-6 rounded-2xl bg-[#121522] border border-gray-800 shadow-xl space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* Interval N seconds */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                প্রতি N সেকেন্ডে
              </label>
              <select
                value={interval}
                onChange={(e) => setInterval(parseFloat(e.target.value))}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value={1}>প্রতি ১ সেকেন্ড</option>
                <option value={2}>প্রতি ২ সেকেন্ড</option>
                <option value={3}>প্রতি ৩ সেকেন্ড</option>
                <option value={5}>প্রতি ৫ সেকেন্ড</option>
                <option value={10}>প্রতি ১০ সেকেন্ড</option>
              </select>
            </div>

            {/* Start Time */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                শুরু (Start Time)
              </label>
              <input
                type="number"
                min={0}
                step={1}
                value={startTime}
                onChange={(e) => setStartTime(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2 text-xs text-white font-mono"
              />
            </div>

            {/* End Time */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                শেষ (End Time)
              </label>
              <input
                type="number"
                min={1}
                step={1}
                value={endTime}
                onChange={(e) => setEndTime(Math.max(1, parseFloat(e.target.value) || 12))}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2 text-xs text-white font-mono"
              />
            </div>

            {/* Max Frames */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                সর্বোচ্চ ফ্রেম সংখ্যা
              </label>
              <select
                value={maxFrames}
                onChange={(e) => setMaxFrames(parseInt(e.target.value))}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2 text-xs text-white font-mono"
              >
                <option value={12}>12 Frames</option>
                <option value={24}>24 Frames</option>
                <option value={36}>36 Frames</option>
                <option value={60}>60 Frames</option>
              </select>
            </div>

            {/* Image Format */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                ছবির ফরম্যাট
              </label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as any)}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2 text-xs text-white font-mono"
              >
                <option value="jpg">JPG (Best Performance)</option>
                <option value="png">PNG (Lossless)</option>
                <option value="webp">WebP (Modern)</option>
              </select>
            </div>

            {/* Quality */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                ইমেজ কোয়ালিটি
              </label>
              <select
                value={quality}
                onChange={(e) => setQuality(parseInt(e.target.value))}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2 text-xs text-white font-mono"
              >
                <option value={2}>Ultra High (q:2)</option>
                <option value={5}>High (q:5)</option>
                <option value={10}>Standard (q:10)</option>
              </select>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-800/80">
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCapture}
                disabled={isCapturing}
                className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bangla font-bold text-xs shadow-lg shadow-cyan-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
              >
                <Camera className={`w-4 h-4 ${isCapturing ? 'animate-spin' : ''}`} />
                <span>{isCapturing ? 'ক্যাপচার হচ্ছে...' : 'ফ্রেম ক্যাপচার শুরু করুন'}</span>
              </button>

              {frames.length > 0 && (
                <button
                  onClick={clearGallery}
                  className="px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-red-400 text-xs font-bangla transition-colors"
                >
                  গ্যালারি ক্লিয়ার
                </button>
              )}
            </div>

            {statusMessage && (
              <span className="text-xs text-cyan-400 font-bangla animate-pulse-soft">
                {statusMessage}
              </span>
            )}
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <h3 className="text-base font-bold text-white font-bangla">
                ক্যাপচারকৃত ফ্রেমসমূহ ({frames.length} টি)
              </h3>
              {frames.length > 0 && (
                <button
                  onClick={toggleSelectAll}
                  className="text-xs text-purple-400 hover:underline font-bangla font-semibold flex items-center gap-1"
                >
                  {selectedIds.size === frames.length ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                  <span>{selectedIds.size === frames.length ? 'সব আনসিলেক্ট' : 'সব সিলেক্ট'}</span>
                </button>
              )}
            </div>

            {selectedIds.size > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-400 font-mono">
                  {selectedIds.size} টি সিলেক্টেড
                </span>
                <button
                  onClick={deleteSelected}
                  className="p-1.5 rounded-lg bg-red-950/60 border border-red-800 text-red-400 hover:bg-red-900 transition-colors"
                  title="সিলেক্টেড মুছুন"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {frames.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[#121522]/60 border border-dashed border-gray-800">
              <ImageIcon className="w-10 h-10 text-gray-600 mx-auto mb-2" />
              <p className="text-sm font-bangla text-gray-300 font-semibold">কোনো ফ্রেম নেই</p>
              <p className="text-xs font-bangla text-gray-500 mt-1">
                ওপরের কন্ট্রোল প্যানেল থেকে "ফ্রেম ক্যাপচার শুরু করুন" বাটনে চাপ দিন
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {frames.map((frame) => {
                const isSelected = selectedIds.has(frame.id);

                return (
                  <div
                    key={frame.id}
                    className={`group relative rounded-xl overflow-hidden bg-black/60 border transition-all ${
                      isSelected
                        ? 'border-purple-500 ring-2 ring-purple-500/30'
                        : 'border-gray-800 hover:border-gray-700'
                    }`}
                  >
                    <div
                      onClick={() => toggleSelect(frame.id)}
                      className="aspect-video cursor-pointer relative overflow-hidden"
                    >
                      <img
                        src={frame.url}
                        alt={frame.filename}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />

                      {/* Timestamp tag */}
                      <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-mono text-cyan-300 backdrop-blur-xs">
                        {frame.timeFormatted}
                      </div>

                      {/* Select Checkbox badge */}
                      <div className="absolute top-1.5 left-1.5">
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
                            isSelected ? 'bg-purple-600 text-white' : 'bg-black/60 text-transparent border border-white/30'
                          }`}
                        >
                          ✓
                        </div>
                      </div>
                    </div>

                    {/* Preview button */}
                    <div className="p-1.5 bg-[#121522] flex items-center justify-between text-[10px]">
                      <span className="font-mono text-gray-400 truncate max-w-[80px]">
                        {frame.filename.split('_').pop()}
                      </span>
                      <button
                        onClick={() => setPreviewImage(frame.url)}
                        className="text-gray-400 hover:text-white p-1"
                        title="বড় করে দেখুন"
                      >
                        <Eye className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Large Preview */}
        {previewImage && (
          <div
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl max-h-[85vh] bg-[#121522] rounded-2xl overflow-hidden border border-gray-800 p-2 shadow-2xl"
            >
              <button
                onClick={() => setPreviewImage(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black/90 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={previewImage}
                alt="Large preview"
                className="max-h-[80vh] w-auto object-contain rounded-xl"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
