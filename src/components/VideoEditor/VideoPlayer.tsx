import React, { useRef, useState, useEffect } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import { Project } from '../../types';
import { defaultVideoEffects } from '../../utils/defaults';

interface VideoPlayerProps {
  project: Project;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  aspectRatio: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  project,
  currentTime,
  onTimeUpdate,
  isPlaying,
  onPlayPause,
  aspectRatio,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [duration, setDuration] = useState(project?.duration || 15);

  const videoUrl = project?.primaryVideo?.url;

  // Sync video element with external play state
  useEffect(() => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying]);

  // Sync seek time
  useEffect(() => {
    if (videoRef.current && Math.abs(videoRef.current.currentTime - currentTime) > 0.4) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime]);

  // Apply playback speed safely with optional chaining and fallback
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = project?.videoEffects?.speed || playbackSpeed;
    }
  }, [playbackSpeed, project?.videoEffects?.speed]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      onTimeUpdate(videoRef.current.currentTime);
      if (videoRef.current.duration && !isNaN(videoRef.current.duration)) {
        setDuration(videoRef.current.duration);
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    onTimeUpdate(val);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch(() => {});
      } else {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  // Find active subtitle at current time safely
  const activeSubtitle = (project?.subtitles || []).find(
    (sub) => currentTime >= sub.startTime && currentTime <= sub.endTime
  );

  // Compute CSS filter string for real-time effects preview safely
  const fx = project?.videoEffects || defaultVideoEffects;
  const brightnessVal = 100 + (fx.brightness || 0);
  const contrastVal = 100 + (fx.contrast || 0);
  const saturationVal = 100 + (fx.saturation || 0);
  const blurVal = fx.blur || 0;
  const grayscaleVal = fx.grayscale ? 100 : 0;
  const sepiaVal = fx.sepia ? 100 : 0;

  const filterStyle = `brightness(${brightnessVal}%) contrast(${contrastVal}%) saturate(${saturationVal}%) blur(${blurVal}px) grayscale(${grayscaleVal}%) sepia(${sepiaVal}%)`;
  const transformStyle = `scale(${fx.zoom || 1}) scaleX(${fx.hFlip ? -1 : 1}) scaleY(${fx.vFlip ? -1 : 1})`;

  // Aspect ratio class calculation - ensures video fills available height properly
  const getAspectClass = () => {
    if (aspectRatio === '9:16') return 'aspect-[9/16] h-full max-h-full w-auto max-w-full';
    if (aspectRatio === '1:1') return 'aspect-square h-full max-h-full w-auto max-w-full';
    return 'aspect-video w-full max-w-full h-auto max-h-full';
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center bg-[#0d0f17] rounded-xl sm:rounded-2xl border border-gray-800/90 overflow-hidden shadow-2xl p-2 sm:p-4 h-full min-h-0 w-full justify-between">
      {/* Top Video Stage Header */}
      <div className="w-full flex items-center justify-between pb-1.5 sm:pb-2.5 mb-1 border-b border-gray-800/70 text-[11px] sm:text-xs shrink-0">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span className="font-semibold text-gray-300 font-mono">
            LIVE MONITOR ({aspectRatio})
          </span>
          {(fx.zoom || 1) > 1 && (
            <span className="text-[9px] sm:text-[10px] bg-purple-950 text-purple-300 px-1 py-0.2 rounded border border-purple-800">
              Zoom {(fx.zoom || 1)}x
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2 text-gray-400">
          <span className="font-mono text-cyan-300 font-bold text-[11px] sm:text-xs">
            {formatTime(currentTime)} <span className="text-gray-600">/</span> {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* Screen Container with Dynamic Responsive Aspect Ratio Frame */}
      <div
        ref={containerRef}
        className="relative flex-1 min-h-0 w-full flex items-center justify-center bg-black/95 rounded-lg sm:rounded-xl border border-gray-800 shadow-inner overflow-hidden my-1 sm:my-2"
      >
        <div className={`relative ${getAspectClass()} overflow-hidden flex items-center justify-center bg-zinc-950`}>
          {videoUrl ? (
            <video
              ref={videoRef}
              src={videoUrl}
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={() => {
                if (videoRef.current?.duration) {
                  setDuration(videoRef.current.duration);
                }
              }}
              onEnded={() => onPlayPause()}
              style={{
                filter: filterStyle,
                transform: transformStyle,
                transition: 'filter 0.15s ease, transform 0.15s ease',
              }}
              className="w-full h-full object-contain select-none"
              playsInline
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center text-gray-500 bg-gradient-to-b from-gray-950 to-gray-900">
              <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-purple-500/40 mb-2" />
              <p className="text-xs sm:text-sm font-bangla text-gray-300 font-semibold">কোনো ভিডিও সিলেক্ট করা নেই</p>
              <p className="text-[10px] sm:text-xs font-bangla text-gray-500 mt-0.5">
                বামের ফুটেজ প্যানেল থেকে ফুটেজ আপলোড করুন
              </p>
            </div>
          )}

          {/* Subtitles Overlay */}
          {activeSubtitle && (
            <div
              className={`absolute left-2 right-2 sm:left-4 sm:right-4 z-20 flex justify-center pointer-events-none transition-all duration-150 ${
                activeSubtitle.position === 'top'
                  ? 'top-4 sm:top-8'
                  : activeSubtitle.position === 'middle'
                  ? 'top-1/2 -translate-y-1/2'
                  : 'bottom-4 sm:bottom-8'
              }`}
            >
              <div
                style={{
                  fontSize: `${Math.max(14, (activeSubtitle.fontSize || 22) * 0.8)}px`,
                  color: activeSubtitle.color || '#ffffff',
                  fontFamily: activeSubtitle.fontFamily || 'Hind Siliguri',
                  backgroundColor: activeSubtitle.bgColor || 'rgba(0, 0, 0, 0.65)',
                  textShadow: `0 2px 8px ${activeSubtitle.outlineColor || '#000'}`,
                }}
                className="px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-lg font-bangla font-bold tracking-wide text-center backdrop-blur-xs border border-white/10 max-w-[90%]"
              >
                {activeSubtitle.text}
              </div>
            </div>
          )}

          {/* Hook Video Banner Overlay */}
          {project.hook?.enabled && currentTime <= (project.hook.duration || 3) && (
            <div className="absolute top-4 sm:top-10 left-2 right-2 sm:left-3 sm:right-3 z-20 pointer-events-none animate-pulse-soft">
              <div className="bg-gradient-to-r from-red-600/90 via-purple-600/90 to-blue-600/90 text-white px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-center shadow-2xl border border-white/20">
                <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-yellow-300 block">
                  ★ HOOK ATTENTION ★
                </span>
                <span className="text-[11px] sm:text-xs font-bangla font-extrabold text-white line-clamp-2">
                  {project.hook.hookText}
                </span>
              </div>
            </div>
          )}

          {/* Branding Logo / Watermark Overlay */}
          {project.branding?.enabled && project.branding.watermarkText && (
            <div
              className={`absolute z-20 pointer-events-none text-[9px] sm:text-xs font-bold font-sans tracking-wider ${
                project.branding.position === 'top-left'
                  ? 'top-2 sm:top-4 left-2 sm:left-4'
                  : project.branding.position === 'bottom-left'
                  ? 'bottom-2 sm:bottom-4 left-2 sm:left-4'
                  : project.branding.position === 'bottom-right'
                  ? 'bottom-2 sm:bottom-4 right-2 sm:right-4'
                  : 'top-2 sm:top-4 right-2 sm:right-4'
              }`}
              style={{
                opacity: (project.branding.opacity || 80) / 100,
                color: '#38bdf8',
                textShadow: '0 2px 4px rgba(0,0,0,0.8)',
              }}
            >
              <span className="bg-black/50 px-1.5 sm:px-2 py-0.5 rounded border border-cyan-400/40">
                {project.branding.watermarkText}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Control Bar */}
      <div className="w-full space-y-1 sm:space-y-2 shrink-0">
        {/* Scrubber Seekbar */}
        <div className="flex items-center space-x-2">
          <input
            type="range"
            min={0}
            max={duration || 100}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 sm:h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-purple-500 hover:accent-purple-400 transition-all"
          />
        </div>

        {/* Playback Buttons & Audio Controls */}
        <div className="flex items-center justify-between text-gray-300">
          <div className="flex items-center space-x-1 sm:space-x-2">
            <button
              onClick={() => {
                const prev = Math.max(0, currentTime - 2);
                onTimeUpdate(prev);
                if (videoRef.current) videoRef.current.currentTime = prev;
              }}
              title="2s পিছনে"
              className="p-1 sm:p-1.5 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            >
              <SkipBack className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            <button
              onClick={onPlayPause}
              className="p-2 sm:p-2.5 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg shadow-purple-600/30 transition-all"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />}
            </button>

            <button
              onClick={() => {
                const next = Math.min(duration, currentTime + 2);
                onTimeUpdate(next);
                if (videoRef.current) videoRef.current.currentTime = next;
              }}
              title="2s সামনে"
              className="p-1 sm:p-1.5 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            >
              <SkipForward className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>

            {/* Volume */}
            <div className="flex items-center space-x-1 pl-1">
              <button onClick={toggleMute} className="p-1 hover:text-white transition-colors">
                {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-10 sm:w-16 h-1 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500 hidden sm:block"
              />
            </div>
          </div>

          <div className="flex items-center space-x-1.5 sm:space-x-2">
            {/* Playback speed selector */}
            <select
              value={playbackSpeed}
              onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
              className="bg-gray-900 border border-gray-800 text-gray-300 text-[10px] sm:text-xs rounded-lg px-1.5 sm:px-2 py-0.5 sm:py-1 focus:outline-none"
            >
              <option value={0.5}>0.5x</option>
              <option value={0.75}>0.75x</option>
              <option value={1}>1.0x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
              <option value={2}>2.0x</option>
            </select>

            {/* Fullscreen */}
            <button
              onClick={toggleFullscreen}
              title="ফুলস্ক্রিন"
              className="p-1 sm:p-1.5 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
