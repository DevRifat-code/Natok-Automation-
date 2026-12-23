import React, { useState, useRef } from 'react';
import {
  Mic,
  Play,
  Pause,
  Download,
  Upload,
  Sparkles,
  Volume2,
  Layers,
  Check,
  CheckCircle2,
  AlertCircle,
  FileAudio,
  Radio,
} from 'lucide-react';
import { Project } from '../types';
import { defaultVoiceConfig, defaultAudioConfig } from '../utils/defaults';
import { api } from '../services/api';

interface AIVoiceStudioProps {
  project: Project;
  onUpdateProject: (updates: Partial<Project>) => void;
  onNavigateTab: (tab: string) => void;
}

export const AIVoiceStudio: React.FC<AIVoiceStudioProps> = ({
  project,
  onUpdateProject,
  onNavigateTab,
}) => {
  const voiceConfig = project.voice || defaultVoiceConfig;
  const audioConfig = project.audio || defaultAudioConfig;
  const timelineClips = project.timelineClips || [];

  const [text, setText] = useState(voiceConfig.narrationText || '');
  const [voice, setVoice] = useState(voiceConfig.voiceName || 'Kore');
  const [speed, setSpeed] = useState(voiceConfig.speed || 1.0);
  const [pitch, setPitch] = useState(voiceConfig.pitch || 0);
  const [style, setStyle] = useState('Emotional and dramatic Bangla drama voiceover');
  const [useBrowserTTS, setUseBrowserTTS] = useState(false);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(voiceConfig.generatedAudioUrl || null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const voices = [
    { id: 'Kore', name: 'Kore (মহিলা - প্রাণবন্ত ও আবেগঘন)', type: 'Female', note: 'Best for drama' },
    { id: 'Puck', name: 'Puck (পুরুষ - গম্ভীর ও নাটকীয়)', type: 'Male', note: 'Heavy narrator' },
    { id: 'Charon', name: 'Charon (পুরুষ - গভীর ও রহস্যময়)', type: 'Male', note: 'Thriller' },
    { id: 'Fenrir', name: 'Fenrir (পুরুষ - বলিষ্ঠ ও জোরালো)', type: 'Male', note: 'Energetic' },
    { id: 'Zephyr', name: 'Zephyr (মহিলা - শান্ত ও সুমধুর)', type: 'Female', note: 'Calm narrative' },
  ];

  const emotions = [
    'Emotional and dramatic Bangla drama voiceover',
    'High tension suspense thriller narrator',
    'Heartfelt romantic and sad melody tone',
    'Fast-paced energetic YouTube Shorts narrator',
    'Calm and wise elderly village storyteller',
  ];

  // Browser Web Speech API fallback
  const playBrowserTTS = (textToSpeak: string) => {
    if (!('speechSynthesis' in window)) {
      setErrorMsg('আপনার ব্রাউজার Web Speech API সমর্থন করে না');
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = 'bn-BD';
    utterance.rate = speed;
    utterance.pitch = 1 + pitch / 50;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
    setStatusMsg('ব্রাউজার স্পিচ সিন্থেসাইজার দিয়ে বাজানো হচ্ছে');
  };

  const handleGenerateVoice = async () => {
    if (!text.trim()) {
      setErrorMsg('দয়া করে ভয়েস তৈরি করতে কোনো টেক্সট বা সংলাপ লিখুন');
      return;
    }

    if (useBrowserTTS) {
      playBrowserTTS(text.trim());
      return;
    }

    try {
      setIsGenerating(true);
      setErrorMsg(null);
      setStatusMsg('Gemini 3.8 Flash Lite TTS দিয়ে উচ্চমানের বাংলা অডিও প্রস্তুত হচ্ছে...');

      const result = await api.generateVoice({
        text: text.trim(),
        voice,
        speed,
        pitch,
        style,
      });

      if (result.success && result.audioUrl) {
        setAudioUrl(result.audioUrl);
        setStatusMsg('ভয়েসওভার সফলভাবে তৈরি হয়েছে!');

        // Update project state and timeline
        onUpdateProject({
          voice: {
            ...voiceConfig,
            narrationText: text,
            voiceName: voice,
            speed,
            pitch,
            generatedAudioUrl: result.audioUrl,
          },
          audio: {
            ...audioConfig,
            voiceoverUrl: result.audioUrl,
          },
          timelineClips: [
            ...timelineClips.filter((c) => c.track !== 'voiceover'),
            {
              id: 'tc-voice-' + Date.now(),
              track: 'voiceover',
              name: `AI Voice (${voice})`,
              start: 0,
              duration: result.duration || 5,
              sourceUrl: result.audioUrl,
              color: '#3b82f6',
            },
          ],
        });
      }
    } catch (err: any) {
      console.warn('Gemini TTS error:', err.message);
      setErrorMsg(
        err.message ||
          'Gemini TTS কল ব্যর্থ হয়েছে। আপনি নিচের বিকল্প "ব্রাউজার TTS ইঞ্জিন" ব্যবহার করতে পারেন।'
      );
      setUseBrowserTTS(true);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleAudioPlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleCustomAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    try {
      setIsGenerating(true);
      setStatusMsg('অডিও আপলোড হচ্ছে...');
      const res = await api.uploadMedia(e.target.files[0]);
      if (res.url) {
        setAudioUrl(res.url);
        onUpdateProject({
          voice: {
            ...voiceConfig,
            generatedAudioUrl: res.url,
          },
          audio: {
            ...audioConfig,
            voiceoverUrl: res.url,
          },
        });
        setStatusMsg('কাস্টম ভয়েসওভার সফলভাবে যুক্ত হয়েছে');
      }
    } catch (err: any) {
      setErrorMsg('অডিও ফাইল আপলোড ব্যর্থ হয়েছে');
    } finally {
      setIsGenerating(false);
    }
  };

  // Populate from Project story if available
  const loadNarrationFromStory = () => {
    if (project.story?.scenes && project.story.scenes.length > 0) {
      const allText = project.story.scenes.map((s) => s.narration).join(' ');
      setText(allText);
      setStatusMsg('AI চিত্রনাট্য থেকে নারেশন টেক্সট লোড করা হয়েছে');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-3 sm:p-6 lg:p-8 bg-[#0b0d14] text-gray-100">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-gray-800 gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-mono font-semibold mb-2">
              <Mic className="w-3.5 h-3.5" />
              <span>Bangla AI Voice Studio (Gemini 3.8 Flash Lite TTS)</span>
            </div>
            <h1 className="text-2xl font-bold font-bangla text-white">
              AI বাংলা ভয়েসওভার ও নারেশন স্টুডিও
            </h1>
            <p className="text-sm font-bangla text-gray-400 mt-1">
              স্বাভাবিক আবেগ, টোন ও স্পিড কন্ট্রোল সহ পেশাদার বাংলা নাটক নারেশন তৈরি করুন
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={handleCustomAudioUpload}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-bangla font-semibold transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              <span>নিজের ভয়েস আপলোড করুন</span>
            </button>
          </div>
        </div>

        {/* Engine Mode Toggle */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-gray-900/60 border border-gray-800">
          <div className="flex items-center space-x-3">
            <Radio className="w-4 h-4 text-purple-400" />
            <div>
              <span className="text-xs font-bold text-white font-bangla block">
                ভয়েস ইঞ্জিন সিলেক্ট করুন
              </span>
              <span className="text-[10px] text-gray-400 font-bangla">
                {useBrowserTTS
                  ? 'ব্রাউজার স্পিচ সিন্থেসাইজার মোড সক্রিয় (Offline / Instant)'
                  : 'Google Gemini 3.8 Flash Lite হাইপার-রিয়েলিস্টিক মোড'}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setUseBrowserTTS(false)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                !useBrowserTTS ? 'bg-purple-600 text-white shadow' : 'bg-gray-800 text-gray-400'
              }`}
            >
              Gemini AI TTS
            </button>
            <button
              onClick={() => setUseBrowserTTS(true)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                useBrowserTTS ? 'bg-blue-600 text-white shadow' : 'bg-gray-800 text-gray-400'
              }`}
            >
              ব্রাউজার TTS
            </button>
          </div>
        </div>

        {/* Studio Controls Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Voice Models & Emotion */}
          <div className="space-y-4">
            {/* Voices list */}
            <div className="p-5 rounded-2xl bg-[#121522] border border-gray-800 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono block">
                1. Voice Persona (ভয়েস চরিত্র)
              </span>

              <div className="space-y-2">
                {voices.map((v) => (
                  <div
                    key={v.id}
                    onClick={() => setVoice(v.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      voice === v.id
                        ? 'bg-purple-950/40 border-purple-500 shadow-md ring-1 ring-purple-500/50'
                        : 'bg-black/40 border-gray-800/80 hover:border-gray-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bangla font-bold text-white">{v.name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-gray-800 text-purple-300">
                        {v.type}
                      </span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-sans mt-0.5 block">
                      {v.note}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Speaking Tone & Emotion */}
            <div className="p-5 rounded-2xl bg-[#121522] border border-gray-800 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono block">
                2. Speaking Emotion (অনুভূতি)
              </span>

              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-purple-500 font-bangla"
              >
                {emotions.map((em, idx) => (
                  <option key={idx} value={em}>
                    {em}
                  </option>
                ))}
              </select>

              {/* Speed slider */}
              <div className="pt-2">
                <div className="flex justify-between text-xs text-gray-300 mb-1">
                  <span className="font-bangla">গতি (Speaking Speed)</span>
                  <span className="font-mono text-cyan-300">{speed}x</span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.4}
                  step={0.05}
                  value={speed}
                  onChange={(e) => setSpeed(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-gray-800 rounded appearance-none cursor-pointer accent-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Right Column: Narration Input & Audio Player */}
          <div className="lg:col-span-2 space-y-4">
            <div className="p-6 rounded-2xl bg-[#121522] border border-gray-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-300 font-bangla">
                  বাংলা স্ক্রিপ্ট বা ভয়েসওভার টেক্সট
                </span>

                {project.story && (
                  <button
                    onClick={loadNarrationFromStory}
                    className="text-[11px] font-bangla text-purple-400 hover:text-purple-300 font-semibold hover:underline"
                  >
                    AI চিত্রনাট্য থেকে টেক্সট আনুন
                  </button>
                )}
              </div>

              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={7}
                placeholder="এখানে আপনার নাটকের বাংলা সংলাপ বা নারেশন পেস্ট করুন..."
                className="w-full bg-black/60 border border-gray-800 rounded-xl p-3.5 text-xs font-bangla text-white focus:outline-none focus:border-purple-500 leading-relaxed font-medium"
              />

              <div className="flex items-center justify-between pt-2">
                <span className="text-[10px] text-gray-500 font-mono">
                  {text.length} অক্ষর • আনুমানিক সময় ~{Math.max(3, Math.round(text.length / 15))}s
                </span>

                <button
                  onClick={handleGenerateVoice}
                  disabled={isGenerating || !text.trim()}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bangla font-bold text-xs shadow-lg shadow-blue-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>{isGenerating ? 'ভয়েস তৈরি হচ্ছে...' : 'AI বাংলা ভয়েস জেনারেট করুন'}</span>
                </button>
              </div>

              {statusMsg && (
                <p className="text-xs text-cyan-400 font-bangla animate-pulse-soft">{statusMsg}</p>
              )}
              {errorMsg && (
                <p className="text-xs text-amber-400 font-bangla">{errorMsg}</p>
              )}
            </div>

            {/* Generated Audio Card & Waveform Player */}
            {audioUrl && (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-950/40 via-[#121522] to-purple-950/40 border border-blue-500/40 shadow-xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileAudio className="w-5 h-5 text-cyan-400" />
                    <div>
                      <h4 className="text-xs font-bold text-white font-bangla">
                        প্রস্তুতকৃত AI ভয়েসওভার
                      </h4>
                      <span className="text-[10px] text-gray-400 font-mono">
                        Voice: {voice} • Format: WAV 24kHz Mono
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={toggleAudioPlay}
                      className="p-2 rounded-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold shadow-lg transition-transform hover:scale-105"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
                    </button>

                    <a
                      href={audioUrl}
                      download={`natok_voice_${voice}.wav`}
                      className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 transition-colors"
                      title="অডিও ডাউনলোড"
                    >
                      <Download className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                <audio
                  ref={audioRef}
                  src={audioUrl}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-8"
                  controls
                />

                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-gray-800/80">
                  <span className="text-emerald-400 font-bangla flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> স্বয়ংক্রিয়ভাবে প্রজেক্টের ভয়েস ট্র্যাক এ যোগ করা হয়েছে
                  </span>
                  <button
                    onClick={() => onNavigateTab('editor')}
                    className="text-cyan-400 hover:underline font-bangla font-semibold"
                  >
                    টাইমলাইনে দেখুন →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
