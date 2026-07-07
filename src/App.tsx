import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ProfileEdit from './components/ProfileEdit';
import ProjectShowcase from './components/ProjectShowcase';
import FileCabinet from './components/FileCabinet';
import FilePreviewer from './components/FilePreviewer';
import CollageCanvas from './components/CollageCanvas';
import QQDecoManager from './components/QQDecoManager';
import { Project, Folder, FileItem } from './types';
import { dbService, seedInitialData } from './lib/db';
import { Sparkles, Loader2, Award, Heart } from 'lucide-react';

export default function App() {
  const [dbReady, setDbReady] = useState(false);
  const [currentTab, setCurrentTab] = useState<'projects' | 'cabinet' | 'collage'>('projects');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDecoMode, setIsDecoMode] = useState(false);
  
  // Profile settings state (persisted in localStorage)
  const [profile, setProfile] = useState({
    name: '小林 (Lin)',
    role: '全栈创意工程师 / UIUX 体验设计师',
    bio: '致力于在逻辑编码与感性美学之间寻找平衡。主攻现代前端、微交互动效与数字艺术探索。',
    avatarColor: 'rose',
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
        await seedInitialData();
        await refreshAllData();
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

  if (!dbReady) {
    return (
      <div className="min-h-screen bg-pink-50 bg-polka-dots flex flex-col items-center justify-center text-charcoal">
        <div className="text-center bg-white p-8 rounded-2xl border border-gray-200 shadow-xl max-w-sm relative">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-5 washi-tape-pink rotate-1" />
          <Loader2 className="w-8 h-8 text-pink-300 animate-spin mx-auto mb-4" />
          <h3 className="text-xl font-display font-medium tracking-tight text-charcoal">
            Aura Portfolio & File Cabinet
          </h3>
          <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mt-1">正在检索 IndexedDB 数据存储...</p>
        </div>
      </div>
    );
  }

  // Calculate statistics
  const stats = {
    projectsCount: projects.length,
    foldersCount: folders.length,
    filesCount: files.length,
  };

  // Determine actual active folder id
  const activeFolderId = currentFolderId || (folders.length > 0 ? folders[0].id : '');

  return (
    <div className="relative min-h-screen w-full bg-pink-50 bg-polka-dots text-charcoal flex flex-col font-sans select-none overflow-x-hidden pb-12">
      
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

    </div>
  );
}
