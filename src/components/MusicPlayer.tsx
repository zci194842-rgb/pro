import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Music, Disc, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

export default function MusicPlayer() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed bottom-6 left-6 z-50 font-sans select-none pointer-events-auto">
      {/* Expanded Player Panel - Kept mounted so music continues playing */}
      <motion.div
        initial={false}
        animate={{
          opacity: isOpen ? 1 : 0,
          scale: isOpen ? 1 : 0.8,
          y: isOpen ? 0 : 20,
          x: isOpen ? 0 : -20,
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        style={{
          pointerEvents: isOpen ? 'auto' : 'none',
          visibility: isOpen ? 'visible' : 'hidden',
        }}
        className="mb-3 w-[340px] glass-3d rounded-2xl p-4 shadow-2xl relative overflow-hidden text-charcoal origin-bottom-left"
      >
        {/* Washi tape decoration */}
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-28 h-5 washi-tape-gold rotate-2 opacity-90 z-20" />
        
        {/* Header info */}
        <div className="flex items-center justify-between mt-2 mb-3 border-b border-dashed border-pink-200/40 pb-2">
          <div className="flex items-center gap-1.5">
            <Disc className="w-4 h-4 text-pink-400 animate-spin-slow" />
            <span className="text-xs font-bold text-charcoal-light tracking-wider font-sans">
              Aura BGM Player
            </span>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-[10px] text-gray-500 hover:text-charcoal px-2 py-0.5 border border-pink-200/30 hover:border-pink-300/60 rounded-md transition-all cursor-pointer font-mono bg-white/40"
          >
            收起 [Collapse]
          </button>
        </div>

        {/* Sub title / Song info */}
        <div className="mb-3 px-1">
          <p className="text-xs font-medium text-charcoal flex items-center gap-1">
            <Music className="w-3.5 h-3.5 text-pink-400 shrink-0" />
            <span className="truncate">Melody - 陶喆 (David Tao)</span>
          </p>
          <p className="text-[9px] text-gray-400 font-mono mt-0.5">
            ID: 79938 · NetEase Cloud Music Outchain Player
          </p>
        </div>

        {/* Embedded IFrame Player */}
        <div className="relative rounded-xl overflow-hidden border border-pink-200/25 bg-white/30 backdrop-blur-md">
          <iframe
            title="NetEase Cloud Music Outchain Player"
            src="https://music.163.com/outchain/player?type=2&id=79938&auto=1&height=66"
            width="100%"
            height="66"
            frameBorder="no"
            border="0"
            marginWidth={0}
            marginHeight={0}
            className="block"
          />
        </div>

        {/* Autoplay reminder */}
        <div className="mt-2 text-[9px] text-gray-500 leading-tight bg-white/40 p-2 rounded-lg border border-pink-200/20 flex items-start gap-1">
          <Sparkles className="w-3 h-3 text-pink-400 mt-0.5 shrink-0" />
          <span>
            温馨提示：若未自动播放，请点击播放器中的播放按钮。部分浏览器安全策略限制网页首次加载时自动播放声音。
          </span>
        </div>
      </motion.div>

      {/* Floating Entry Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-4 py-3 glass-3d glass-3d-interactive text-charcoal rounded-full font-mono text-[11px] tracking-wider uppercase shadow-md hover:shadow-lg relative overflow-hidden group cursor-pointer transition-all duration-300"
      >
        <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
        <div className="relative flex items-center justify-center w-5 h-5">
          <Disc className={`w-5 h-5 text-pink-400 ${isOpen ? 'animate-spin-slow' : 'animate-pulse'}`} />
          <Music className="w-2.5 h-2.5 text-pink-500 absolute" />
        </div>
        <span className="font-bold font-sans text-xs text-charcoal-light">背景音乐 / Music</span>
        {isOpen ? (
          <ChevronLeft className="w-3.5 h-3.5 text-gray-400" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        )}
      </motion.button>
    </div>
  );
}
