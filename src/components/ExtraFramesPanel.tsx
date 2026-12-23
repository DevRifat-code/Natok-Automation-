import React, { useState, useRef } from 'react';
import {
  Images,
  Upload,
  Plus,
  Trash2,
  MoveUp,
  MoveDown,
  Sparkles,
  Layers,
  ZoomIn,
  Play,
  Film,
  CheckCircle2,
} from 'lucide-react';
import { Project, ExtraFrameItem } from '../types';
import { api } from '../services/api';

interface ExtraFramesPanelProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNavigateTab: (tab: string) => void;
}

export const ExtraFramesPanel: React.FC<ExtraFramesPanelProps> = ({
  project,
  onUpdateProject,
  onNavigateTab,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<ExtraFrameItem[]>(project.extraFrames || []);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const transitions = [
    { id: 'fade', label: 'স্মুথ ফেড (Crossfade)' },
    { id: 'zoom', label: 'ডায়নামিক জুম (Zoom Dissolve)' },
    { id: 'slide', label: 'হরাইজন্টাল স্লাইড (Slide)' },
    { id: 'dissolve', label: 'ক্লাসিক ডিসল্ভ (Dissolve)' },
  ];

  const kenBurnsOptions = [
    { id: 'zoom-in', label: 'কেন বার্নস জুম-ইন (Slow Zoom-in)' },
    { id: 'zoom-out', label: 'কেন বার্নস জুম-আউট (Slow Zoom-out)' },
    { id: 'pan-left', label: 'প্যান বামে (Pan Left)' },
    { id: 'pan-right', label: 'প্যান ডানে (Pan Right)' },
    { id: 'none', label: 'স্থির (Static)' },
  ];

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);

    try {
      setStatusMsg('ছবিগুলো আপলোড হচ্ছে...');
      const newItems: ExtraFrameItem[] = [];

      for (const file of files) {
        const res = await api.uploadMedia(file);
        newItems.push({
          id: 'ef-' + Date.now() + '-' + Math.random(),
          url: res.url,
          duration: 3,
          transition: 'fade',
          kenBurns: 'zoom-in',
          caption: file.name.replace(/\.[^/.]+$/, ''),
        });
      }

      const updated = [...items, ...newItems];
      setItems(updated);
      onUpdateProject({ extraFrames: updated });
      setStatusMsg(`${files.length} টি ছবি সফলভাবে যোগ করা হয়েছে!`);
    } catch (e: any) {
      setStatusMsg('ছবি আপলোড ব্যর্থ হয়েছে');
    }
  };

  const importFromCapturedFrames = () => {
    if (!project.frames || project.frames.length === 0) {
      setStatusMsg('কোনো ফ্রেম নেই। প্রথমে "ফ্রেম গ্যালারি" থেকে ক্যাপচার করুন।');
      return;
    }

    const imported: ExtraFrameItem[] = project.frames.map((f, i) => ({
      id: 'ef-' + f.id,
      url: f.url,
      duration: 3,
      transition: 'fade',
      kenBurns: i % 2 === 0 ? 'zoom-in' : 'zoom-out',
      caption: `Scene ${i + 1} (${f.timeFormatted})`,
    }));

    const updated = [...items, ...imported];
    setItems(updated);
    onUpdateProject({ extraFrames: updated });
    setStatusMsg(`${imported.length} টি ক্যাপচার করা ফ্রেম যুক্ত করা হয়েছে!`);
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    setItems(copy);
    onUpdateProject({ extraFrames: copy });
  };

  const removeItem = (id: string) => {
    const updated = items.filter((it) => it.id !== id);
    setItems(updated);
    onUpdateProject({ extraFrames: updated });
  };

  const updateItem = (id: string, patch: Partial<ExtraFrameItem>) => {
    const updated = items.map((it) => (it.id === id ? { ...it, ...patch } : it));
    setItems(updated);
    onUpdateProject({ extraFrames: updated });
  };

  const applyToMainTimeline = () => {
    if (items.length === 0) return;

    let time = 0;
    const clips = items.map((item, idx) => {
      const start = time;
      time += item.duration;
      return {
        id: 'tc-ef-' + item.id,
        track: 'image' as const,
        name: item.caption || `Slide ${idx + 1}`,
        start,
        duration: item.duration,
        sourceUrl: item.url,
        color: '#ec4899',
      };
    });

    onUpdateProject({
      timelineClips: [
        ...project.timelineClips.filter((c) => c.track !== 'image'),
        ...clips,
      ],
      duration: Math.max(project.duration, time),
    });

    setStatusMsg('স্লাইডশো ক্লিপগুলো সফলভাবে মূল টাইমলাইনে যুক্ত হয়েছে!');
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-[#0b0d14] text-gray-100">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-pink-500/20 text-pink-300 text-xs font-mono font-semibold mb-2">
              <Images className="w-3.5 h-3.5" />
              <span>Cinematic Ken Burns Slideshow Animator</span>
            </div>
            <h1 className="text-2xl font-bold font-bangla text-white">
              এক্সট্রা ফ্রেম ও ইমেজ অ্যানিমেশন স্টুডিও
            </h1>
            <p className="text-sm font-bangla text-gray-400 mt-1">
              নাটকের দৃশ্য, স্টিল ফটো ও স্ক্রিনশট সাজিয়ে মসৃণ কেন-বার্নস জুম ও ট্রানজিশন দিয়ে রিলস ভিডিও তৈরি করুন
            </p>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bangla font-semibold transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-pink-400" />
              <span>ছবি আপলোড</span>
            </button>

            <button
              onClick={importFromCapturedFrames}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bangla font-semibold transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>গ্যালারি থেকে আমদানি</span>
            </button>

            <button
              onClick={applyToMainTimeline}
              disabled={items.length === 0}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 disabled:opacity-40 text-white text-xs font-bangla font-semibold shadow-lg shadow-pink-600/30 transition-all"
            >
              <Film className="w-3.5 h-3.5" />
              <span>টাইমলাইনে যুক্ত করুন</span>
            </button>
          </div>
        </div>

        {statusMsg && (
          <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/50 text-purple-300 text-xs font-bangla flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400" />
              <span>{statusMsg}</span>
            </div>
            <button
              onClick={() => onNavigateTab('editor')}
              className="underline font-bold hover:text-white"
            >
              ভিডিও এডিটরে প্রিভিউ দেখুন →
            </button>
          </div>
        )}

        {/* Slides list */}
        {items.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#121522]/60 border border-dashed border-gray-800">
            <Images className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-sm font-bangla text-gray-300 font-semibold">কোনো ইমেজ স্লাইড নেই</p>
            <p className="text-xs font-bangla text-gray-500 mt-1">
              ওপরের বাটন থেকে নাটকীয় ছবি আপলোড করুন অথবা পূর্বে ক্যাপচার করা ফ্রেম গ্যালারি থেকে যোগ করুন
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-gray-400 px-2 font-bangla">
              <span>মোট {items.length} টি স্লাইড (মোট সময়: {items.reduce((acc, it) => acc + it.duration, 0)}s)</span>
              <span>ক্রম পরিবর্তন করতে তীরচিহ্নে ক্লিক করুন</span>
            </div>

            {items.map((item, index) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-[#121522] border border-gray-800/80 hover:border-gray-700 transition-all flex flex-col md:flex-row items-center gap-4 group"
              >
                {/* Index & Thumbnail */}
                <div className="flex items-center space-x-3 shrink-0">
                  <span className="font-mono font-bold text-gray-500 text-xs w-5 text-center">
                    #{index + 1}
                  </span>
                  <div className="w-24 h-16 rounded-xl bg-black overflow-hidden border border-gray-800 relative">
                    <img src={item.url} alt="slide" className="w-full h-full object-cover" />
                  </div>
                </div>

                {/* Caption & Controls */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                  <div>
                    <label className="text-[10px] text-gray-400 block mb-1 font-bangla">ক্যাপশন / শিরোনাম</label>
                    <input
                      type="text"
                      value={item.caption || ''}
                      onChange={(e) => updateItem(item.id, { caption: e.target.value })}
                      placeholder="ক্যাপশন লিখুন..."
                      className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs text-white font-bangla"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-gray-400 block mb-1 font-bangla">অ্যানিমেশন (Ken Burns FX)</label>
                    <select
                      value={item.kenBurns}
                      onChange={(e) => updateItem(item.id, { kenBurns: e.target.value as any })}
                      className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs text-white font-bangla"
                    >
                      {kenBurnsOptions.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] text-gray-400 block mb-1 font-bangla">সময়কাল (Duration)</label>
                    <select
                      value={item.duration}
                      onChange={(e) => updateItem(item.id, { duration: parseInt(e.target.value) })}
                      className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs text-white font-mono"
                    >
                      <option value={2}>2 Seconds</option>
                      <option value={3}>3 Seconds</option>
                      <option value={4}>4 Seconds</option>
                      <option value={5}>5 Seconds</option>
                    </select>
                  </div>
                </div>

                {/* Order Buttons & Delete */}
                <div className="flex items-center space-x-1 shrink-0 pt-2 md:pt-0">
                  <button
                    onClick={() => moveItem(index, 'up')}
                    disabled={index === 0}
                    className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-gray-300"
                    title="উপরে নিন"
                  >
                    <MoveUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => moveItem(index, 'down')}
                    disabled={index === items.length - 1}
                    className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 disabled:opacity-30 text-gray-300"
                    title="নিচে নিন"
                  >
                    <MoveDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-1.5 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-800 text-red-400 ml-1"
                    title="মুছে ফেলুন"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
