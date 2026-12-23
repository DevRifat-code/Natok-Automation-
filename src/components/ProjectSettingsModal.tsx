import React, { useState } from 'react';
import {
  X,
  Sliders,
  Check,
  Shield,
  Film,
  Layers,
  Save,
} from 'lucide-react';
import { Project } from '../types';

interface ProjectSettingsModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updated: Partial<Project>) => void;
}

export const ProjectSettingsModal: React.FC<ProjectSettingsModalProps> = ({
  project,
  isOpen,
  onClose,
  onSave,
}) => {
  if (!isOpen) return null;

  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description || '');
  const [aspectRatio, setAspectRatio] = useState(project.aspectRatio);
  const [fps, setFps] = useState(project.fps || 30);
  const [duration, setDuration] = useState(project.duration || 15);
  const [channelName, setChannelName] = useState(project.branding?.channelName || 'Soft Cloud BD Studio');
  const [watermarkText, setWatermarkText] = useState(project.branding?.watermarkText || 'Soft Cloud BD');
  const [watermarkPos, setWatermarkPos] = useState(project.branding?.position || 'top-right');
  const [watermarkOpacity, setWatermarkOpacity] = useState(project.branding?.opacity || 85);

  const handleSave = () => {
    let resolution = { width: 1080, height: 1920 };
    if (aspectRatio === '16:9') resolution = { width: 1920, height: 1080 };
    else if (aspectRatio === '1:1') resolution = { width: 1080, height: 1080 };

    onSave({
      name,
      description,
      aspectRatio,
      resolution,
      fps,
      duration,
      branding: {
        ...project.branding,
        channelName,
        watermarkText,
        position: watermarkPos as any,
        opacity: watermarkOpacity,
      },
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-xl bg-[#121522] rounded-2xl border border-gray-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-gray-800 flex items-center justify-between bg-[#0e111a]">
          <div className="flex items-center space-x-2.5">
            <Sliders className="w-5 h-5 text-purple-400" />
            <h2 className="text-base font-bold text-white font-bangla">প্রজেক্ট কনফিগারেশন ও সেটিংস</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5 overflow-y-auto">
          {/* Project Name & Description */}
          <div className="space-y-3">
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                প্রজেক্টের নাম (Project Name)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-bangla"
              />
            </div>

            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                বিবরণ (Description)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-bangla"
              />
            </div>
          </div>

          {/* Aspect Ratio & FPS */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                অ্যাসপেক্ট রেশিও (Aspect Ratio)
              </label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as any)}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value="9:16">9:16 (Shorts / Reels Vertical)</option>
                <option value="16:9">16:9 (Landscape YouTube Drama)</option>
                <option value="1:1">1:1 (Square Post)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1">
                ফ্রেমরেট (Frame Rate)
              </label>
              <select
                value={fps}
                onChange={(e) => setFps(parseInt(e.target.value))}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value={24}>24 FPS (Cinematic Film)</option>
                <option value={30}>30 FPS (Standard)</option>
                <option value={60}>60 FPS (Ultra Smooth)</option>
              </select>
            </div>
          </div>

          {/* Branding Settings */}
          <div className="p-4 rounded-xl bg-black/50 border border-gray-800 space-y-3">
            <span className="text-xs font-bold text-gray-300 font-bangla block">
              চ্যানেল ব্র্যান্ডিং ও ওয়াটারমার্ক
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1 font-bangla">চ্যানেলের নাম</label>
                <input
                  type="text"
                  value={channelName}
                  onChange={(e) => setChannelName(e.target.value)}
                  className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs text-white font-sans"
                />
              </div>

              <div>
                <label className="text-[10px] text-gray-400 block mb-1 font-bangla">ওয়াটারমার্ক টেক্সট</label>
                <input
                  type="text"
                  value={watermarkText}
                  onChange={(e) => setWatermarkText(e.target.value)}
                  className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs text-white font-sans"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-gray-400 block mb-1 font-bangla">ওয়াটারমার্কের অবস্থান</label>
                <select
                  value={watermarkPos}
                  onChange={(e) => setWatermarkPos(e.target.value as any)}
                  className="w-full bg-black/60 border border-gray-800 rounded-lg p-2 text-xs text-white"
                >
                  <option value="top-right">ডানে উপরে (Top-Right)</option>
                  <option value="top-left">বামে উপরে (Top-Left)</option>
                  <option value="bottom-right">ডানে নিচে (Bottom-Right)</option>
                  <option value="bottom-left">বামে নিচে (Bottom-Left)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 block mb-1 font-bangla">স্বচ্ছতা ({watermarkOpacity}%)</label>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={watermarkOpacity}
                  onChange={(e) => setWatermarkOpacity(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500 mt-2"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-gray-800 bg-[#0e111a] flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-gray-400 hover:text-white text-xs font-bangla"
          >
            বাতিল
          </button>
          <button
            onClick={handleSave}
            className="flex items-center space-x-1.5 px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bangla font-semibold shadow-lg shadow-purple-600/30 transition-all"
          >
            <Save className="w-3.5 h-3.5" />
            <span>সেটিংস সেভ করুন</span>
          </button>
        </div>
      </div>
    </div>
  );
};
