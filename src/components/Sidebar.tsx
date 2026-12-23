import React from 'react';
import {
  LayoutDashboard,
  Video,
  Sparkles,
  Mic,
  Image as ImageIcon,
  Zap,
  Images,
  Music,
  Download,
  Sliders,
  Film,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  frameCount?: number;
  hasStory?: boolean;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  frameCount = 0,
  hasStory = false,
  isMobileOpen = false,
  onCloseMobile,
}) => {
  const navItems = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', sub: 'Dashboard', icon: LayoutDashboard },
    { id: 'editor', label: 'ভিডিও এডিটর', sub: 'Video Editor', icon: Video, badge: 'Main' },
    { id: 'story', label: 'AI গল্প জেনারেটর', sub: 'AI Story', icon: Sparkles, badge: 'Gemini' },
    { id: 'voice', label: 'AI ভয়েস স্টুডিও', sub: 'Voice Studio', icon: Mic, badge: 'TTS' },
    { id: 'frames', label: 'ফ্রেম গ্যালারি', sub: 'Frame Gallery', icon: ImageIcon, count: frameCount },
    { id: 'hook', label: 'হুক ভিডিও', sub: 'Hook Video', icon: Zap },
    { id: 'extra-frames', label: 'এক্সট্রা ফ্রেম', sub: 'Slideshow FX', icon: Images },
    { id: 'music', label: 'ব্যাকগ্রাউন্ড মিউজিক', sub: 'BGM & SFX', icon: Music },
    { id: 'export', label: 'এক্সপোর্ট সেন্টার', sub: 'Export Center', icon: Download, highlight: true },
    { id: 'settings', label: 'প্রজেক্ট সেটিংস', sub: 'Project Settings', icon: Sliders },
  ];

  const handleItemClick = (id: string) => {
    onTabChange(id);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between select-none overflow-y-auto">
      {/* Navigation List */}
      <div className="p-3 space-y-1">
        <div className="px-3 py-2 text-[11px] font-bold tracking-wider text-gray-500 uppercase flex items-center justify-between">
          <span>স্টুডিও টুলস (10 Modules)</span>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleItemClick(item.id)}
              className={`w-full text-left px-3 py-2.5 rounded-xl transition-all duration-150 flex items-center justify-between group relative ${
                isActive
                  ? 'bg-gradient-to-r from-purple-900/50 via-purple-800/30 to-transparent text-white border-l-4 border-purple-500 shadow-md shadow-purple-950/40'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`p-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-purple-600/30 text-purple-300 ring-1 ring-purple-500/50'
                      : 'bg-gray-800/50 text-gray-400 group-hover:text-purple-300 group-hover:bg-gray-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className={`text-xs font-bangla font-semibold ${isActive ? 'text-white' : 'text-gray-300'}`}>
                    {item.label}
                  </span>
                  <span className="text-[10px] text-gray-500 font-sans tracking-wide">
                    {item.sub}
                  </span>
                </div>
              </div>

              {/* Badges */}
              {item.badge && (
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold ${
                    item.badge === 'Gemini'
                      ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                      : item.badge === 'Main'
                      ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  }`}
                >
                  {item.badge}
                </span>
              )}

              {typeof item.count === 'number' && item.count > 0 && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-800 text-gray-300 border border-gray-700 font-mono">
                  {item.count}
                </span>
              )}

              {item.highlight && !isActive && (
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping opacity-75" />
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Promo & Developer Credit */}
      <div className="p-3 m-3 bg-gradient-to-b from-gray-900/80 to-purple-950/30 border border-purple-900/40 rounded-xl text-center shrink-0">
        <div className="flex items-center justify-center space-x-1.5 mb-1 text-purple-300">
          <Film className="w-3.5 h-3.5" />
          <span className="text-xs font-semibold font-bangla">নাটক অটোমেশন প্রো V2</span>
        </div>
        <p className="text-[10px] text-gray-400 font-bangla leading-relaxed">
          ইউটিউব শর্টস ও রিলস নির্মাণের পূর্ণাঙ্গ AI প্ল্যাটফর্ম
        </p>
        <div className="mt-2 pt-2 border-t border-gray-800/80 text-[10px] text-gray-400 font-mono flex items-center justify-center gap-1">
          <span>Developed by</span>
          <span className="text-cyan-400 font-bold">Soft Cloud BD</span>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#0d0f17] border-r border-gray-800/80 flex-col justify-between shrink-0 overflow-y-auto">
        {sidebarContent}
      </aside>

      {/* 2. Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop blur */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />

          {/* Drawer Body */}
          <div className="relative w-72 max-w-[85vw] bg-[#0d0f17] border-r border-gray-800 shadow-2xl z-10 flex flex-col h-full animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
