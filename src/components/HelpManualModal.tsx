import React from 'react';
import {
  X,
  BookOpen,
  Terminal,
  Key,
  Video,
  CheckCircle2,
  ExternalLink,
  Sparkles,
  Cloud,
} from 'lucide-react';

interface HelpManualModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpManualModal: React.FC<HelpManualModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-[#121522] rounded-2xl border border-gray-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-gray-800 flex items-center justify-between bg-[#0e111a]">
          <div className="flex items-center space-x-2.5">
            <BookOpen className="w-5 h-5 text-cyan-400" />
            <h2 className="text-base font-bold text-white font-bangla">
              ব্যবহার নির্দেশিকা ও সিস্টেম সহায়িকা (User Manual)
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 overflow-y-auto text-xs text-gray-300 font-bangla leading-relaxed">
          {/* Quick Start Workflow */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-600/30 text-purple-300 flex items-center justify-center text-xs font-mono">
                1
              </span>
              <span>সহজ ৫-ধাপের ভিডিও নির্মাণ ওয়ার্কফ্লো:</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-gray-300">
              <div className="p-3 rounded-xl bg-black/40 border border-gray-800">
                <span className="font-bold text-cyan-300 block mb-0.5">১. ফুটেজ আপলোড ও বিশ্লেষণ:</span>
                ভিডিও এডিটরে MP4 বা MOV ফুটেজ আপলোড করুন। FFprobe স্বয়ংক্রিয়ভাবে রেজুলেশন, ফ্রেমরেট ও কোডেক শনাক্ত করবে।
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-gray-800">
                <span className="font-bold text-purple-300 block mb-0.5">২. AI গল্প জেনারেটর:</span>
                Gemini AI দিয়ে বিষয় ও জনরা সিলেক্ট করে ৩-সেকেন্ড হুক, আবেগঘন সংলাপ ও দৃশ্যমালা তৈরি করে টাইমলাইনে অ্যাড করুন।
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-gray-800">
                <span className="font-bold text-blue-300 block mb-0.5">৩. বাংলা ভয়েসওভার:</span>
                AI ভয়েস স্টুডিওতে Gemini 3.8 Flash Lite TTS দিয়ে স্বাভাবিক বাংলা ভয়েস তৈরি করুন অথবা ব্রাউজার স্পিচ ব্যবহার করুন।
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-gray-800">
                <span className="font-bold text-yellow-300 block mb-0.5">৪. ফ্রেম ও হুক ভিডিও:</span>
                প্রতি ২ সেকেন্ডে অটো ফ্রেম ক্যাপচার করুন এবং ৩ সেকেন্ডের নিওন হুক ব্যানার যুক্ত করুন।
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-gray-800 sm:col-span-2">
                <span className="font-bold text-emerald-300 block mb-0.5">৫. এক্সপোর্ট ও রেন্ডার:</span>
                এক্সপোর্ট সেন্টারে YouTube Shorts (৯:১৬) বা Facebook Reels সিলেক্ট করে এক ক্লিকে সম্পূর্ণ MP4 রেন্ডার করে ডাউনলোড করুন।
              </div>
            </div>
          </div>

          {/* Windows Startup Script Info */}
          <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-900/40 space-y-2">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-purple-400" />
              <span>উইন্ডোজ লোকাল স্টার্টআপ স্ক্রিপ্ট (START-NATOK-PRO-V2.bat)</span>
            </h4>
            <p className="text-[11px] text-gray-400">
              অ্যাপ্লিকেশন ফোল্ডারে থাকা <code className="text-purple-300 font-mono">START-NATOK-PRO-V2.bat</code> ফাইলে ডাবল-ক্লিক করলেই স্বয়ংক্রিয়ভাবে ব্যাকএন্ড স্টার্ট হবে এবং গুগল ক্রোম বা ডিফল্ট ব্রাউজারে স্টুডিও ওপেন হবে।
            </p>
          </div>

          {/* FFmpeg Setup */}
          <div className="p-4 rounded-xl bg-black/50 border border-gray-800 space-y-2">
            <h4 className="text-xs font-bold text-white flex items-center gap-2">
              <Video className="w-4 h-4 text-emerald-400" />
              <span>FFmpeg ও এনকোডিং ইঞ্জিন স্ট্যাটাস</span>
            </h4>
            <p className="text-[11px] text-gray-400">
              এই পরিবেশে FFmpeg এবং FFprobe বিল্ট-ইন ইনস্টল রয়েছে। উইন্ডোজ কম্পিউটারে চালানোর ক্ষেত্রে FFmpeg ডাউনলোড করে System PATH-এ যোগ করে নিন।
            </p>
          </div>

          {/* Developer Attribution */}
          <div className="pt-4 border-t border-gray-800 flex items-center justify-between text-[11px]">
            <div className="flex items-center space-x-2">
              <Cloud className="w-4 h-4 text-cyan-400" />
              <span className="text-gray-400">
                Developed with pride by <strong className="text-white">Soft Cloud BD</strong>
              </span>
            </div>
            <span className="text-purple-400 font-mono">Version 2.0.0 PRO</span>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800 bg-[#0e111a] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bangla font-semibold transition-all"
          >
            বুঝেছি, বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
};
