import React, { useState } from 'react';
import {
  Cloud,
  Film,
  Save,
  RotateCcw,
  RotateCw,
  Settings,
  Download,
  HelpCircle,
  Menu,
  X,
} from 'lucide-react';
import { Project } from '../types';

interface HeaderProps {
  project: Project | null;
  onUpdateProjectName: (name: string) => void;
  onSave: () => void;
  isSaving: boolean;
  lastSavedTime: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onOpenSettings: () => void;
  onOpenHelp: () => void;
  onNavigateTab: (tab: string) => void;
  systemStatus: {
    hasGeminiKey: boolean;
    ffmpegInstalled: boolean;
  };
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  project,
  onUpdateProjectName,
  onSave,
  isSaving,
  lastSavedTime,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onOpenSettings,
  onOpenHelp,
  onNavigateTab,
  systemStatus,
  isMobileMenuOpen,
  onToggleMobileMenu,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(project?.name || '');

  React.useEffect(() => {
    if (project?.name) {
      setNameInput(project.name);
    }
  }, [project?.name]);

  const handleNameSubmit = () => {
    setIsEditingName(false);
    if (nameInput.trim() && project && nameInput !== project.name) {
      onUpdateProjectName(nameInput.trim());
    }
  };

  return (
    <header className="h-14 sm:h-16 bg-[#0e111a] border-b border-gray-800/80 px-2 sm:px-4 flex items-center justify-between z-30 select-none shadow-lg shrink-0">
      {/* Brand & App Title */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Mobile Hamburger Drawer Trigger */}
        <button
          onClick={onToggleMobileMenu}
          className="p-1.5 sm:p-2 rounded-xl text-gray-300 hover:text-white hover:bg-gray-800 lg:hidden transition-colors border border-gray-800"
          aria-label="Toggle Menu"
          title="মেনু খুলুন"
        >
          {isMobileMenuOpen ? <X className="w-5 h-5 text-purple-400" /> : <Menu className="w-5 h-5" />}
        </button>

        <div className="flex items-center space-x-1.5 sm:space-x-2 bg-gradient-to-r from-purple-950/60 to-blue-950/60 border border-purple-500/30 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl shadow-inner">
          <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-tr from-purple-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-purple-600/30 shrink-0">
            <Cloud className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] sm:text-[10px] tracking-wider uppercase font-bold bg-gradient-to-r from-purple-400 to-cyan-300 bg-clip-text text-transparent">
              Soft Cloud BD
            </span>
            <span className="text-[11px] sm:text-xs font-extrabold text-white tracking-tight flex items-center gap-1">
              Natok Pro <span className="bg-purple-600 text-[9px] sm:text-[10px] px-1 py-0.2 rounded font-mono font-bold">V2</span>
            </span>
          </div>
        </div>

        <div className="h-6 w-px bg-gray-800 mx-1 hidden md:block" />

        {/* Project Title Editor (visible on md+) */}
        {project && (
          <div className="hidden md:flex items-center space-x-2">
            {isEditingName ? (
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onBlur={handleNameSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
                autoFocus
                className="bg-gray-900 border border-purple-500/80 rounded-lg px-2.5 py-1 text-sm font-bangla text-white focus:outline-none focus:ring-1 focus:ring-purple-400 w-44 lg:w-64"
              />
            ) : (
              <button
                onClick={() => setIsEditingName(true)}
                title="প্রজেক্টের নাম পরিবর্তন করতে ক্লিক করুন"
                className="text-xs sm:text-sm font-bangla font-semibold text-gray-200 hover:text-white px-2 py-1 rounded-md hover:bg-gray-800/60 transition-colors flex items-center gap-1.5 max-w-[140px] lg:max-w-xs truncate"
              >
                <span className="truncate">{project.name}</span>
                <span className="text-gray-500 text-xs font-sans">✎</span>
              </button>
            )}

            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-800/80 text-gray-400 border border-gray-700/60 shrink-0">
              {project.aspectRatio}
            </span>
          </div>
        )}
      </div>

      {/* Middle Status & Save Indicator (desktop only) */}
      <div className="hidden lg:flex items-center space-x-3 text-xs">
        <div className="flex items-center space-x-2 bg-gray-900/80 px-2.5 py-1 rounded-full border border-gray-800 text-[11px]">
          <span className="flex items-center gap-1 text-gray-300">
            <span
              className={`w-2 h-2 rounded-full ${
                systemStatus.ffmpegInstalled ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-rose-500'
              }`}
            />
            FFmpeg
          </span>
          <span className="text-gray-700">•</span>
          <span className="flex items-center gap-1 text-gray-300">
            <span
              className={`w-2 h-2 rounded-full ${
                systemStatus.hasGeminiKey ? 'bg-purple-400 shadow-[0_0_8px_#c084fc]' : 'bg-amber-400'
              }`}
            />
            Gemini AI
          </span>
        </div>

        {lastSavedTime && (
          <span className="text-gray-500 text-[11px]">
            {isSaving ? 'সংরক্ষণ হচ্ছে...' : `সংরক্ষিত: ${lastSavedTime}`}
          </span>
        )}
      </div>

      {/* Right Action Tools */}
      <div className="flex items-center space-x-1 sm:space-x-2">
        {/* Undo / Redo (sm+) */}
        <div className="hidden sm:flex items-center bg-gray-900/90 rounded-lg p-0.5 border border-gray-800">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            className="p-1.5 text-gray-400 hover:text-white disabled:opacity-30 hover:bg-gray-800 rounded transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            className="p-1.5 text-gray-400 hover:text-white disabled:opacity-30 hover:bg-gray-800 rounded transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Save Button */}
        {project && (
          <button
            onClick={onSave}
            disabled={isSaving}
            title="প্রজেক্ট সেভ করুন"
            className="flex items-center space-x-1 sm:space-x-1.5 bg-gray-800/90 hover:bg-gray-700/80 border border-gray-700 text-gray-200 hover:text-white px-2 sm:px-3 py-1.5 rounded-lg text-xs font-medium transition-all shadow-sm"
          >
            <Save className={`w-3.5 h-3.5 ${isSaving ? 'animate-spin text-purple-400' : 'text-purple-400'}`} />
            <span className="hidden sm:inline">{isSaving ? 'সেভ হচ্ছে...' : 'সেভ'}</span>
          </button>
        )}

        {/* Settings */}
        <button
          onClick={onOpenSettings}
          title="প্রজেক্ট সেটিংস"
          className="p-1.5 sm:p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors border border-transparent hover:border-gray-700"
        >
          <Settings className="w-4 h-4" />
        </button>

        {/* Help Manual */}
        <button
          onClick={onOpenHelp}
          title="ব্যবহার নির্দেশিকা"
          className="p-1.5 sm:p-2 text-gray-400 hover:text-cyan-400 hover:bg-gray-800 rounded-lg transition-colors border border-transparent hover:border-gray-700"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Export Center Trigger */}
        <button
          onClick={() => onNavigateTab('export')}
          className="flex items-center space-x-1 sm:space-x-1.5 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-medium px-2.5 sm:px-4 py-1.5 rounded-lg text-xs shadow-lg shadow-purple-600/30 transition-all font-sans shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span className="font-semibold tracking-wide">
            <span className="sm:inline hidden">ভিডিও </span>এক্সপোর্ট
          </span>
        </button>
      </div>
    </header>
  );
};
