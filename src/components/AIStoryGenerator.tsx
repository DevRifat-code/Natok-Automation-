import React, { useState } from 'react';
import {
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Send,
  Layers,
  Music,
  Camera,
  Film,
  Download,
  CheckCircle2,
  FileText,
  User,
  Zap,
} from 'lucide-react';
import { Project, StoryPackage, SubtitleItem, TimelineClip } from '../types';
import { defaultVoiceConfig, defaultHookConfig } from '../utils/defaults';
import { api } from '../services/api';

interface AIStoryGeneratorProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNavigateTab: (tab: string) => void;
}

export const AIStoryGenerator: React.FC<AIStoryGeneratorProps> = ({
  project,
  onUpdateProject,
  onNavigateTab,
}) => {
  const [topic, setTopic] = useState('গ্রামের যৌথ পরিবারের এক গোপন কষ্ট ও মায়ের চরম আত্মত্যাগ');
  const [genre, setGenre] = useState('Family Drama');
  const [language, setLanguage] = useState('Bangla');
  const [duration, setDuration] = useState(60);
  const [sceneCount, setSceneCount] = useState(3);
  const [targetPlatform, setTargetPlatform] = useState('YouTube Shorts');
  const [tone, setTone] = useState('Emotional and suspenseful');

  const [isLoading, setIsLoading] = useState(false);
  const [story, setStory] = useState<StoryPackage | null>(project.story || null);
  const [copied, setCopied] = useState(false);
  const [appliedSuccess, setAppliedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const genres = [
    'Family Drama',
    'Emotional',
    'Romance',
    'Comedy',
    'Thriller',
    'Islamic Story',
    'Moral Story',
  ];

  const handleGenerate = async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      setAppliedSuccess(false);

      const res = await api.generateStory({
        topic,
        genre,
        language,
        duration,
        sceneCount,
        targetPlatform,
        tone,
      });

      if (res.story) {
        setStory(res.story);
        onUpdateProject({ story: res.story });
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'গল্প তৈরি করতে সমস্যা হয়েছে');
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyToTimeline = () => {
    if (!story) return;

    // Convert scenes to subtitle cards and voiceover narration
    let accumulatedTime = 0;
    const newSubtitles: SubtitleItem[] = [];
    const newClips: TimelineClip[] = [];
    let fullNarration = '';

    story.scenes.forEach((scene, index) => {
      const dur = scene.duration || Math.round(duration / story.scenes.length);
      const start = accumulatedTime;
      const end = start + dur;
      accumulatedTime = end;

      fullNarration += (index > 0 ? ' ' : '') + scene.narration;

      newSubtitles.push({
        id: `sub-scene-${index}`,
        startTime: Number(start.toFixed(1)),
        endTime: Number(end.toFixed(1)),
        text: scene.narration.length > 50 ? scene.narration.slice(0, 50) + '...' : scene.narration,
        fontSize: 24,
        color: index % 2 === 0 ? '#fbbf24' : '#ffffff',
        outlineColor: '#000000',
        outlineWidth: 3,
        bgColor: 'rgba(0,0,0,0.65)',
        position: 'bottom',
        fontFamily: 'Hind Siliguri',
      });

      newClips.push({
        id: `tc-scene-${index}`,
        track: 'text',
        name: `Scene ${scene.sceneNumber}: ${scene.title}`,
        start: Number(start.toFixed(1)),
        duration: Number(dur.toFixed(1)),
        color: '#eab308',
      });
    });

    onUpdateProject({
      subtitles: newSubtitles,
      duration: Math.max(project.duration || 15, accumulatedTime),
      voice: {
        ...(project.voice || defaultVoiceConfig),
        narrationText: fullNarration,
      },
      hook: {
        ...(project.hook || defaultHookConfig),
        hookText: story.hookOpening || project.hook?.hookText || '',
      },
    });

    setAppliedSuccess(true);
    setTimeout(() => setAppliedSuccess(false), 3000);
  };

  const copyScript = () => {
    if (!story) return;
    const scriptText = `🎬 নাটক শিরোনাম: ${story.title}\n\n📖 সারসংক্ষেপ: ${story.synopsis}\n\n⚡ ভাইরাল হুক: ${story.hookOpening}\n\n👥 চরিত্রসমূহ:\n${story.characters.map((c) => `- ${c.name} (${c.role}): ${c.description}`).join('\n')}\n\n🎥 দৃশ্যসমূহ:\n${story.scenes.map((s) => `[দৃশ্য ${s.sceneNumber}: ${s.title} (${s.duration}s)]\nনারেশন: ${s.narration}\nভিজ্যুয়াল প্রম্পট: ${s.visualPrompt}\nক্যামেরা: ${s.cameraAction}\nমিউজিক: ${s.bgmSuggestion}\nSFX: ${s.soundEffect}\n`).join('\n')}\n\n📢 কল টু অ্যাকশন: ${story.callToAction}\n🏷️ ট্যাগ: ${story.suggestedTags.join(' ')}`;
    navigator.clipboard.writeText(scriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-[#0b0d14] text-gray-100">
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-mono font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gemini 3.8 Flash Story Scriptwriter</span>
            </div>
            <h1 className="text-2xl font-bold font-bangla text-white">
              AI নাটক গল্প ও চিত্রনাট্য জেনারেটর
            </h1>
            <p className="text-sm font-bangla text-gray-400 mt-1">
              যেকোনো বিষয়ের ওপর ভিত্তি করে ভাইরাল শর্টস এবং আবেগঘন বাংলা নাটকের সিন-বাই-সিন চিত্রনাট্য তৈরি করুন
            </p>
          </div>

          {story && (
            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={copyScript}
                className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bangla font-semibold transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'কপি হয়েছে' : 'চিত্রনাট্য কপি করুন'}</span>
              </button>

              <button
                onClick={handleApplyToTimeline}
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bangla font-semibold shadow-lg shadow-purple-600/30 transition-all"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>টাইমলাইনে যুক্ত করুন</span>
              </button>
            </div>
          )}
        </div>

        {appliedSuccess && (
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/50 text-emerald-300 text-xs font-bangla flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                সাফল্যের সাথে দৃশ্য ও সাবটাইটেল টাইমলাইন এবং ভয়েস স্টুডিওতে যুক্ত হয়েছে!
              </span>
            </div>
            <button
              onClick={() => onNavigateTab('editor')}
              className="underline font-bold hover:text-white"
            >
              ভিডিও এডিটরে দেখুন →
            </button>
          </div>
        )}

        {/* Input Form Panel */}
        <div className="p-6 rounded-2xl bg-[#121522] border border-gray-800 shadow-xl space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Genre */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
                জনরা (Genre)
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-bangla font-medium"
              >
                {genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            {/* Language */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
                ভাষা (Language)
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="Bangla">বাংলা (Bangla Drama)</option>
                <option value="English">English</option>
              </select>
            </div>

            {/* Duration */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
                ভিডিও দৈর্ঘ্য (Duration)
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value={30}>30 Seconds (Quick Short)</option>
                <option value={60}>60 Seconds (Full Reel/Short)</option>
                <option value={90}>90 Seconds (Detailed Story)</option>
                <option value={180}>180 Seconds (3-Min Drama)</option>
              </select>
            </div>

            {/* Scene Count */}
            <div>
              <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
                দৃশ্যের সংখ্যা (Scenes)
              </label>
              <select
                value={sceneCount}
                onChange={(e) => setSceneCount(parseInt(e.target.value))}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value={2}>2 Scenes</option>
                <option value={3}>3 Scenes (Recommended)</option>
                <option value={4}>4 Scenes</option>
                <option value={5}>5 Scenes</option>
              </select>
            </div>
          </div>

          {/* Topic & Story Idea */}
          <div>
            <label className="text-xs font-bangla font-semibold text-gray-300 block mb-1.5">
              গল্পের বিষয় বা নাটকের প্লট (Topic / Plot Idea)
            </label>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              rows={3}
              placeholder="যেমন: গ্রামের এক সৎ কৃষকের সন্তান শহরে গিয়ে বড় অফিসার হওয়ার পর গ্রামে ফিরে কী করল..."
              className="w-full bg-black/60 border border-gray-800 rounded-xl p-3 text-xs font-bangla text-white focus:outline-none focus:border-purple-500 leading-relaxed"
            />
          </div>

          {/* Generate Button */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-gray-500 font-bangla">
              Gemini AI স্বয়ংক্রিয়ভাবে আবেগঘন সংলাপ, ভিজ্যুয়াল সিন প্রম্পট এবং সাউন্ড ইফেক্ট তৈরি করবে
            </span>

            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bangla font-bold text-sm shadow-xl shadow-purple-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'গল্প তৈরি হচ্ছে...' : 'AI গল্প ও দৃশ্যমালা তৈরি করুন'}</span>
            </button>
          </div>

          {errorMessage && (
            <p className="text-xs text-red-400 font-bangla mt-2">{errorMessage}</p>
          )}
        </div>

        {/* Generated Output Display */}
        {story && (
          <div className="space-y-6">
            {/* Story Overview Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-950/40 via-[#121522] to-slate-900 border border-purple-500/30 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-gray-800">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400">
                    Drama Title
                  </span>
                  <h2 className="text-xl font-extrabold font-bangla text-white">
                    {story.title}
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-purple-900/60 border border-purple-700/60 text-purple-300 text-xs font-bangla">
                    {genre}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-cyan-900/60 border border-cyan-700/60 text-cyan-300 text-xs font-mono">
                    {duration}s
                  </span>
                </div>
              </div>

              {/* Synopsis */}
              <p className="text-sm font-bangla text-gray-300 leading-relaxed">
                {story.synopsis}
              </p>

              {/* Hook Banner */}
              {story.hookOpening && (
                <div className="p-3.5 rounded-xl bg-purple-950/60 border border-purple-800/80 flex items-start space-x-3">
                  <Zap className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-yellow-400 font-mono block">
                      3-Second Viral Hook Opening:
                    </span>
                    <p className="text-xs font-bangla font-semibold text-white mt-0.5">
                      "{story.hookOpening}"
                    </p>
                  </div>
                </div>
              )}

              {/* Characters */}
              {story.characters && story.characters.length > 0 && (
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 block mb-2">
                    Characters & Roles:
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {story.characters.map((c, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-black/40 border border-gray-800/80">
                        <div className="flex items-center space-x-2">
                          <User className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                          <span className="text-xs font-bangla font-bold text-white truncate">{c.name}</span>
                          <span className="text-[10px] text-purple-400 font-bangla">({c.role})</span>
                        </div>
                        <p className="text-[11px] text-gray-400 font-bangla mt-1 line-clamp-2">
                          {c.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Scene by Scene Breakdown */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-white font-bangla flex items-center space-x-2">
                <Film className="w-4 h-4 text-purple-400" />
                <span>দৃশ্যভিত্তিক ব্রেকডাউন (Scene Breakdown)</span>
              </h3>

              <div className="grid grid-cols-1 gap-4">
                {story.scenes.map((scene) => (
                  <div
                    key={scene.sceneNumber}
                    className="p-5 rounded-2xl bg-[#121522] border border-gray-800/90 hover:border-purple-500/50 transition-all space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <span className="w-7 h-7 rounded-lg bg-purple-600/30 text-purple-300 font-mono font-bold text-xs flex items-center justify-center border border-purple-500/40">
                          {scene.sceneNumber}
                        </span>
                        <h4 className="text-sm font-bold text-white font-bangla">
                          {scene.title}
                        </h4>
                      </div>
                      <span className="text-xs font-mono text-cyan-300 bg-black/40 px-2 py-0.5 rounded border border-gray-800">
                        {scene.duration}s
                      </span>
                    </div>

                    {/* Narration script */}
                    <div className="p-3 rounded-xl bg-black/50 border border-gray-800/80">
                      <span className="text-[10px] font-mono text-gray-400 block mb-1">
                        বাংলা ভয়েসওভার সংলাপ (Narration Voiceover):
                      </span>
                      <p className="text-xs font-bangla text-gray-200 leading-relaxed font-medium">
                        {scene.narration}
                      </p>
                    </div>

                    {/* Prompts & FX Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
                      <div className="p-2.5 rounded-xl bg-gray-900/50 border border-gray-800/70">
                        <span className="text-[10px] text-purple-400 font-mono block mb-0.5 flex items-center gap-1">
                          <Camera className="w-3 h-3" /> ভিজ্যুয়াল প্রম্পট (Image/Video):
                        </span>
                        <p className="text-gray-300 font-sans text-[10px] line-clamp-3">
                          {scene.visualPrompt}
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-gray-900/50 border border-gray-800/70">
                        <span className="text-[10px] text-cyan-400 font-mono block mb-0.5 flex items-center gap-1">
                          <Music className="w-3 h-3" /> সাজেস্টেড BGM ও SFX:
                        </span>
                        <p className="text-gray-300 font-bangla">
                          {scene.bgmSuggestion} • {scene.soundEffect}
                        </p>
                      </div>

                      <div className="p-2.5 rounded-xl bg-gray-900/50 border border-gray-800/70">
                        <span className="text-[10px] text-amber-400 font-mono block mb-0.5 flex items-center gap-1">
                          <Layers className="w-3 h-3" /> ক্যামেরা অ্যাকশন:
                        </span>
                        <p className="text-gray-300 font-sans uppercase">
                          {scene.cameraAction || 'Slow Zoom-In'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Ending CTA and Tags */}
            <div className="p-5 rounded-2xl bg-[#121522] border border-gray-800 space-y-2">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">
                কল টু অ্যাকশন ও ভাইরাল ট্যাগসমূহ:
              </span>
              <p className="text-xs font-bangla text-gray-300 font-medium">
                {story.callToAction}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {story.suggestedTags?.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-purple-950/70 text-purple-300 border border-purple-800/60 font-mono"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
