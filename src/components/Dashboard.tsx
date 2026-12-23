import React, { useState } from 'react';
import {
  Plus,
  Upload,
  Sparkles,
  Mic,
  Film,
  FolderOpen,
  Trash2,
  Copy,
  Clock,
  Play,
  Download,
  Calendar,
  Layers,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Project } from '../types';

interface DashboardProps {
  projects: Project[];
  activeProject: Project | null;
  onSelectProject: (id: string) => void;
  onCreateProject: () => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onImportVideo: () => void;
  onNavigateTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  activeProject,
  onSelectProject,
  onCreateProject,
  onDuplicateProject,
  onDeleteProject,
  onImportVideo,
  onNavigateTab,
}) => {
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-[#0b0d14] text-gray-100">
      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-8">
        {/* Hero Welcome Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-950/70 via-indigo-950/50 to-slate-900 border border-purple-500/30 p-4 sm:p-6 lg:p-8 shadow-2xl">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-purple-600/10 blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-xs font-bangla font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Soft Cloud BD — পেশাদার বাংলা নাটক ও রিলস অটোমেশন স্টুডিও</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-bangla">
                স্বাগতম, <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-300 bg-clip-text text-transparent">Natok Automation Pro V2</span> তে
              </h1>
              <p className="text-sm text-gray-300 font-bangla leading-relaxed">
                আপনার নাটকের ফুটেজ আপলোড করুন, জেমিনাই AI দিয়ে স্বয়ংক্রিয় চিত্রনাট্য ও বাংলা ভয়েসওভার তৈরি করুন, দৃশ্য ক্যাপচার করুন এবং এক ক্লিকেই ৯:১৬ ইউটিউব শর্টস ও ফেসবুক রিলস রেন্ডার করুন।
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
              <button
                onClick={onCreateProject}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bangla font-semibold text-sm shadow-lg shadow-purple-600/40 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>নতুন প্রজেক্ট তৈরি করুন</span>
              </button>

              <button
                onClick={onImportVideo}
                className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-gray-800/90 hover:bg-gray-700/90 border border-gray-700 text-gray-200 hover:text-white font-bangla font-semibold text-sm transition-all"
              >
                <Upload className="w-4 h-4 text-cyan-400" />
                <span>ভিডিও ইমপোর্ট</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Launch Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            onClick={() => onNavigateTab('story')}
            className="p-5 rounded-xl bg-[#121522] border border-gray-800 hover:border-purple-500/60 transition-all cursor-pointer group shadow-lg hover:shadow-purple-950/30"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-lg bg-purple-600/20 text-purple-400 group-hover:scale-110 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-800/50">
                AI Powered
              </span>
            </div>
            <h3 className="text-sm font-bold text-white font-bangla group-hover:text-purple-300 transition-colors">
              AI গল্প ও চিত্রনাট্য তৈরি
            </h3>
            <p className="text-xs text-gray-400 font-bangla mt-1">
              যেকোনো টপিক থেকে পূর্ণাঙ্গ বাংলা ডায়ালগ ও দৃশ্যমালা প্রস্তুত করুন
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('voice')}
            className="p-5 rounded-xl bg-[#121522] border border-gray-800 hover:border-blue-500/60 transition-all cursor-pointer group shadow-lg hover:shadow-blue-950/30"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-lg bg-blue-600/20 text-blue-400 group-hover:scale-110 transition-transform">
                <Mic className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-blue-950/80 text-blue-300 border border-blue-800/50">
                Bangla TTS
              </span>
            </div>
            <h3 className="text-sm font-bold text-white font-bangla group-hover:text-blue-300 transition-colors">
              AI বাংলা ভয়েস স্টুডিও
            </h3>
            <p className="text-xs text-gray-400 font-bangla mt-1">
              আবেগঘন নারেশন, স্পিড ও পিচ কন্ট্রোল দিয়ে অডিও ভয়েসওভার বানান
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('frames')}
            className="p-5 rounded-xl bg-[#121522] border border-gray-800 hover:border-cyan-500/60 transition-all cursor-pointer group shadow-lg hover:shadow-cyan-950/30"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-lg bg-cyan-600/20 text-cyan-400 group-hover:scale-110 transition-transform">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-950/80 text-cyan-300 border border-cyan-800/50">
                Auto Extract
              </span>
            </div>
            <h3 className="text-sm font-bold text-white font-bangla group-hover:text-cyan-300 transition-colors">
              অটো স্ক্রিনশট ক্যাপচার
            </h3>
            <p className="text-xs text-gray-400 font-bangla mt-1">
              প্রতি N সেকেন্ডে নাটক থেকে হাই-রেজুলেশন ফ্রেম জেনারেট ও ডাউনলোড
            </p>
          </div>

          <div
            onClick={() => onNavigateTab('export')}
            className="p-5 rounded-xl bg-[#121522] border border-gray-800 hover:border-emerald-500/60 transition-all cursor-pointer group shadow-lg hover:shadow-emerald-950/30"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2.5 rounded-lg bg-emerald-600/20 text-emerald-400 group-hover:scale-110 transition-transform">
                <Download className="w-5 h-5" />
              </div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/50">
                FFmpeg 60FPS
              </span>
            </div>
            <h3 className="text-sm font-bold text-white font-bangla group-hover:text-emerald-300 transition-colors">
              এক্সপোর্ট ও রেন্ডার সেন্টার
            </h3>
            <p className="text-xs text-gray-400 font-bangla mt-1">
              YouTube Shorts, FB Reels ও 1080p MP4 দ্রুত রেন্ডার ও ডাউনলোড
            </p>
          </div>
        </div>

        {/* Project Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Film className="w-5 h-5 text-purple-400" />
              <h2 className="text-lg font-bold text-white font-bangla">আপনার সংরক্ষিত প্রজেক্টসমূহ</h2>
              <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-gray-800 text-gray-300 border border-gray-700">
                মোট {projects.length} টি প্রজেক্ট
              </span>
            </div>

            <button
              onClick={onCreateProject}
              className="text-xs font-bangla text-purple-400 hover:text-purple-300 flex items-center gap-1 font-semibold hover:underline"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>নতুন প্রজেক্ট</span>
            </button>
          </div>

          {projects.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[#121522]/60 border border-dashed border-gray-800">
              <Film className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-base font-bangla font-semibold text-gray-300">কোনো প্রজেক্ট পাওয়া যায়নি</p>
              <p className="text-xs font-bangla text-gray-500 mt-1">
                আপনার প্রথম নাটক ভিডিও তৈরির জন্য নতুন প্রজেক্ট তৈরি করুন।
              </p>
              <button
                onClick={onCreateProject}
                className="mt-4 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bangla font-semibold"
              >
                নতুন প্রজেক্ট শুরু করুন
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((proj) => {
                const isActive = activeProject?.id === proj.id;
                const thumb = proj.primaryVideo?.thumbnailUrl || proj.frames?.[0]?.url || null;

                return (
                  <div
                    key={proj.id}
                    className={`rounded-2xl overflow-hidden bg-[#121522] border transition-all duration-200 flex flex-col justify-between group ${
                      isActive
                        ? 'border-purple-500/80 ring-2 ring-purple-500/20 shadow-xl shadow-purple-950/40'
                        : 'border-gray-800/80 hover:border-gray-700 hover:shadow-lg'
                    }`}
                  >
                    {/* Thumbnail banner */}
                    <div
                      onClick={() => onSelectProject(proj.id)}
                      className="relative h-44 bg-gray-950 cursor-pointer overflow-hidden flex items-center justify-center"
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={proj.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-gray-600 space-y-2">
                          <Film className="w-8 h-8 opacity-40" />
                          <span className="text-xs font-bangla">কোনো প্রিভিউ মিডিয়া নেই</span>
                        </div>
                      )}

                      {/* Aspect Ratio Badge */}
                      <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[11px] font-mono text-white border border-white/10">
                        {proj.aspectRatio}
                      </div>

                      {/* Duration badge */}
                      <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[11px] font-mono text-cyan-300 border border-white/10 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{proj.duration}s</span>
                      </div>

                      {/* Active indicator */}
                      {isActive && (
                        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-purple-600 text-[10px] font-bangla text-white font-bold shadow-md">
                          বর্তমান প্রজেক্ট
                        </div>
                      )}

                      {/* Play overlay button on hover */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </div>
                      </div>
                    </div>

                    {/* Project Details */}
                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h3
                          onClick={() => onSelectProject(proj.id)}
                          className="text-sm font-bold font-bangla text-white hover:text-purple-300 transition-colors cursor-pointer line-clamp-1"
                        >
                          {proj.name}
                        </h3>
                        <p className="text-xs text-gray-400 font-bangla mt-1 line-clamp-2">
                          {proj.description || 'নাটক অটোমেশন প্রজেক্ট'}
                        </p>
                      </div>

                      {/* Metadata tags */}
                      <div className="flex items-center justify-between text-[11px] text-gray-500 pt-3 border-t border-gray-800/80">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{new Date(proj.updatedAt || proj.createdAt).toLocaleDateString('bn-BD')}</span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => onDuplicateProject(proj.id)}
                            title="প্রজেক্ট কপি করুন"
                            className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>

                          {deleteConfirmId === proj.id ? (
                            <div className="flex items-center space-x-1 bg-red-950/80 px-2 py-1 rounded border border-red-800">
                              <span className="text-[10px] text-red-300 font-bangla">মুছবেন?</span>
                              <button
                                onClick={() => {
                                  onDeleteProject(proj.id);
                                  setDeleteConfirmId(null);
                                }}
                                className="text-[10px] text-white font-bold bg-red-600 px-1.5 py-0.5 rounded hover:bg-red-500"
                              >
                                হ্যাঁ
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="text-[10px] text-gray-300 hover:text-white px-1"
                              >
                                না
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(proj.id)}
                              title="প্রজেক্ট মুছে ফেলুন"
                              className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => {
                              onSelectProject(proj.id);
                              onNavigateTab('editor');
                            }}
                            className="ml-1 px-2.5 py-1 rounded-md bg-purple-600/30 hover:bg-purple-600 text-purple-300 hover:text-white text-xs font-bangla font-semibold transition-all"
                          >
                            এডিট করুন
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
