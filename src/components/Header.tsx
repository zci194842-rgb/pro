import React, { useState, useEffect } from 'react';
import { LayoutGrid, FolderClosed, Clock, ShieldAlert, Award, Pencil, Sparkles } from 'lucide-react';

interface HeaderProps {
  currentTab: 'projects' | 'cabinet' | 'collage';
  onTabChange: (tab: 'projects' | 'cabinet' | 'collage') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  profile: {
    name: string;
    role: string;
    bio: string;
    avatarColor: string;
    avatar?: string;
  };
  onEditProfile: () => void;
  stats: {
    projectsCount: number;
    foldersCount: number;
    filesCount: number;
  };
}

export default function Header({
  currentTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  profile,
  onEditProfile,
  stats,
}: HeaderProps) {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('zh-CN', { hour12: false }));
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  const getThemeGradient = (color: string) => {
    switch (color) {
      case 'violet': // We map 'violet' to the main muted rose-pink
        return 'from-pink-100 to-pink-200 border-pink-300';
      case 'emerald': // Map emerald to desaturated greyish green
        return 'from-gray-100 to-gray-200 border-gray-300';
      case 'rose': // Map rose to a dusty soft rose
        return 'from-pink-200 to-pink-300 border-pink-400';
      case 'amber': // Map amber to soft sand-ash
        return 'from-gray-200 to-pink-100 border-gray-400';
      default:
        return 'from-pink-100 to-pink-200 border-pink-300';
    }
  };

  return (
    <header className="relative w-full max-w-7xl mx-auto mb-10 px-4 pt-10">
      {/* Decorative Scrapbook Background Grid & Lace Highlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-11/12 h-44 bg-gradient-to-br from-gray-100 to-gray-50/50 border border-dashed border-gray-200/60 rounded-3xl pointer-events-none" />
      <div className="absolute top-0 left-4 right-4 h-2 bg-polka-dots opacity-20 pointer-events-none" />

      {/* Main Collage Header Board */}
      <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-stretch justify-between gap-8 p-10 rounded-2xl glass-3d shadow-xl overflow-hidden scallop-lace-bottom">
        
        {/* Delicate Lace ribbon trim at the very top of header card */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-radial-gradient lace-border-top opacity-30" />

        {/* Washi Tape Accent at the top of the board */}
        <div className="absolute top-0 left-1/4 w-32 h-6 washi-tape-pink -rotate-2 z-20 flex items-center justify-center shadow-xs">
          <span className="text-[9px] font-mono tracking-widest text-pink-500 font-bold">SEOUL EDITORIAL</span>
        </div>
        <div className="absolute top-1 right-20 w-24 h-5 washi-tape-gray rotate-3 z-20 flex items-center justify-center opacity-70">
          <span className="text-[8px] font-mono tracking-wider text-charcoal/40">ARCHIVE SYSTEM</span>
        </div>

        {/* Profile segment styled as a taped Polaroid Frame */}
        <div className="flex flex-col sm:flex-row items-center gap-8">
          {/* Polaroid Avatar Box */}
          <div className="relative group shrink-0">
            {/* Hanging Tape */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-16 h-5 washi-tape-gold rotate-3 z-20" />
            
            {/* Polaroid Container */}
            <div className="p-3 pb-6 rounded-lg polaroid-frame tilt-left-deep group-hover:rotate-0 group-hover:scale-105 transition-all duration-300 shadow-xl border border-gray-200 w-32 sm:w-36 bg-white collage-shadow-pink">
              <div className="aspect-square bg-gradient-to-tr from-pink-100/65 to-gray-100 rounded-sm border border-gray-150 flex items-center justify-center overflow-hidden relative">
                {profile.avatar ? (
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover relative z-10"
                  />
                ) : (
                  <>
                    <div className="absolute inset-0 bg-polka-dots opacity-30 mix-blend-multiply" />
                    <span className="text-5xl font-serif italic text-pink-400 font-bold relative z-10">
                      {profile.name ? profile.name.slice(0, 1).toUpperCase() : 'L'}
                    </span>
                  </>
                )}
              </div>
              <div className="mt-3 text-center">
                <span className="text-[9px] font-mono text-gray-400 tracking-widest font-semibold uppercase">AURA.2026 // KR</span>
              </div>
              
              <button
                onClick={onEditProfile}
                id="edit-profile-btn"
                className="absolute -bottom-1 -right-1 p-2 bg-charcoal hover:bg-pink-400 text-white rounded-lg shadow-md transition-colors duration-200 cursor-pointer z-10"
                title="修改个人资料"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Bio Text segment in elegant normcore typography */}
          <div className="text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif italic font-medium tracking-tight text-charcoal">
                {profile.name}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono tracking-widest text-pink-400 bg-pink-50 border border-pink-200/60 uppercase font-bold">
                Quiet Luxury
              </span>
            </div>
            
            <p className="text-xs font-mono text-gray-400 tracking-widest uppercase mt-2 font-medium">
              ◇ {profile.role}
            </p>
            
            <div className="h-0.5 w-12 bg-pink-200/80 my-3 rounded-full" />
            
            <p className="text-xs sm:text-sm text-charcoal-light max-w-xl leading-relaxed italic font-serif">
              " {profile.bio} "
            </p>
          </div>
        </div>

        {/* Dynamic System Information & Navigation Panels */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-center sm:items-stretch lg:items-end justify-between lg:justify-center gap-6 w-full lg:w-auto border-t lg:border-t-0 lg:border-l border-dashed border-gray-200 pt-6 lg:pt-0 lg:pl-10 shrink-0">
          
          {/* Tech clock and scrapbook stats */}
          <div className="text-center sm:text-left lg:text-right w-full sm:w-auto">
            <div className="flex items-center lg:justify-end gap-1.5 text-[9px] font-mono text-gray-400 uppercase tracking-widest font-bold">
              <Clock className="w-3.5 h-3.5 text-pink-300" />
              <span>韩系生活美学 · 当前制式</span>
            </div>
            <div className="text-2xl font-mono font-bold text-charcoal tracking-widest mt-1">
              {timeStr || '00:00:00'}
            </div>
            <div className="flex justify-center sm:justify-start lg:justify-end gap-3 text-[10px] font-mono text-gray-400 mt-2 border-t border-gray-100 pt-1.5">
              <span>WORKS: <strong className="text-pink-400 font-semibold">{stats.projectsCount}</strong></span>
              <span>FOLDERS: <strong className="text-pink-400 font-semibold">{stats.foldersCount}</strong></span>
              <span>FILES: <strong className="text-pink-400 font-semibold">{stats.filesCount}</strong></span>
            </div>
          </div>

          {/* Mode Switch Tabs - styled with elegant desaturated button design */}
          <div className="flex glass-3d-dark p-1.5 rounded-xl gap-1.5 shrink-0 w-full sm:w-auto justify-center flex-wrap">
            <button
              onClick={() => onTabChange('projects')}
              id="tab-projects"
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono tracking-widest uppercase transition-all duration-300 cursor-pointer ${
                currentTab === 'projects'
                  ? 'bg-charcoal text-white font-medium shadow-md'
                  : 'text-gray-400 hover:text-charcoal hover:bg-white/50'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>作品展示集</span>
            </button>
            <button
              onClick={() => onTabChange('cabinet')}
              id="tab-cabinet"
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono tracking-widest uppercase transition-all duration-300 cursor-pointer ${
                currentTab === 'cabinet'
                  ? 'bg-charcoal text-white font-medium shadow-md'
                  : 'text-gray-400 hover:text-charcoal hover:bg-white/50'
              }`}
            >
              <FolderClosed className="w-3.5 h-3.5" />
              <span>文件收纳箱</span>
            </button>
            <button
              onClick={() => onTabChange('collage')}
              id="tab-collage"
              className={`flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-mono tracking-widest uppercase transition-all duration-300 cursor-pointer ${
                currentTab === 'collage'
                  ? 'bg-charcoal text-white font-medium shadow-md'
                  : 'text-gray-400 hover:text-charcoal hover:bg-white/50'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>艺术拼贴画</span>
            </button>
          </div>

        </div>
      </div>

      {/* Aesthetic Search Bar with dotted lace-border style */}
      {currentTab !== 'collage' && (
        <div className="mt-6 flex gap-4 p-1">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={
                currentTab === 'projects'
                  ? '◇ 搜寻项目作品（名称、核心技术、设计关键词...）'
                  : '◇ 检索存储档案（文件夹名称、纯文本文档、核心分类...）'
              }
              className="w-full py-3.5 pl-12 pr-4 rounded-xl glass-3d text-charcoal placeholder-gray-400 text-xs font-mono tracking-wide focus:outline-hidden focus:bg-white/40 focus:border-pink-300 focus:ring-1 focus:ring-pink-200 transition-all shadow-xs"
            />
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-300 pointer-events-none">
              <svg
                className="w-4.5 h-4.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-mono text-gray-400 hover:text-charcoal bg-gray-100 border border-gray-200 px-2 py-0.5 rounded cursor-pointer"
              >
                RESET
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
