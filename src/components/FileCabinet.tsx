import React, { useState, useRef } from 'react';
import { Folder, FileItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FolderPlus, Plus, FileText, Image, Film, FileCode, File, Trash2, 
  UploadCloud, ArrowDown, FolderOpen, Heart, Eye, Link, Sparkles
} from 'lucide-react';

interface FileCabinetProps {
  folders: Folder[];
  files: FileItem[];
  selectedFolderId: string;
  onSelectFolder: (id: string) => void;
  onAddFolder: (name: string) => void;
  onDeleteFolder: (id: string) => void;
  onAddFile: (file: File) => void;
  onDeleteFile: (id: string) => void;
  onPreviewFile: (file: FileItem) => void;
  searchQuery: string;
}

export default function FileCabinet({
  folders,
  files,
  selectedFolderId,
  onSelectFolder,
  onAddFolder,
  onDeleteFolder,
  onAddFile,
  onDeleteFile,
  onPreviewFile,
  searchQuery,
}: FileCabinetProps) {
  const [newFolderName, setNewFolderName] = useState('');
  const [isAddingFolder, setIsAddingFolder] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeFolder = folders.find((f) => f.id === selectedFolderId);

  // Filter files by folder ID and search query
  const filteredFiles = files.filter((file) => {
    const matchesFolder = file.folderId === selectedFolderId;
    const matchesSearch = file.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFolder && matchesSearch;
  });

  const handleAddFolderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    onAddFolder(newFolderName.trim());
    setNewFolderName('');
    setIsAddingFolder(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesUpload(e.dataTransfer.files);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFilesUpload(e.target.files);
    }
  };

  const handleFilesUpload = (uploadedFiles: FileList) => {
    // 10MB size limit check per file
    const MAX_SIZE = 10 * 1024 * 1024;
    for (let i = 0; i < uploadedFiles.length; i++) {
      const file = uploadedFiles[i];
      if (file.size > MAX_SIZE) {
        alert(`文件 "${file.name}" 大小超过了 10MB 限制。请重新挑选。`);
        continue;
      }
      onAddFile(file);
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'image':
        return <Image className="w-5 h-5 text-pink-400" />;
      case 'video':
        return <Film className="w-5 h-5 text-gray-400" />;
      case 'code':
        return <FileCode className="w-5 h-5 text-charcoal-light" />;
      case 'document':
        return <FileText className="w-5 h-5 text-pink-300" />;
      default:
        return <File className="w-5 h-5 text-gray-400" />;
    }
  };

  // Convert files into blob urls and download
  const downloadFile = (file: FileItem) => {
    try {
      const blob = file.blob || new Blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('File download failed', err);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 pb-20 relative z-10 flex flex-col lg:flex-row gap-8 text-xs sm:text-sm font-sans">
      
      {/* LEFT SIDEBAR: Index Card Folders List */}
      <div className="w-full lg:w-72 shrink-0 flex flex-col gap-5">
        
        {/* Kraft Box Wrapper */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm relative overflow-hidden">
          {/* Aesthetic pink washi tape sticker */}
          <div className="absolute top-0 right-6 w-14 h-4 washi-tape-pink rotate-3 z-10" />

          <div className="flex items-center justify-between mb-4 mt-2">
            <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
              <FolderOpen className="w-4 h-4 text-pink-300" />
              手账归档目录
            </h4>
            
            {!isAddingFolder && (
              <button
                onClick={() => setIsAddingFolder(true)}
                id="btn-new-folder"
                className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-charcoal hover:bg-gray-50 transition-all cursor-pointer"
                title="新建收纳夹"
              >
                <FolderPlus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* New Folder Inline Form */}
          <AnimatePresence>
            {isAddingFolder && (
              <motion.form
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                onSubmit={handleAddFolderSubmit}
                className="mb-4 bg-gray-50 p-3 rounded-xl border border-gray-200 overflow-hidden"
              >
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  placeholder="输入收纳夹名..."
                  autoFocus
                  maxLength={15}
                  className="w-full px-3 py-1.5 rounded-lg bg-white border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300"
                />
                <div className="flex justify-end gap-2 mt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingFolder(false)}
                    className="px-2.5 py-1 text-[9px] font-mono uppercase text-gray-400 hover:text-charcoal cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 text-[9px] font-mono uppercase bg-charcoal text-white rounded-md hover:bg-charcoal-light cursor-pointer"
                  >
                    创建
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Folders Tab Stack */}
          <div className="space-y-1.5">
            {folders.map((f, index) => {
              const isSelected = f.id === selectedFolderId;
              const isDefault = f.id === 'default';
              const fileCountInFolder = files.filter((file) => file.folderId === f.id).length;
              
              // Soft colors for tabs
              const tabColorClass = isSelected 
                ? 'bg-pink-100 border-pink-300 text-charcoal font-semibold' 
                : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50/50 hover:text-charcoal';

              return (
                <div
                  key={f.id}
                  className={`group flex items-center justify-between p-3 rounded-xl border transition-all duration-300 cursor-pointer ${tabColorClass}`}
                  onClick={() => onSelectFolder(f.id)}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isSelected ? 'bg-pink-400' : 'bg-gray-300'}`} />
                    <span className="text-xs font-mono truncate tracking-wide">{f.name}</span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[9px] font-mono text-gray-400 bg-gray-100/80 px-1.5 py-0.5 rounded">
                      {fileCountInFolder}
                    </span>
                    
                    {!isDefault && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`确认删除收纳夹 "${f.name}" 吗？该文件夹下的所有关联文件也将一同清除。`)) {
                            onDeleteFolder(f.id);
                          }
                        }}
                        className="p-1 text-gray-300 hover:text-rose-500 rounded hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                        title="删除收纳夹"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info card designed as visual polaroid sticker */}
        <div className="polaroid-frame p-4 pb-6 rounded-2xl bg-white border border-gray-200 tilt-left">
          <h5 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">手账说明书</h5>
          <p className="text-[11px] text-charcoal-light leading-relaxed">
            极简主义美学文件柜基于 <strong className="text-pink-400 font-medium">IndexedDB</strong> 完美离线运行，您可以存放高达 <strong className="text-pink-400 font-medium">10MB</strong> 的设计图、日志或是文献。文件在此只留存在您的浏览器缓存中，安全私密，不经任何云服务器。
          </p>
        </div>

      </div>

      {/* RIGHT FILE EXPLORER */}
      <div className="flex-1 flex flex-col gap-6">
        
        {/* Active Folder Title Ribbon */}
        <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-xl relative overflow-hidden">
          {/* Edge Scalloped Lace */}
          <div className="absolute bottom-0 left-0 w-full h-1.5 bg-pink-100/50 border-b border-dashed border-pink-200" />
          
          <div className="flex items-center gap-3">
            <span className="text-xl font-display font-bold italic text-pink-400">◇</span>
            <div>
              <h3 className="text-sm font-mono font-bold text-charcoal">
                {activeFolder ? activeFolder.name : '未知目录'}
              </h3>
              <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mt-0.5">
                当前共有 {filteredFiles.length} 个存储归档件
              </p>
            </div>
          </div>
        </div>

        {/* Drag and Drop Box designed as an embroidered linen envelope */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center text-center transition-all duration-300 cursor-pointer overflow-hidden ${
            isDragging
              ? 'border-pink-400 bg-pink-50/50'
              : 'border-pink-200 bg-white hover:border-pink-300'
          }`}
        >
          {/* Grid Background */}
          <div className="absolute inset-0 bg-polka-dots opacity-10 pointer-events-none" />

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileInputChange}
            multiple
            className="hidden"
          />

          <UploadCloud className={`w-10 h-10 mb-4 transition-transform duration-300 ${isDragging ? 'scale-110 text-pink-400' : 'text-pink-300'}`} />

          <p className="text-xs font-mono text-charcoal font-medium tracking-wide">
            拖拽文件到此，或 <span className="text-pink-400 underline decoration-dashed">点击本地上传</span>
          </p>
          <p className="text-[10px] font-mono text-gray-400 mt-2 tracking-widest uppercase">
            支持图片、图纸、文本、程序代码或设计规范（10MB限制）
          </p>
        </div>

        {/* Files Grid styled as notes clips */}
        {filteredFiles.length === 0 ? (
          <div className="text-center py-20 rounded-2xl border border-dashed border-gray-200 bg-white/40">
            <FolderOpen className="w-8 h-8 text-gray-300 mx-auto mb-3" />
            <p className="text-xs font-mono text-gray-400 tracking-wider">此文件夹空空如也，快上传第一份手账吧</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFiles.map((file) => {
              return (
                <div
                  key={file.id}
                  className="group relative bg-white border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                >
                  {/* Small decorative paperclip label */}
                  <div className="absolute -top-1.5 left-4 w-6 h-4 washi-tape-pink rotate-6 z-10 rounded-sm" />

                  <div>
                    {/* Icon and action tools */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="p-2 rounded-lg bg-gray-50 border border-gray-100 shrink-0">
                        {getFileIcon(file.type)}
                      </div>

                      {/* File item actions */}
                      <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={() => onPreviewFile(file)}
                          className="p-1.5 text-gray-400 hover:text-charcoal bg-gray-50 border border-gray-100 rounded-lg hover:shadow-xs cursor-pointer"
                          title="预览内容"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => downloadFile(file)}
                          className="p-1.5 text-gray-400 hover:text-charcoal bg-gray-50 border border-gray-100 rounded-lg hover:shadow-xs cursor-pointer"
                          title="下载到本地"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`确定永久销毁档案 "${file.name}" 吗？`)) {
                              onDeleteFile(file.id);
                            }
                          }}
                          className="p-1.5 text-gray-400 hover:text-rose-500 bg-gray-50 border border-gray-100 rounded-lg hover:shadow-xs cursor-pointer"
                          title="删除档案"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Metadata */}
                    <h4 className="text-xs font-mono font-bold text-charcoal truncate pr-2" title={file.name}>
                      {file.name}
                    </h4>
                    
                    <p className="text-[9px] font-mono text-gray-400 mt-1">
                      格式: {file.type.toUpperCase()} · 大小: {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>

                  {/* Attachment indicator if any */}
                  <div className="mt-4 pt-3 border-t border-dashed border-gray-100 flex items-center justify-between">
                    <span className="text-[8px] font-mono text-gray-400 uppercase tracking-widest">
                      {new Date(file.createdAt).toLocaleDateString('zh-CN')}
                    </span>
                    <button
                      onClick={() => onPreviewFile(file)}
                      className="text-[9px] font-mono text-pink-400 hover:text-charcoal flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>Quick View</span>
                      <span>→</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}
