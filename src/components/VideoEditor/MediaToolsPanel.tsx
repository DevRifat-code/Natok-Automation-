import React, { useRef, useState } from 'react';
import {
  Upload,
  Film,
  Music,
  Image,
  Info,
  Check,
  Zap,
  Camera,
  Play,
  FileVideo,
} from 'lucide-react';
import { Project, MediaItem } from '../../types';
import { defaultAudioConfig } from '../../utils/defaults';
import { api } from '../../services/api';

interface MediaToolsPanelProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNavigateTab: (tab: string) => void;
}

export const MediaToolsPanel: React.FC<MediaToolsPanelProps> = ({
  project,
  onUpdateProject,
  onNavigateTab,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);

  const timelineClips = project.timelineClips || [];
  const audio = project.audio || defaultAudioConfig;
  const extraFrames = project.extraFrames || [];

  const handleFileUpload = async (file: File) => {
    try {
      setIsUploading(true);
      setUploadError(null);
      setUploadProgress('আপলোড হচ্ছে ও FFprobe মেটাডাটা নেওয়া হচ্ছে...');

      const result = await api.uploadMedia(file, (percent, msg) => {
        setUploadProgress(msg);
      });

      if (result.type === 'video') {
        const media: MediaItem = {
          id: result.id,
          filename: result.filename,
          originalname: result.originalname,
          url: result.url,
          thumbnailUrl: result.thumbnailUrl,
          type: 'video',
          metadata: result.metadata,
          size: result.size,
        };

        const updatedTimeline = [
          ...timelineClips.filter((c) => c.track !== 'video'),
          {
            id: 'tc-' + Date.now(),
            track: 'video' as const,
            name: result.originalname || result.filename,
            start: 0,
            duration: Math.max(1, result.metadata?.duration || 15),
            sourceUrl: result.url,
            color: '#8b5cf6',
          },
        ];

        onUpdateProject({
          primaryVideo: media,
          duration: Math.max(1, Math.round(result.metadata?.duration || project.duration || 15)),
          timelineClips: updatedTimeline,
        });
        setUploadProgress('ভিডিও ফুটেজ সফলভাবে আপলোড ও যুক্ত হয়েছে!');
      } else if (result.type === 'audio') {
        onUpdateProject({
          audio: {
            ...audio,
            bgmUrl: result.url,
          },
        });
        setUploadProgress('অডিও ব্যাকগ্রাউন্ড মিউজিক হিসেবে যুক্ত হয়েছে!');
      } else if (result.type === 'image') {
        onUpdateProject({
          extraFrames: [
            ...extraFrames,
            {
              id: 'ef-' + Date.now(),
              url: result.url,
              duration: 3,
              transition: 'fade',
              kenBurns: 'zoom-in',
              caption: file.name.replace(/\.[^/.]+$/, ''),
            },
          ],
        });
        setUploadProgress('ছবি এক্সট্রা ফ্রেমসে যুক্ত হয়েছে!');
      } else {
        // Fallback: treat as video if extension is video
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (['mp4', 'mov', 'mkv', 'webm', 'avi'].includes(ext || '')) {
          onUpdateProject({
            primaryVideo: {
              id: result.id,
              filename: result.filename,
              originalname: result.originalname,
              url: result.url,
              type: 'video',
              size: result.size,
              metadata: { duration: 15, width: 1920, height: 1080, fps: 30, aspectRatio: '16:9', codec: 'h264', size: result.size },
            },
          });
          setUploadProgress('ভিডিও ফুটেজ যুক্ত হয়েছে!');
        }
      }

      setUploadProgress(null);
    } catch (err: any) {
      console.error(err);
      setUploadError(err.message || 'আপলোড ব্যর্থ হয়েছে');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const videoMeta = project.primaryVideo?.metadata;

  return (
    <div className="w-full lg:w-80 bg-[#0d0f17] border-b lg:border-b-0 lg:border-r border-gray-800/80 p-3 sm:p-4 flex flex-col space-y-4 shrink-0 overflow-y-auto">
      {/* Panel Title */}
      <div className="flex items-center justify-between pb-2 border-b border-gray-800/80">
        <div className="flex items-center space-x-2">
          <Film className="w-4 h-4 text-purple-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-gray-300 font-sans">
            মিডিয়া লাইব্রেরি ও ফুটেজ
          </h2>
        </div>
        <span className="text-[10px] text-gray-500 font-mono">Input Engine</span>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all duration-200 group ${
          isUploading
            ? 'border-purple-500 bg-purple-950/20'
            : 'border-gray-800 hover:border-purple-500/70 hover:bg-gray-800/30'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,audio/*,image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileUpload(e.target.files[0]);
            }
          }}
        />

        <div className="flex flex-col items-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-purple-600/10 text-purple-400 group-hover:bg-purple-600/20 flex items-center justify-center transition-colors">
            <Upload className={`w-5 h-5 ${isUploading ? 'animate-bounce' : ''}`} />
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-200 font-bangla">
              {isUploading ? 'প্রসেসিং হচ্ছে...' : 'ফুটেজ আপলোড করতে ক্লিক করুন'}
            </p>
            <p className="text-[10px] text-gray-500 mt-0.5 font-sans">
              MP4, MOV, MKV, WebM, AVI অথবা ড্র্যাগ অ্যান্ড ড্রপ
            </p>
          </div>
        </div>

        {uploadProgress && (
          <p className="text-[10px] text-cyan-400 font-bangla mt-2 animate-pulse">{uploadProgress}</p>
        )}
        {uploadError && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="p-2.5 bg-red-950/40 border border-red-800/60 rounded-lg text-left mt-2 space-y-1.5"
          >
            <p className="text-[11px] text-red-300 font-bangla font-semibold">⚠️ {uploadError}</p>
            <button
              type="button"
              onClick={() => {
                onUpdateProject({
                  primaryVideo: {
                    id: 'media-sample-scene',
                    filename: 'sample_natok_scene.mp4',
                    originalname: 'নাটক সিন ১ - ফ্যামিলি ড্রামা (HD).mp4',
                    url: '/uploads/videos/sample_natok_scene.mp4',
                    thumbnailUrl: '/uploads/videos/sample_natok_scene_thumb.jpg',
                    type: 'video',
                    size: 325319,
                    metadata: {
                      duration: 12,
                      width: 1280,
                      height: 720,
                      aspectRatio: '16:9',
                      fps: 30,
                      codec: 'h264',
                      audioCodec: 'aac',
                      sampleRate: 44100,
                      channels: 1,
                      bitrate: '217k',
                      size: 325319,
                    },
                  },
                  duration: 12,
                  timelineClips: [
                    ...project.timelineClips.filter((c) => c.track !== 'video'),
                    {
                      id: 'tc-' + Date.now(),
                      track: 'video',
                      name: 'নাটক সিন ১ - ফ্যামিলি ড্রামা (HD)',
                      start: 0,
                      duration: 12,
                      sourceUrl: '/uploads/videos/sample_natok_scene.mp4',
                      color: '#8b5cf6',
                    },
                  ],
                });
                setUploadError(null);
                setUploadProgress('স্যাম্পল নাটক ভিডিও লোড করা হয়েছে!');
              }}
              className="w-full py-1 px-2 rounded bg-purple-700/80 hover:bg-purple-600 text-white text-[10px] font-bangla font-semibold transition-all shadow"
            >
              🎬 ইনস্ট্যান্ট স্যাম্পল নাটক ফুটেজ লোড করুন
            </button>
          </div>
        )}
      </div>

      {/* Current Primary Video Metadata Box */}
      {project.primaryVideo ? (
        <div className="rounded-xl bg-gray-900/80 border border-gray-800 p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-white font-bangla flex items-center gap-1.5 truncate">
              <FileVideo className="w-3.5 h-3.5 text-purple-400 shrink-0" />
              <span className="truncate">{project.primaryVideo.originalname || project.primaryVideo.filename}</span>
            </span>
            <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded font-mono">
              Active
            </span>
          </div>

          {/* Deep FFprobe Metadata Grid */}
          <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-400 pt-1">
            <div className="bg-black/40 p-2 rounded-lg border border-gray-800/80">
              <span className="block text-gray-500 text-[9px]">দৈর্ঘ্য (Duration)</span>
              <span className="font-mono text-cyan-300 font-semibold">
                {videoMeta?.duration ? `${videoMeta.duration.toFixed(1)}s` : `${project.duration}s`}
              </span>
            </div>

            <div className="bg-black/40 p-2 rounded-lg border border-gray-800/80">
              <span className="block text-gray-500 text-[9px]">রেজুলেশন (Resolution)</span>
              <span className="font-mono text-white font-semibold">
                {videoMeta?.width || 1920} × {videoMeta?.height || 1080}
              </span>
            </div>

            <div className="bg-black/40 p-2 rounded-lg border border-gray-800/80">
              <span className="block text-gray-500 text-[9px]">ফ্রেমরেট (FPS)</span>
              <span className="font-mono text-white font-semibold">
                {videoMeta?.fps || 30} FPS
              </span>
            </div>

            <div className="bg-black/40 p-2 rounded-lg border border-gray-800/80">
              <span className="block text-gray-500 text-[9px]">ভিডিও কোডেক</span>
              <span className="font-mono text-purple-300 uppercase font-semibold">
                {videoMeta?.codec || 'H.264'}
              </span>
            </div>

            <div className="bg-black/40 p-2 rounded-lg border border-gray-800/80">
              <span className="block text-gray-500 text-[9px]">অডিও স্ট্রিম</span>
              <span className="font-mono text-white font-semibold">
                {videoMeta?.audioCodec ? `${videoMeta.audioCodec.toUpperCase()} (${videoMeta.sampleRate || 44100}Hz)` : 'Stereo AAC'}
              </span>
            </div>

            <div className="bg-black/40 p-2 rounded-lg border border-gray-800/80">
              <span className="block text-gray-500 text-[9px]">ফাইল সাইজ</span>
              <span className="font-mono text-gray-300 font-semibold">
                {project.primaryVideo.size
                  ? `${(project.primaryVideo.size / (1024 * 1024)).toFixed(2)} MB`
                  : 'N/A'}
              </span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 bg-gray-900/40 border border-gray-800/60 rounded-xl text-center">
          <p className="text-xs font-bangla text-gray-400">কোনো ভিডিও এখনো যোগ করা হয়নি</p>
        </div>
      )}

      {/* Quick Action Buttons */}
      <div className="space-y-2 pt-2">
        <button
          onClick={() => onNavigateTab('frames')}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-purple-950/40 hover:bg-purple-900/50 border border-purple-800/50 text-purple-200 text-xs font-bangla font-semibold transition-colors"
        >
          <div className="flex items-center space-x-2">
            <Camera className="w-4 h-4 text-purple-400" />
            <span>অটো স্ক্রিনশট ফ্রেম ক্যাপচার</span>
          </div>
          <span className="text-[10px] font-mono text-purple-400">Extract</span>
        </button>

        <button
          onClick={() => onNavigateTab('hook')}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-blue-950/40 hover:bg-blue-900/50 border border-blue-800/50 text-blue-200 text-xs font-bangla font-semibold transition-colors"
        >
          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>৩-সেকেন্ড ভাইরাল হুক ভিডিও তৈরি</span>
          </div>
          <span className="text-[10px] font-mono text-cyan-400">Viral Hook</span>
        </button>

        <button
          onClick={() => onNavigateTab('story')}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-indigo-950/40 hover:bg-indigo-900/50 border border-indigo-800/50 text-indigo-200 text-xs font-bangla font-semibold transition-colors"
        >
          <div className="flex items-center space-x-2">
            <Info className="w-4 h-4 text-indigo-400" />
            <span>AI চিত্রনাট্য ও সিন সাজেশন</span>
          </div>
          <span className="text-[10px] font-mono text-indigo-400">Gemini</span>
        </button>
      </div>

      {/* Preset sample videos switcher */}
      <div className="pt-2 border-t border-gray-800/80">
        <span className="text-[10px] uppercase font-bold text-gray-500 font-sans block mb-2">
          ডিফল্ট স্যাম্পল টেস্ট ফুটেজ
        </span>
        <button
          onClick={() => {
            onUpdateProject({
              primaryVideo: {
                id: 'vid-sample-scene',
                filename: 'sample_natok_scene.mp4',
                url: '/uploads/videos/sample_natok_scene.mp4',
                thumbnailUrl: '/uploads/videos/sample_natok_scene_thumb.jpg',
                type: 'video',
                size: 325632,
                metadata: {
                  duration: 12.0,
                  width: 1280,
                  height: 720,
                  aspectRatio: '16:9',
                  fps: 30,
                  codec: 'h264',
                  audioCodec: 'aac',
                  sampleRate: 44100,
                  channels: 2,
                  bitrate: '216k',
                  size: 325632,
                },
              },
              duration: 12,
            });
          }}
          className="w-full text-left p-2 rounded-lg bg-gray-900/80 hover:bg-gray-800 border border-gray-800 text-xs text-gray-300 font-bangla flex items-center space-x-2"
        >
          <Play className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span className="truncate">Sample Natok Scene (12s, 720p)</span>
        </button>
      </div>
    </div>
  );
};
