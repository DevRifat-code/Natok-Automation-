import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Video,
  Sparkles,
  Mic,
  Download,
  Menu,
  Film,
  Sliders,
  FolderOpen,
} from 'lucide-react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { VideoPlayer } from './components/VideoEditor/VideoPlayer';
import { MediaToolsPanel } from './components/VideoEditor/MediaToolsPanel';
import { PropertiesPanel } from './components/VideoEditor/PropertiesPanel';
import { Timeline } from './components/VideoEditor/Timeline';
import { AIStoryGenerator } from './components/AIStoryGenerator';
import { AIVoiceStudio } from './components/AIVoiceStudio';
import { ScreenshotCapture } from './components/ScreenshotCapture';
import { HookVideoPanel } from './components/HookVideoPanel';
import { ExtraFramesPanel } from './components/ExtraFramesPanel';
import { AudioEditorPanel } from './components/AudioEditorPanel';
import { ExportCenter } from './components/ExportCenter';
import { ProjectSettingsModal } from './components/ProjectSettingsModal';
import { HelpManualModal } from './components/HelpManualModal';
import { Project } from './types';
import { normalizeProject } from './utils/defaults';
import { api } from './services/api';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Mobile navigation and view switcher state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [editorSubTab, setEditorSubTab] = useState<'player' | 'media' | 'properties'>('player');

  // Undo / Redo history
  const [history, setHistory] = useState<Project[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  // Modals & status
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [systemStatus, setSystemStatus] = useState({
    hasGeminiKey: false,
    ffmpegInstalled: true,
  });

  // Load initial data
  useEffect(() => {
    // 1. Fetch system status
    api.getStatus()
      .then((res) => {
        setSystemStatus({
          hasGeminiKey: res.hasGeminiKey,
          ffmpegInstalled: res.ffmpeg.installed,
        });
      })
      .catch(console.error);

    // 2. Fetch projects
    api.getProjects()
      .then((data) => {
        const normalizedList = Array.isArray(data) ? data.map(normalizeProject) : [];
        setProjects(normalizedList);
        if (normalizedList.length > 0) {
          setActiveProject(normalizedList[0]);
          setHistory([normalizedList[0]]);
          setHistoryIndex(0);
        }
      })
      .catch(console.error);
  }, []);

  // Update project helper with history snapshot
  const handleUpdateProject = (patch: Partial<Project>, saveImmediately = false) => {
    if (!activeProject) return;

    const updated: Project = normalizeProject({
      ...activeProject,
      ...patch,
      updatedAt: new Date().toISOString(),
    });

    setActiveProject(updated);

    // Add to undo history
    setHistory((prev) => {
      const trimmed = prev.slice(0, historyIndex + 1);
      return [...trimmed, updated];
    });
    setHistoryIndex((prev) => prev + 1);

    // Update in project list
    setProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );

    if (saveImmediately) {
      saveProjectToServer(updated);
    }
  };

  // Undo / Redo
  const handleUndo = () => {
    if (historyIndex > 0) {
      const prevIndex = historyIndex - 1;
      const target = history[prevIndex];
      setActiveProject(target);
      setHistoryIndex(prevIndex);
      setProjects((prev) =>
        prev.map((p) => (p.id === target.id ? target : p))
      );
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const nextIndex = historyIndex + 1;
      const target = history[nextIndex];
      setActiveProject(target);
      setHistoryIndex(nextIndex);
      setProjects((prev) =>
        prev.map((p) => (p.id === target.id ? target : p))
      );
    }
  };

  const isSavingRef = useRef(false);
  const pendingSaveRef = useRef<Project | null>(null);

  // Save to Server with concurrency lock, local caching, and non-fatal fallback
  const saveProjectToServer = async (proj = activeProject) => {
    if (!proj) return;

    // Cache locally immediately so work is never lost offline
    try {
      localStorage.setItem(`natok_project_${proj.id}`, JSON.stringify(proj));
    } catch {}

    // Prevent concurrent save requests from colliding
    if (isSavingRef.current) {
      pendingSaveRef.current = proj;
      return;
    }

    try {
      isSavingRef.current = true;
      setIsSaving(true);
      await api.updateProject(proj.id, proj);
      const now = new Date();
      setLastSavedTime(
        `${now.getHours().toString().padStart(2, '0')}:${now
          .getMinutes()
          .toString()
          .padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`
      );
    } catch (err: any) {
      console.warn('Notice: Background project sync deferred (saved locally):', err?.message || err);
      setLastSavedTime('(অফলাইনে সংরক্ষিত)');
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
      if (pendingSaveRef.current) {
        const nextProj = pendingSaveRef.current;
        pendingSaveRef.current = null;
        saveProjectToServer(nextProj);
      }
    }
  };

  // Auto-save every 25 seconds if changes occurred
  useEffect(() => {
    const timer = setInterval(() => {
      if (activeProject) {
        saveProjectToServer(activeProject);
      }
    }, 25000);
    return () => clearInterval(timer);
  }, [activeProject]);

  // Project Management Actions
  const handleSelectProject = (id: string) => {
    const proj = projects.find((p) => p.id === id);
    if (proj) {
      const normalized = normalizeProject(proj);
      setActiveProject(normalized);
      setHistory([normalized]);
      setHistoryIndex(0);
      setCurrentTime(0);
      setIsPlaying(false);
    }
  };

  const handleCreateProject = async () => {
    try {
      const created = await api.createProject({
        name: `নতুন নাটক প্রজেক্ট ${projects.length + 1}`,
      });
      const newProj = normalizeProject(created);
      setProjects((prev) => [newProj, ...prev]);
      setActiveProject(newProj);
      setHistory([newProj]);
      setHistoryIndex(0);
      setActiveTab('editor');
    } catch (err) {
      console.error(err);
    }
  };

  const handleDuplicateProject = async (id: string) => {
    try {
      const dup = await api.duplicateProject(id);
      const normalized = normalizeProject(dup);
      setProjects((prev) => [normalized, ...prev]);
      setActiveProject(normalized);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProject = async (id: string) => {
    try {
      await api.deleteProject(id);
      const remaining = projects.filter((p) => p.id !== id);
      setProjects(remaining);
      if (activeProject?.id === id) {
        setActiveProject(remaining[0] || null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-[#090b10] text-gray-100 overflow-hidden font-sans">
      {/* 1. Studio Header */}
      <Header
        project={activeProject}
        onUpdateProjectName={(name) => handleUpdateProject({ name }, true)}
        onSave={() => saveProjectToServer()}
        isSaving={isSaving}
        lastSavedTime={lastSavedTime}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onNavigateTab={(tab) => setActiveTab(tab)}
        systemStatus={systemStatus}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
      />

      {/* 2. Main Studio Body (Sidebar + Content Workspace) */}
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          activeTab={activeTab}
          onTabChange={(tab) => {
            if (tab === 'settings') {
              setIsSettingsOpen(true);
            } else {
              setActiveTab(tab);
            }
          }}
          frameCount={activeProject?.frames?.length || 0}
          hasStory={Boolean(activeProject?.story)}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />

        {/* Tab View Switcher */}
        <main className="flex-1 flex flex-col overflow-hidden bg-[#0a0c12] relative pb-14 lg:pb-0">
          {activeTab === 'dashboard' && (
            <Dashboard
              projects={projects}
              activeProject={activeProject}
              onSelectProject={handleSelectProject}
              onCreateProject={handleCreateProject}
              onDuplicateProject={handleDuplicateProject}
              onDeleteProject={handleDeleteProject}
              onImportVideo={() => setActiveTab('editor')}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'editor' && activeProject && (
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Mobile Editor Sub-Tabs Switcher (Visible on screens < lg) */}
              <div className="flex lg:hidden bg-[#0f121d] border-b border-gray-800 p-1.5 shrink-0 z-10 text-xs">
                <button
                  onClick={() => setEditorSubTab('player')}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bangla font-semibold text-center transition-all ${
                    editorSubTab === 'player'
                      ? 'bg-purple-600 text-white shadow'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🎬 প্রিভিউ ও টাইমলাইন
                </button>
                <button
                  onClick={() => setEditorSubTab('media')}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bangla font-semibold text-center transition-all ${
                    editorSubTab === 'media'
                      ? 'bg-purple-600 text-white shadow'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  📁 মিডিয়া ও ফুটেজ
                </button>
                <button
                  onClick={() => setEditorSubTab('properties')}
                  className={`flex-1 py-1.5 px-2 rounded-lg font-bangla font-semibold text-center transition-all ${
                    editorSubTab === 'properties'
                      ? 'bg-purple-600 text-white shadow'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🎨 ফিল্টার ও টেক্সট
                </button>
              </div>

              {/* Editor Workspace:
                  On Desktop (lg+): Shows MediaTools + VideoPlayer + Properties side-by-side
                  On Mobile (<lg): Shows the selected sub-tab panel */}
              <div className="flex-1 flex flex-col lg:flex-row overflow-hidden min-h-0">
                {/* Left Media Tools: Desktop always, Mobile when 'media' */}
                <div
                  className={`h-full overflow-y-auto ${
                    editorSubTab === 'media' ? 'flex-1 flex' : 'hidden lg:flex'
                  }`}
                >
                  <MediaToolsPanel
                    project={activeProject}
                    onUpdateProject={handleUpdateProject}
                    onNavigateTab={(tab) => setActiveTab(tab)}
                  />
                </div>

                {/* Center Video Player Viewport: Desktop always, Mobile when 'player' */}
                <div
                  className={`flex-1 flex-col overflow-hidden min-h-0 ${
                    editorSubTab === 'player' ? 'flex' : 'hidden lg:flex'
                  }`}
                >
                  <div className="flex-1 flex items-center justify-center p-1 sm:p-2 lg:p-4 bg-[#090b10] overflow-hidden min-h-0">
                    <div className="w-full max-w-4xl h-full flex flex-col items-center justify-center min-h-0">
                      <VideoPlayer
                        project={activeProject}
                        currentTime={currentTime}
                        onTimeUpdate={setCurrentTime}
                        isPlaying={isPlaying}
                        onPlayPause={() => setIsPlaying(!isPlaying)}
                        aspectRatio={activeProject.aspectRatio}
                      />
                    </div>
                  </div>

                  {/* Bottom Multitrack Timeline */}
                  <div className="shrink-0 z-10 border-t border-gray-800">
                    <Timeline
                      project={activeProject}
                      currentTime={currentTime}
                      onTimeUpdate={setCurrentTime}
                      onUpdateProject={handleUpdateProject}
                      isPlaying={isPlaying}
                      onPlayPause={() => setIsPlaying(!isPlaying)}
                    />
                  </div>
                </div>

                {/* Right Properties & Effects: Desktop always, Mobile when 'properties' */}
                <div
                  className={`h-full overflow-y-auto ${
                    editorSubTab === 'properties' ? 'flex-1 flex' : 'hidden lg:flex'
                  }`}
                >
                  <PropertiesPanel
                    project={activeProject}
                    onUpdateProject={handleUpdateProject}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'story' && activeProject && (
            <AIStoryGenerator
              project={activeProject}
              onUpdateProject={handleUpdateProject}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'voice' && activeProject && (
            <AIVoiceStudio
              project={activeProject}
              onUpdateProject={handleUpdateProject}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'frames' && activeProject && (
            <ScreenshotCapture
              project={activeProject}
              onUpdateProject={handleUpdateProject}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'hook' && activeProject && (
            <HookVideoPanel
              project={activeProject}
              onUpdateProject={handleUpdateProject}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'extra-frames' && activeProject && (
            <ExtraFramesPanel
              project={activeProject}
              onUpdateProject={handleUpdateProject}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'music' && activeProject && (
            <AudioEditorPanel
              project={activeProject}
              onUpdateProject={handleUpdateProject}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'export' && activeProject && (
            <ExportCenter
              project={activeProject}
              onUpdateProject={handleUpdateProject}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}
        </main>
      </div>

      {/* 3. Mobile Bottom Navigation Bar (Visible on mobile/tablet) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-14 bg-[#0d0f17] border-t border-gray-800 flex items-center justify-around px-2 z-40 select-none backdrop-blur-md">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center justify-center p-1 rounded-lg transition-colors ${
            activeTab === 'dashboard' ? 'text-purple-400 font-bold' : 'text-gray-400'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span className="text-[10px] font-bangla mt-0.5">ড্যাশবোর্ড</span>
        </button>

        <button
          onClick={() => setActiveTab('editor')}
          className={`flex flex-col items-center justify-center p-1 rounded-lg transition-colors ${
            activeTab === 'editor' ? 'text-purple-400 font-bold' : 'text-gray-400'
          }`}
        >
          <Video className="w-4 h-4" />
          <span className="text-[10px] font-bangla mt-0.5">এডিটর</span>
        </button>

        <button
          onClick={() => setActiveTab('story')}
          className={`flex flex-col items-center justify-center p-1 rounded-lg transition-colors ${
            activeTab === 'story' ? 'text-purple-400 font-bold' : 'text-gray-400'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span className="text-[10px] font-bangla mt-0.5">AI গল্প</span>
        </button>

        <button
          onClick={() => setActiveTab('voice')}
          className={`flex flex-col items-center justify-center p-1 rounded-lg transition-colors ${
            activeTab === 'voice' ? 'text-purple-400 font-bold' : 'text-gray-400'
          }`}
        >
          <Mic className="w-4 h-4" />
          <span className="text-[10px] font-bangla mt-0.5">ভয়েস</span>
        </button>

        <button
          onClick={() => setActiveTab('export')}
          className={`flex flex-col items-center justify-center p-1 rounded-lg transition-colors ${
            activeTab === 'export' ? 'text-cyan-400 font-bold' : 'text-gray-400'
          }`}
        >
          <Download className="w-4 h-4" />
          <span className="text-[10px] font-bangla mt-0.5">এক্সপোর্ট</span>
        </button>

        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center p-1 rounded-lg text-gray-400 hover:text-white"
        >
          <Menu className="w-4 h-4" />
          <span className="text-[10px] font-bangla mt-0.5">মেনু</span>
        </button>
      </nav>

      {/* 4. Settings Modal */}
      {activeProject && (
        <ProjectSettingsModal
          project={activeProject}
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          onSave={(patch) => handleUpdateProject(patch, true)}
        />
      )}

      {/* 5. Help & Manual Modal */}
      <HelpManualModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
      />
    </div>
  );
}
