import React, { useState, useRef } from 'react';
import { X, Save, Sparkles, Heart, Camera, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProfileEditProps {
  isOpen: boolean;
  onClose: () => void;
  profile: {
    name: string;
    role: string;
    bio: string;
    avatarColor: string;
    avatar?: string;
  };
  onSave: (newProfile: { name: string; role: string; bio: string; avatarColor: string; avatar?: string }) => void;
}

export default function ProfileEdit({ isOpen, onClose, profile, onSave }: ProfileEditProps) {
  const [name, setName] = useState(profile.name);
  const [role, setRole] = useState(profile.role);
  const [bio, setBio] = useState(profile.bio);
  const [avatarColor, setAvatarColor] = useState(profile.avatarColor);
  const [avatar, setAvatar] = useState(profile.avatar || '');
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        alert('头像图片大小不能超过 2MB，请重新选择。');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatar(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name, role, bio, avatarColor, avatar });
    onClose();
  };

  if (!isOpen) return null;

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

        {/* Modal Window styled as a Kraft Paper or Aesthetic Minimal Box */}
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 15 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.96, opacity: 0, y: 15 }}
          className="w-full max-w-lg rounded-2xl glass-3d p-8 shadow-2xl relative z-10 overflow-hidden"
        >
          {/* Aesthetic Tape on Top of Dialog */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 washi-tape-pink rotate-1 z-20" />

          <div className="flex items-center justify-between mb-6 mt-2">
            <h3 className="text-2xl font-display font-medium text-charcoal flex items-center gap-2">
              <Heart className="w-5 h-5 text-pink-300 fill-pink-300" />
              自定义手账简介
            </h3>
            <button
              onClick={onClose}
              className="p-1.5 text-gray-400 hover:text-charcoal hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Avatar Upload */}
            <div>
              <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">
                个性头像 / 归档照片
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-gray-200 bg-gray-50/50 relative overflow-hidden">
                <div className="absolute inset-0 bg-polka-dots opacity-5 pointer-events-none" />
                
                {/* Avatar Preview */}
                <div className="relative shrink-0">
                  <div className="w-16 h-16 rounded-lg border border-gray-200 overflow-hidden bg-white flex items-center justify-center relative shadow-xs">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt="Avatar Preview"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-gray-100 to-gray-200 text-charcoal font-serif italic text-2xl font-bold">
                        {name ? name.slice(0, 1).toUpperCase() : 'L'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Upload controls */}
                <div className="flex-1 text-center sm:text-left">
                  <p className="text-[10px] font-mono text-gray-400 uppercase tracking-wider mb-2">
                    支持 JPG, PNG 格式 (建议小于 2MB)
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-300 text-[10px] font-mono bg-white text-charcoal hover:bg-gray-50 transition-all cursor-pointer shadow-xs"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      选择图片
                    </button>
                    {avatar && (
                      <button
                        type="button"
                        onClick={() => setAvatar('')}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-transparent text-[10px] font-mono bg-rose-50 text-rose-500 hover:bg-rose-100 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        清除头像
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={avatarInputRef}
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">
                作品集拥有者姓名
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={20}
                placeholder="例如: 小林 (Lin)"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300 focus:ring-1 focus:ring-pink-200 transition-all"
              />
            </div>

            {/* Role */}
            <div>
              <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">
                创意头衔 / 职业角色
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                maxLength={40}
                placeholder="例如: UIUX 体验设计师 / 创意工程师"
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300 focus:ring-1 focus:ring-pink-200 transition-all"
              />
            </div>

            {/* Biography */}
            <div>
              <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">
                自述简介 / 手账签语
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                maxLength={250}
                placeholder="在此记录您的设计美学思考..."
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300 focus:ring-1 focus:ring-pink-200 transition-all resize-none leading-relaxed"
              />
            </div>

            {/* Color Palette Choice */}
            <div>
              <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3">
                纸张专属渐变基调
              </label>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { id: 'violet', label: '温存粉', classes: 'from-pink-100 to-pink-200 border-pink-300' },
                  { id: 'emerald', label: '灰泥绿', classes: 'from-gray-100 to-gray-200 border-gray-300' },
                  { id: 'rose', label: '烟薰粉', classes: 'from-pink-200 to-pink-300 border-pink-400' },
                  { id: 'amber', label: '沙色灰', classes: 'from-gray-200 to-pink-100 border-gray-400' },
                ].map((col) => (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setAvatarColor(col.id)}
                    className={`p-3 rounded-xl border text-center transition-all duration-300 cursor-pointer ${
                      avatarColor === col.id
                        ? 'bg-pink-100 border-pink-300 text-charcoal shadow-xs font-semibold'
                        : 'bg-white border-gray-200 text-gray-400 hover:border-gray-300'
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-full mx-auto mb-2 bg-gradient-to-tr ${col.classes} border`} />
                    <span className="text-[9px] font-mono">{col.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-charcoal transition-all text-xs font-mono tracking-widest uppercase cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-charcoal hover:bg-charcoal-light text-white font-mono text-xs tracking-widest uppercase shadow-md transition-all cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                保存数据
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
