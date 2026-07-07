import React, { useState, useEffect } from 'react';
import { FileItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowDown, FileText, FileCode, Image, Trash2, Heart, Sparkles } from 'lucide-react';

interface FilePreviewerProps {
  file: FileItem | null;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export default function FilePreviewer({ file, onClose, onDelete }: FilePreviewerProps) {
  const [textPreview, setTextPreview] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [imageSrc, setImageSrc] = useState<string>('');

  useEffect(() => {
    if (!file) {
      setTextPreview('');
      setImageSrc('');
      return;
    }

    const blob = file.blob || new Blob();

    if (file.type === 'image') {
      const url = URL.createObjectURL(blob);
      setImageSrc(url);
      return () => URL.revokeObjectURL(url);
    }

    if (file.type === 'document' || file.type === 'code' || file.type.startsWith('text/')) {
      setLoading(true);
      const reader = new FileReader();
      reader.onload = () => {
        setTextPreview(reader.result as string);
        setLoading(false);
      };
      reader.onerror = () => {
        setTextPreview('⚠️ 文件解析失败，无法加载。');
        setLoading(false);
      };
      reader.readAsText(blob);
    }
  }, [file]);

  if (!file) return null;

  const downloadFile = () => {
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
      console.error('Download error', err);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-charcoal/45 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 15 }}
          className="w-full max-w-2xl rounded-2xl bg-white border border-gray-200 p-6 sm:p-8 shadow-2xl relative z-10 flex flex-col max-h-[85vh] overflow-hidden"
        >
          {/* Decorative adhesive tape */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 washi-tape-pink rotate-1 z-30" />

          {/* Header info */}
          <div className="flex items-center justify-between mb-5 mt-2 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-pink-100 rounded-xl border border-pink-200 text-pink-400">
                {file.type === 'image' ? <Image className="w-5 h-5" /> : file.type === 'code' ? <FileCode className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-mono font-bold text-charcoal truncate max-w-xs sm:max-w-md" title={file.name}>
                  {file.name}
                </h4>
                <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest mt-0.5">
                  {(file.size / 1024).toFixed(1)} KB · 归档档案
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-charcoal hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body Viewer Pane */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 bg-gray-50 rounded-xl border border-gray-200 flex flex-col items-center justify-center min-h-[300px]">
            {loading ? (
              <div className="text-center space-y-2">
                <div className="w-6 h-6 border-2 border-pink-300 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-[10px] font-mono text-gray-400 uppercase tracking-wider">正在加载档案内容...</p>
              </div>
            ) : file.type === 'image' && imageSrc ? (
              /* Polaroid photo style preview */
              <div className="polaroid-frame p-3 pb-8 rounded-lg tilt-right shadow-lg max-w-[90%] bg-white border">
                <img
                  src={imageSrc}
                  alt={file.name}
                  referrerPolicy="no-referrer"
                  className="max-h-[40vh] object-contain rounded-xs border"
                />
                <div className="mt-4 text-center">
                  <span className="text-[9px] font-mono text-gray-400 tracking-wider">IMAGE_AURA_2026</span>
                </div>
              </div>
            ) : (file.type === 'document' || file.type === 'code') && textPreview ? (
              <pre className="w-full text-xs font-mono text-charcoal overflow-x-auto whitespace-pre-wrap leading-relaxed self-start bg-white p-5 rounded-lg border border-gray-200">
                {textPreview}
              </pre>
            ) : (
              <div className="text-center space-y-3 p-8">
                <FileText className="w-10 h-10 text-gray-300 mx-auto" />
                <h4 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">非文本或图片格式</h4>
                <p className="text-[10px] font-mono text-gray-400 max-w-sm leading-relaxed">
                  该归档属于二进制、音视频或其他设计专用格式，不支持在手账预览，您可以点击下方下载按钮还原本地文件。
                </p>
              </div>
            )}
          </div>

          {/* Footer controls */}
          <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between shrink-0">
            <button
              onClick={() => {
                if (confirm('确认要彻底销毁这件归档吗？关联此文件的项目将不会显示此文件。')) {
                  onDelete(file.id);
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 text-xs font-mono text-rose-500 hover:text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              销毁档案
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 text-xs font-mono tracking-widest uppercase cursor-pointer"
              >
                关闭
              </button>
              <button
                onClick={downloadFile}
                className="flex items-center gap-2 px-5 py-2 rounded-xl bg-charcoal hover:bg-charcoal-light text-white text-xs font-mono tracking-widest uppercase shadow-md transition-colors cursor-pointer"
              >
                <ArrowDown className="w-3.5 h-3.5" />
                下载档案
              </button>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
