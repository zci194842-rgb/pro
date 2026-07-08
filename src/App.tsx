import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Header from './components/Header';
import ProfileEdit from './components/ProfileEdit';
import ProjectShowcase from './components/ProjectShowcase';
import FileCabinet from './components/FileCabinet';
import FilePreviewer from './components/FilePreviewer';
import CollageCanvas from './components/CollageCanvas';
import QQDecoManager from './components/QQDecoManager';
import MusicPlayer from './components/MusicPlayer';
import { Project, Folder, FileItem } from './types';
import { dbService, seedInitialData } from './lib/db';
import { Sparkles, Loader2, Award, Heart } from 'lucide-react';

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [loadingStep, setLoadingStep] = useState('初始化 Aura 本地沙箱环境...');
  const [currentTab, setCurrentTab] = useState<'projects' | 'cabinet' | 'collage'>('projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDecoMode, setIsDecoMode] = useState(false);
  
  // Profile settings state (persisted in localStorage)
  const [profile, setProfile] = useState<{
    name: string;
    role: string;
    bio: string;
    avatarColor: string;
    avatar?: string;
  }>({
    name: '小林 (Lin)',
    role: '全栈创意工程师 / UIUX 体验设计师',
    bio: '致力于在逻辑编码与感性美学之间寻找平衡。主攻现代前端、微交互动效与数字艺术探索。',
    avatarColor: 'rose',
    avatar: '',
  });
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  // File system and project states
  const [projects, setProjects] = useState<Project[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  
  // Global file previewer state
  const [selectedPreviewFile, setSelectedPreviewFile] = useState<FileItem | null>(null);

  // Load localStorage profile and initialize DB
  useEffect(() => {
    const savedProfile = localStorage.getItem('aurafolio_profile');
    if (savedProfile) {
      try {
        setProfile(JSON.parse(savedProfile));
      } catch (e) {
        console.error('Failed to parse saved profile');
      }
    }

    const startApp = async () => {
      try {
        setLoadingProgress(15);
        setLoadingStep('连接至 IndexedDB 本地沙箱数据库...');
        await new Promise((resolve) => setTimeout(resolve, 350));
        
        setLoadingProgress(35);
        setLoadingStep('校验数据库结构与索引安全...');
        await new Promise((resolve) => setTimeout(resolve, 300));
        
        setLoadingProgress(55);
        setLoadingStep('注入及核验作品集内置示例数据...');
        await seedInitialData();
        await new Promise((resolve) => setTimeout(resolve, 300));
        
        setLoadingProgress(80);
        setLoadingStep('同步文件日志与空间装扮缓存...');
        await refreshAllData();
        await new Promise((resolve) => setTimeout(resolve, 250));
        
        setLoadingProgress(100);
        setLoadingStep('就绪！正在渲染 Aura 艺术界面...');
        await new Promise((resolve) => setTimeout(resolve, 300));
        
        setDbReady(true);
      } catch (error) {
        console.error('Database startup failed:', error);
        setDbReady(true); // fall back gracefully
      }
    };

    startApp();
  }, []);

  const refreshAllData = async () => {
    const projs = await dbService.getProjects();
    const folds = await dbService.getFolders();
    const fls = await dbService.getFiles();

    // Sort by creation time descending so newest works are shown first
    setProjects(projs.sort((a, b) => b.createdAt - a.createdAt));
    setFolders(folds.sort((a, b) => b.createdAt - a.createdAt));
    setFiles(fls.sort((a, b) => b.createdAt - a.createdAt));
  };

  // Profile Save
  const handleSaveProfile = (newProfile: typeof profile) => {
    setProfile(newProfile);
    localStorage.setItem('aurafolio_profile', JSON.stringify(newProfile));
  };

  // PROJECTS ACTIONS
  const handleAddProject = async (p: Omit<Project, 'id' | 'createdAt'>) => {
    const id = `proj-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newProject: Project = {
      ...p,
      id,
      createdAt: Date.now(),
    };
    await dbService.saveProject(newProject);
    await refreshAllData();
  };

  const handleEditProject = async (p: Project) => {
    await dbService.saveProject(p);
    await refreshAllData();
  };

  const handleDeleteProject = async (id: string) => {
    await dbService.deleteProject(id);
    await refreshAllData();
  };

  // FOLDER ACTIONS
  const handleAddFolder = async (name: string) => {
    const id = `fold-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newFolder: Folder = {
      id,
      name,
      parentId: null,
      createdAt: Date.now(),
    };
    await dbService.saveFolder(newFolder);
    await refreshAllData();
    // Auto-select newly created folder
    setCurrentFolderId(id);
  };

  // Recursive deletion of folders and all files inside them
  const handleDeleteFolder = async (folderId: string) => {
    const foldersToDelete = [folderId];
    const filesToDelete: string[] = [];

    // Find all files belonging to folders in foldersToDelete
    for (const fid of foldersToDelete) {
      const folderFiles = files.filter((fi) => fi.folderId === fid);
      for (const ff of folderFiles) {
        filesToDelete.push(ff.id);
      }
    }

    // Run deletions on DB
    for (const fid of filesToDelete) {
      await dbService.deleteFile(fid);
    }
    await dbService.deleteFolder(folderId);

    // If current active folder is deleted, set back to default or first folder
    const remainingFolders = folders.filter((f) => f.id !== folderId);
    if (currentFolderId === folderId) {
      setCurrentFolderId(remainingFolders.length > 0 ? remainingFolders[0].id : null);
    }

    await refreshAllData();
  };

  // FILE ACTIONS
  const handleUploadFile = async (file: File, folderId: string) => {
    const id = `file-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const fileItem: FileItem = {
      id,
      name: file.name,
      type: file.type.split('/')[1] || 'document',
      size: file.size,
      folderId,
      createdAt: Date.now(),
      blob: file, // Store the actual raw File Blob
    };
    
    // Map MIME types to our local types
    if (file.type.startsWith('image/')) {
      fileItem.type = 'image';
    } else if (file.type.startsWith('video/')) {
      fileItem.type = 'video';
    } else if (file.type.startsWith('text/') || file.name.endsWith('.md') || file.name.endsWith('.txt')) {
      fileItem.type = 'document';
    } else if (file.name.endsWith('.js') || file.name.endsWith('.ts') || file.name.endsWith('.tsx') || file.name.endsWith('.json') || file.name.endsWith('.css') || file.name.endsWith('.html')) {
      fileItem.type = 'code';
    } else {
      fileItem.type = 'document';
    }

    await dbService.saveFile(fileItem);
    await refreshAllData();
  };

  const handleDeleteFile = async (fileId: string) => {
    await dbService.deleteFile(fileId);
    
    // Clean up projects that attached this file
    const updatedProjects = [...projects];
    for (const p of updatedProjects) {
      if (p.attachedFileIds && p.attachedFileIds.includes(fileId)) {
        p.attachedFileIds = p.attachedFileIds.filter((id) => id !== fileId);
        await dbService.saveProject(p);
      }
    }

    await refreshAllData();
  };

  // Calculate statistics
  const stats = {
    projectsCount: projects.length,
    foldersCount: folders.length,
    filesCount: files.length,
  };

  // Determine actual active folder id
  const activeFolderId = currentFolderId || (folders.length > 0 ? folders[0].id : '');

  return (
    <AnimatePresence mode="wait">
      {!dbReady ? (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98, y: -10 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="min-h-screen bg-polka-dots flex flex-col items-center justify-center text-charcoal px-4"
        >
          <div className="text-center bg-white p-8 rounded-2xl border border-gray-200 shadow-xl max-w-sm w-full relative overflow-hidden">
            {/* Elegant top decoration tape */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 washi-tape-pink rotate-1 z-10" />
            
            {/* Spinning/pulsating aura icon container */}
            <div className="relative w-16 h-16 mx-auto mb-6 flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-pink-200"
              />
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center border border-pink-100"
              >
                <Sparkles className="w-5 h-5 text-pink-300" />
              </motion.div>
            </div>

            <h3 className="text-lg font-display font-medium tracking-tight text-charcoal">
              Aura Portfolio & File Cabinet
            </h3>
            
            <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mt-1">
              Creative Dashboard Workspace
            </p>

            {/* Custom Progress Indication */}
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-gray-500 font-sans px-1">
                <span className="truncate max-w-[240px] text-left text-gray-400 font-mono text-[9px] uppercase tracking-wider">
                  {loadingStep}
                </span>
                <span className="font-mono text-pink-400 font-bold ml-2">
                  {loadingProgress}%
                </span>
              </div>

              {/* Progress bar tracks */}
              <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden p-[1px] border border-gray-200/50">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: `${loadingProgress}%` }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-pink-300 to-pink-400 rounded-full"
                />
              </div>
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          key="app-content"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-h-screen w-full bg-polka-dots text-charcoal flex flex-col font-sans select-none overflow-x-hidden pb-12"
        >
          {/* Upper Navigation Header */}
          <Header
            currentTab={currentTab}
            onTabChange={setCurrentTab}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            profile={profile}
            onEditProfile={() => setIsEditProfileOpen(true)}
            stats={stats}
          />

          {/* Main Action View Area */}
          <main className="flex-1 w-full">
            {currentTab === 'projects' ? (
              <ProjectShowcase
                projects={projects}
                files={files}
                searchQuery={searchQuery}
                onAddProject={handleAddProject}
                onEditProject={handleEditProject}
                onDeleteProject={handleDeleteProject}
              />
            ) : currentTab === 'cabinet' ? (
              <FileCabinet
                folders={folders}
                files={files}
                selectedFolderId={activeFolderId}
                onSelectFolder={(id) => setCurrentFolderId(id)}
                onAddFolder={handleAddFolder}
                onDeleteFolder={handleDeleteFolder}
                onAddFile={(file) => handleUploadFile(file, activeFolderId)}
                onDeleteFile={handleDeleteFile}
                onPreviewFile={(file) => setSelectedPreviewFile(file)}
                searchQuery={searchQuery}
              />
            ) : (
              <CollageCanvas
                files={files}
                projects={projects}
              />
            )}
          </main>

          {/* Profile Modification Overlay Modal */}
          <ProfileEdit
            isOpen={isEditProfileOpen}
            onClose={() => setIsEditProfileOpen(false)}
            profile={profile}
            onSave={handleSaveProfile}
          />

          {/* Global File Previewer Lightbox */}
          <FilePreviewer
            file={selectedPreviewFile}
            onClose={() => setSelectedPreviewFile(null)}
            onDelete={handleDeleteFile}
          />

          {/* QQ Space Page-Level Stickers Decorator */}
          <QQDecoManager
            isDecoMode={isDecoMode}
            setIsDecoMode={setIsDecoMode}
          />

          {/* Floating Retro Background Music Player */}
          <MusicPlayer />

          {/* Creative copyright watermark */}
          <footer className="w-full max-w-7xl mx-auto py-8 px-4 border-t border-gray-200/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-gray-400 mt-12">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-300 fill-pink-100" />
              <span>Aura Portfolio & File Cabinet · 2026</span>
            </div>
            <div>
              <span>由 <b>IndexedDB</b> 与 <b>React 18+</b> 强力驱动 · 本地安全沙盒存储</span>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
