import React, { useState, useRef } from 'react';
import {
  Film,
  Music,
  Mic,
  Image as ImageIcon,
  Type,
  ZoomIn,
  ZoomOut,
  Scissors,
  Trash2,
  Plus,
  Play,
  Pause,
  Clock,
} from 'lucide-react';
import { Project, TimelineClip } from '../../types';

interface TimelineProps {
  project: Project;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  onUpdateProject: (updates: Partial<Project>) => void;
  isPlaying: boolean;
  onPlayPause: () => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  project,
  currentTime,
  onTimeUpdate,
  onUpdateProject,
  isPlaying,
  onPlayPause,
}) => {
  const [zoomLevel, setZoomLevel] = useState(1); // 0.5 to 3
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const timelineRef = useRef<HTMLDivElement>(null);

  const duration = Math.max(15, project.duration || 15);
  const pxPerSecond = 20 * zoomLevel;
  const timelineWidth = duration * pxPerSecond;
  const timelineClips = project.timelineClips || [];

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const newTime = Math.max(0, Math.min(duration, clickX / pxPerSecond));
    onTimeUpdate(newTime);
  };

  const deleteSelectedClip = () => {
    if (!selectedClipId) return;
    onUpdateProject({
      timelineClips: timelineClips.filter((c) => c.id !== selectedClipId),
    });
    setSelectedClipId(null);
  };

  const splitSelectedClip = () => {
    if (!selectedClipId) return;
    const clip = timelineClips.find((c) => c.id === selectedClipId);
    if (!clip) return;

    if (currentTime > clip.start && currentTime < clip.start + clip.duration) {
      const firstDuration = currentTime - clip.start;
      const secondDuration = clip.duration - firstDuration;

      const firstClip: TimelineClip = {
        ...clip,
        duration: Number(firstDuration.toFixed(2)),
      };

      const secondClip: TimelineClip = {
        ...clip,
        id: 'tc-' + Date.now(),
        start: Number(currentTime.toFixed(2)),
        duration: Number(secondDuration.toFixed(2)),
        name: `${clip.name} (Part 2)`,
      };

      onUpdateProject({
        timelineClips: [
          ...timelineClips.filter((c) => c.id !== selectedClipId),
          firstClip,
          secondClip,
        ],
      });
      setSelectedClipId(secondClip.id);
    }
  };

  const tracks: Array<{ id: TimelineClip['track']; name: string; icon: any; color: string }> = [
    { id: 'video', name: 'ভিডিও ট্র্যাক (Video)', icon: Film, color: 'text-purple-400' },
    { id: 'image', name: 'এক্সট্রা ফ্রেম (Image)', icon: ImageIcon, color: 'text-pink-400' },
    { id: 'voiceover', name: 'AI ভয়েসওভার (Voice)', icon: Mic, color: 'text-blue-400' },
    { id: 'bgm', name: 'ব্যাকগ্রাউন্ড মিউজিক (BGM)', icon: Music, color: 'text-cyan-400' },
    { id: 'text', name: 'সাবটাইটেল ও টেক্সট (Text)', icon: Type, color: 'text-amber-400' },
  ];

  return (
    <div className="w-full bg-[#0c0e15] border-t border-gray-800/90 flex flex-col select-none shadow-2xl shrink-0">
      {/* Timeline Controls Header */}
      <div className="h-9 sm:h-11 px-2 sm:px-4 border-b border-gray-800/80 flex items-center justify-between text-[11px] sm:text-xs bg-[#0f121d] shrink-0">
        <div className="flex items-center space-x-1.5 sm:space-x-3">
          <button
            onClick={onPlayPause}
            className="p-1 sm:p-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white flex items-center justify-center transition-colors"
          >
            {isPlaying ? <Pause className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current ml-0.5" />}
          </button>

          <span className="text-gray-400 font-bangla font-semibold text-[11px] sm:text-xs hidden xs:flex items-center gap-1">
            <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-400" />
            <span>টাইমলাইন</span>
          </span>

          <span className="font-mono text-cyan-300 font-bold bg-black/40 px-1.5 sm:px-2 py-0.5 rounded border border-gray-800 text-[10px] sm:text-xs">
            {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
          </span>
        </div>

        {/* Editing Tools (Split, Delete, Zoom, Collapse) */}
        <div className="flex items-center space-x-1 sm:space-x-2">
          <button
            onClick={splitSelectedClip}
            disabled={!selectedClipId}
            title="স্প্লিট / বিভক্ত করুন (Split Clip)"
            className="flex items-center space-x-1 px-1.5 sm:px-2.5 py-1 rounded bg-gray-800 hover:bg-gray-700 disabled:opacity-40 text-gray-300 hover:text-white transition-colors"
          >
            <Scissors className="w-3 h-3 text-yellow-400" />
            <span className="text-[10px] sm:text-[11px] font-bangla hidden sm:inline">স্প্লিট</span>
          </button>

          <button
            onClick={deleteSelectedClip}
            disabled={!selectedClipId}
            title="ক্লিপ মুছুন"
            className="flex items-center space-x-1 px-1.5 sm:px-2.5 py-1 rounded bg-gray-800 hover:bg-red-950/60 disabled:opacity-40 text-gray-300 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-3 h-3 text-red-400" />
            <span className="text-[10px] sm:text-[11px] font-bangla hidden sm:inline">মুছুন</span>
          </button>

          <div className="h-4 w-px bg-gray-800 mx-0.5 hidden sm:block" />

          {/* Zoom */}
          <div className="hidden sm:flex items-center space-x-1 bg-gray-900 rounded-lg p-0.5 border border-gray-800">
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.6, z - 0.2))}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="জুম আউট"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-gray-400 px-1">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel((z) => Math.min(2.5, z + 0.2))}
              className="p-1 text-gray-400 hover:text-white transition-colors"
              title="জুম ইন"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Collapse/Expand Toggle (especially helpful for mobile) */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="px-2 py-1 rounded bg-gray-800/80 hover:bg-gray-700 text-gray-300 text-[10px] sm:text-xs font-bangla flex items-center gap-1 border border-gray-700/60"
            title="টাইমলাইন ট্র্যাঙ্ক সঙ্কুচিত / প্রসারিত করুন"
          >
            <span>{isCollapsed ? '▲ ট্র্যাক দেখান' : '▼ লুকান'}</span>
          </button>
        </div>
      </div>

      {/* Multitrack Workspace (Hidden if collapsed) */}
      {!isCollapsed && (
        <div className="flex overflow-x-auto min-h-[110px] sm:min-h-[160px] max-h-[140px] sm:max-h-[200px] relative bg-[#090b10] touch-pan-x">
          {/* Track Headers (Left sidebar of timeline) */}
          <div className="w-20 sm:w-36 lg:w-48 shrink-0 bg-[#0d0f17] border-r border-gray-800 z-10 sticky left-0 shadow-lg">
            <div className="h-6 sm:h-7 border-b border-gray-800 bg-[#121522] px-1.5 sm:px-3 flex items-center text-[8px] sm:text-[10px] font-mono text-gray-500 uppercase truncate">
              ট্র্যাক (Tracks)
            </div>
            {tracks.map((track) => {
              const Icon = track.icon;
              return (
                <div
                  key={track.id}
                  className="h-8 sm:h-10 px-1 sm:px-2.5 flex items-center space-x-1 sm:space-x-2 border-b border-gray-800/60 text-xs font-bangla font-semibold text-gray-300 bg-gray-950/40"
                >
                  <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ${track.color}`} />
                  <span className="truncate text-[9px] sm:text-[11px]">{track.name}</span>
                </div>
              );
            })}
          </div>

          {/* Scrollable Tracks Canvas & Ruler */}
          <div
            ref={timelineRef}
            onClick={handleTimelineClick}
            className="relative flex-1 cursor-pointer overflow-x-auto"
            style={{ width: `${Math.max(800, timelineWidth)}px` }}
          >
            {/* Time Ruler Header */}
            <div className="h-6 sm:h-7 border-b border-gray-800 bg-[#10131e] relative text-[10px] font-mono text-gray-400 flex items-center">
              {Array.from({ length: Math.ceil(duration) + 1 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute top-0 bottom-0 border-l border-gray-700/60 pl-1 text-[9px]"
                  style={{ left: `${i * pxPerSecond}px` }}
                >
                  {i % 2 === 0 ? `${i}s` : '·'}
                </div>
              ))}
            </div>

            {/* Red Scrubbing Playhead Line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-rose-500 z-30 pointer-events-none shadow-[0_0_10px_#f43f5e]"
              style={{ left: `${currentTime * pxPerSecond}px` }}
            >
              <div className="w-3 h-3 bg-rose-500 rotate-45 -ml-1.25 -mt-1 shadow-md" />
            </div>

            {/* Track Lanes */}
            {tracks.map((track) => {
              const clips = timelineClips.filter((c) => c.track === track.id);

              return (
                <div
                  key={track.id}
                  className="h-8 sm:h-10 border-b border-gray-800/40 relative bg-gray-950/20 hover:bg-gray-900/10 transition-colors"
                >
                  {/* Horizontal Guide line */}
                  <div className="absolute inset-x-0 top-1/2 h-px bg-gray-900/60 pointer-events-none" />

                  {/* Render clips on this track */}
                  {clips.map((clip) => {
                    const left = clip.start * pxPerSecond;
                    const width = Math.max(30, clip.duration * pxPerSecond);
                    const isSelected = selectedClipId === clip.id;

                    return (
                      <div
                        key={clip.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedClipId(clip.id);
                        }}
                        style={{
                          left: `${left}px`,
                          width: `${width}px`,
                          backgroundColor: clip.color ? `${clip.color}33` : '#8b5cf633',
                          borderColor: isSelected ? '#a855f7' : clip.color || '#8b5cf6',
                        }}
                        className={`absolute top-1 bottom-1 rounded-md border text-xs px-2 flex items-center justify-between cursor-pointer overflow-hidden transition-all shadow-sm ${
                          isSelected ? 'ring-2 ring-purple-400 font-bold z-20' : 'opacity-90 hover:opacity-100'
                        }`}
                      >
                        <span className="truncate text-[11px] font-bangla text-white select-none">
                          {clip.name}
                        </span>
                        <span className="text-[9px] font-mono text-gray-300 ml-1 shrink-0">
                          {clip.duration.toFixed(1)}s
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
