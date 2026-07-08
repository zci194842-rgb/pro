import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, RotateCw, Trash2, Check, X, HelpCircle, Save, Undo, 
  Anchor, Move, HelpCircle as HelpIcon, ArrowUpRight, Compass, Maximize2, Minimize2
} from 'lucide-react';

interface PageStickerInstance {
  id: string;
  templateId: string;
  x: number; // Left position in % (for responsiveness)
  y: number; // Top position in pixels (to scroll naturally on the page)
  scale: number;
  rotation: number;
  zIndex: number;
  positionType: 'absolute' | 'fixed'; // Pinned to page or floating on screen
}

interface QQDecoManagerProps {
  isDecoMode: boolean;
  setIsDecoMode: (val: boolean) => void;
}

// Custom High-Fidelity SVG/CSS Renderers for each of the 13 stickers in the user's reference image
const DEC_STICKER_TEMPLATES = [
  {
    id: 'chrome-heart',
    name: '3D液态金属心 (Silver Chrome Heart)',
    icon: '🤍',
    width: 110,
    height: 110,
    render: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.2)] select-none pointer-events-none">
        <defs>
          <linearGradient id="chromeHeart" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="15%" stopColor="#f1f5f9" />
            <stop offset="35%" stopColor="#cbd5e1" />
            <stop offset="45%" stopColor="#475569" />
            <stop offset="50%" stopColor="#0f172a" />
            <stop offset="55%" stopColor="#94a3b8" />
            <stop offset="75%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <radialGradient id="chromeGlow" cx="40%" cy="30%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M12,32 C12,14 36,9 50,28 C64,9 88,14 88,32 C88,58 50,86 50,86 C50,86 12,58 12,32 Z" fill="url(#chromeHeart)" stroke="#94a3b8" strokeWidth="0.75" />
        <path d="M16,30 C16,18 35,14 46,28 C40,24 22,22 18,34 Z" fill="url(#chromeGlow)" opacity="0.7" />
        <circle cx="72" cy="27" r="8" fill="url(#chromeGlow)" opacity="0.5" />
      </svg>
    )
  },
  {
    id: 'chrome-flower',
    name: '3D异形金属花 (Chrome Flower)',
    icon: '🌸',
    width: 120,
    height: 120,
    render: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.18)] select-none pointer-events-none">
        <defs>
          <linearGradient id="chromeFlower" x1="10%" y1="0%" x2="90%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#e2e8f0" />
            <stop offset="40%" stopColor="#334155" />
            <stop offset="50%" stopColor="#f8fafc" />
            <stop offset="60%" stopColor="#0f172a" />
            <stop offset="80%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        {/* Beautiful organically curved 3D fluid flower petals matching the metal flower in image */}
        <path d="M50,50 C32,15 8,25 22,50 C8,75 32,85 50,50 C68,85 92,75 78,50 C92,25 68,15 50,50 Z" fill="url(#chromeFlower)" stroke="#e2e8f0" strokeWidth="0.5" />
        <circle cx="50" cy="50" r="13" fill="url(#chromeHeart)" />
        <circle cx="47" cy="47" r="4" fill="#ffffff" opacity="0.8" />
      </svg>
    )
  },
  {
    id: 'david-bust',
    name: '大理石大卫雕像 (David Bust)',
    icon: '🗿',
    width: 130,
    height: 160,
    render: () => (
      <svg viewBox="0 0 100 130" className="w-full h-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.15)] select-none pointer-events-none">
        <defs>
          <linearGradient id="marbleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#f8fafc" />
            <stop offset="80%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>
        {/* Hair block - stylized gothic zine style */}
        <path d="M26,35 C22,25 35,5 55,5 C75,5 82,20 78,35 C82,40 76,50 72,52 C65,48 58,52 52,48 C46,52 38,48 32,52 C28,48 24,40 26,35 Z" fill="#1e293b" />
        <path d="M29,37 C26,28 36,10 54,10 C70,10 76,24 73,37 C76,41 71,48 68,50 C62,46 56,48 51,45 C46,48 40,46 35,50 C31,48 27,43 29,37 Z" fill="#f1f5f9" />
        {/* Face */}
        <path d="M33,48 L71,48 L68,78 C68,78 63,88 52,88 C41,88 36,78 36,78 Z" fill="url(#marbleGrad)" />
        <path d="M42,48 L50,48 L50,68 L42,70 Z" fill="#64748b" opacity="0.5" />
        <ellipse cx="44" cy="56" rx="4" ry="2" fill="#0f172a" />
        <ellipse cx="60" cy="56" rx="4" ry="2" fill="#0f172a" />
        <path d="M46,76 Q52,79 58,76 Q52,74 46,76 Z" fill="#334155" />
        {/* Bust Pedestal base */}
        <path d="M20,95 C20,85 30,80 50,80 C70,80 80,85 80,95 L72,122 L28,122 Z" fill="url(#marbleGrad)" />
        <rect x="24" y="120" width="52" height="10" rx="3" fill="#0f172a" />
      </svg>
    )
  },
  {
    id: 'punk-star',
    name: '先锋星芒 (y2k Punk Star)',
    icon: '⭐',
    width: 120,
    height: 120,
    render: () => (
      <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.2)] select-none pointer-events-none">
        <defs>
          <linearGradient id="cyberStar" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="35%" stopColor="#f1f5f9" />
            <stop offset="47%" stopColor="#475569" />
            <stop offset="50%" stopColor="#020617" />
            <stop offset="53%" stopColor="#cbd5e1" />
            <stop offset="75%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        {/* Concentric layered star rings matching starburst in reference image */}
        <path d="M60,5 C62,45 78,45 115,60 C78,62 78,78 60,115 C58,78 42,78 5,60 C42,58 42,45 60,5 Z" fill="url(#cyberStar)" stroke="#475569" strokeWidth="0.5" />
        <path d="M60,25 C61,48 72,48 95,60 C72,61 72,72 60,95 C59,72 48,72 25,60 C48,59 48,48 60,25 Z" fill="#ffffff" opacity="0.25" />
        {/* Middle rings */}
        <circle cx="60" cy="60" r="10" fill="none" stroke="#ffffff" strokeWidth="0.5" opacity="0.4" />
        <circle cx="60" cy="60" r="5" fill="#ffffff" />
      </svg>
    )
  },
  {
    id: 'volume-hud',
    name: '耳机音量显示框 (Headphones HUD)',
    icon: '🔊',
    width: 140,
    height: 140,
    render: () => (
      <div className="w-full h-full bg-[#f1f5f9]/90 border border-gray-300 rounded-2xl p-4 flex flex-col items-center justify-between shadow-[0_15px_30px_rgba(0,0,0,0.12)] font-mono text-charcoal select-none pointer-events-none">
        <span className="text-[10px] font-bold text-gray-500 tracking-wider">Headphones</span>
        <div className="flex flex-col items-center justify-center my-2">
          <svg className="w-12 h-12 text-charcoal/85" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.25}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z" />
          </svg>
        </div>
        <div className="w-full flex gap-[2px] h-2.5 bg-gray-200 border border-gray-300 p-[1px] rounded-xs">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className={`flex-1 ${i < 11 ? 'bg-charcoal' : 'bg-transparent'}`} />
          ))}
        </div>
      </div>
    )
  },
  {
    id: 'lace-bow',
    name: '黑色古典蕾丝蝴蝶结 (Lace Bow)',
    icon: '🎀',
    width: 140,
    height: 105,
    render: () => (
      <svg viewBox="0 0 140 100" className="w-full h-full drop-shadow-lg select-none pointer-events-none">
        <defs>
          <pattern id="gothLacePattern" width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1" fill="none" stroke="#ffffff" strokeWidth="0.4" opacity="0.35" />
            <line x1="0" y1="0" x2="8" y2="8" stroke="#ffffff" strokeWidth="0.2" opacity="0.25" />
            <line x1="8" y1="0" x2="0" y2="8" stroke="#ffffff" strokeWidth="0.2" opacity="0.25" />
          </pattern>
        </defs>
        {/* Ribbons loops with custom white dotted lace mesh textures */}
        <path d="M70,50 C40,10 10,10 15,42 C20,74 52,62 70,50 Z" fill="#1e293b" stroke="#000000" strokeWidth="1" />
        <path d="M70,50 C40,10 10,10 15,42 C20,74 52,62 70,50 Z" fill="url(#gothLacePattern)" />
        
        <path d="M70,50 C100,10 130,10 125,42 C120,74 88,62 70,50 Z" fill="#1e293b" stroke="#000000" strokeWidth="1" />
        <path d="M70,50 C100,10 130,10 125,42 C120,74 88,62 70,50 Z" fill="url(#gothLacePattern)" />
        
        {/* Left tail */}
        <path d="M64,52 C50,68 28,85 22,95 C34,95 54,80 68,58 Z" fill="#1e293b" stroke="#000000" strokeWidth="0.75" />
        <path d="M64,52 C50,68 28,85 22,95 C34,95 54,80 68,58 Z" fill="url(#gothLacePattern)" opacity="0.7" />
        
        {/* Right tail */}
        <path d="M76,52 C90,68 112,85 118,95 C106,95 86,80 72,58 Z" fill="#1e293b" stroke="#000000" strokeWidth="0.75" />
        <path d="M76,52 C90,68 112,85 118,95 C106,95 86,80 72,58 Z" fill="url(#gothLacePattern)" opacity="0.7" />
        
        {/* Center elegant pearl-surrounded knot */}
        <circle cx="70" cy="50" r="9" fill="#020617" stroke="#ffffff" strokeWidth="0.75" />
        <circle cx="70" cy="50" r="4" fill="#cbd5e1" />
      </svg>
    )
  },
  {
    id: 'gothic-crown',
    name: '银色典雅皇冠 (Silver Tiara)',
    icon: '👑',
    width: 130,
    height: 100,
    render: () => (
      <svg viewBox="0 0 120 90" className="w-full h-full drop-shadow-md select-none pointer-events-none">
        <defs>
          <linearGradient id="silverCrownGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#e2e8f0" />
            <stop offset="75%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>
        {/* Tiara base */}
        <path d="M15,75 L105,75 L98,62 L22,62 Z" fill="url(#silverCrownGrad)" stroke="#334155" strokeWidth="0.5" />
        <rect x="25" y="66" width="70" height="4" rx="1" fill="#1e293b" />
        {/* Arched crown points */}
        <path d="M60,15 L68,40 C68,40 85,45 80,55 L40,55 C35,45 52,40 52,40 Z" fill="url(#silverCrownGrad)" stroke="#1e293b" strokeWidth="0.75" />
        <path d="M30,30 L38,50 L22,58 Z" fill="url(#silverCrownGrad)" stroke="#1e293b" strokeWidth="0.5" />
        <path d="M90,30 L82,50 L98,58 Z" fill="url(#silverCrownGrad)" stroke="#1e293b" strokeWidth="0.5" />
        {/* Pearls and gems decorations */}
        <circle cx="60" cy="15" r="3.5" fill="#ffffff" stroke="#1e293b" strokeWidth="0.5" />
        <circle cx="30" cy="30" r="2.5" fill="#ffffff" stroke="#1e293b" strokeWidth="0.5" />
        <circle cx="90" cy="30" r="2.5" fill="#ffffff" stroke="#1e293b" strokeWidth="0.5" />
        <circle cx="45" cy="68" r="1.5" fill="#ffffff" />
        <circle cx="53" cy="68" r="1.5" fill="#ffffff" />
        <circle cx="60" cy="68" r="1.5" fill="#ffffff" />
        <circle cx="67" cy="68" r="1.5" fill="#ffffff" />
        <circle cx="75" cy="68" r="1.5" fill="#ffffff" />
      </svg>
    )
  },
  {
    id: 'vintage-tv',
    name: '复古黑白小电视 (Vintage TV)',
    icon: '📺',
    width: 140,
    height: 120,
    render: () => (
      <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-md select-none pointer-events-none">
        {/* Main chassis */}
        <rect x="10" y="20" width="100" height="70" rx="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
        <path d="M25,90 L95,90 L90,95 L30,95 Z" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
        {/* Outer bezel */}
        <rect x="15" y="25" width="72" height="52" rx="8" fill="#475569" />
        {/* Tube screen */}
        <rect x="18" y="28" width="66" height="46" rx="4" fill="#0f172a" />
        {/* Glare/scanline content */}
        <path d="M18,74 L51,28 L84,74 Z" fill="#ffffff" opacity="0.08" />
        <circle cx="51" cy="45" r="14" fill="#ffffff" opacity="0.12" />
        {/* Visualized zine silhouettes (punk band concept) */}
        <path d="M38,62 Q45,46 48,65" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M52,65 Q55,42 59,62" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M63,65 L66,50 L68,65" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
        {/* Dial controls */}
        <circle cx="98" cy="35" r="4.5" fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />
        <circle cx="98" cy="47" r="4.5" fill="#475569" stroke="#94a3b8" strokeWidth="0.5" />
        {/* Audio slots */}
        <line x1="94" y1="64" x2="102" y2="64" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="94" y1="69" x2="102" y2="69" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="94" y1="74" x2="102" y2="74" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
        {/* Antennas */}
        <line x1="45" y1="20" x2="32" y2="5" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="75" y1="20" x2="88" y2="5" stroke="#94a3b8" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: 'vintage-camera',
    name: '经典旁轴胶片机 (Retro Leica Camera)',
    icon: '📷',
    width: 140,
    height: 100,
    render: () => (
      <svg viewBox="0 0 120 85" className="w-full h-full drop-shadow-md select-none pointer-events-none">
        {/* Grip body */}
        <rect x="10" y="25" width="100" height="50" rx="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />
        {/* Metal top plate */}
        <path d="M10,25 L110,25 L110,38 L10,38 Z" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.5" />
        {/* Shutter wheel, button & rewind dials */}
        <rect x="22" y="20" width="10" height="5" fill="#94a3b8" rx="0.5" />
        <circle cx="88" cy="21" r="4.5" fill="#475569" />
        <circle cx="100" cy="22" r="3" fill="#cbd5e1" stroke="#475569" strokeWidth="0.5" />
        {/* Camera Lens */}
        <circle cx="60" cy="50" r="21" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.25" />
        <circle cx="60" cy="50" r="16" fill="#020617" />
        <circle cx="60" cy="50" r="10" fill="#1e293b" />
        <ellipse cx="55" cy="45" rx="3.5" ry="1.5" fill="#ffffff" opacity="0.65" transform="rotate(-35, 55, 45)" />
        {/* Viewfinder & Red Dot */}
        <circle cx="34" cy="32" r="2.5" fill="#ef4444" />
        <rect x="48" y="29" width="11" height="6" rx="1" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.5" />
      </svg>
    )
  },
  {
    id: 'urban-sign',
    name: 'NOW 复古金属立牌 (NOW Metal Sign)',
    icon: '🚏',
    width: 110,
    height: 160,
    render: () => (
      <div className="w-full h-full flex flex-col items-center select-none pointer-events-none">
        <div className="w-24 bg-[#faf9f6] border-[2.5px] border-charcoal rounded-lg p-2 flex flex-col items-center justify-center font-bold tracking-wider leading-none shadow-[0_8px_16px_rgba(0,0,0,0.12)] text-charcoal">
          <div className="text-[10px] font-mono uppercase tracking-widest text-center opacity-80">ALL WE</div>
          <div className="text-[10px] font-mono uppercase tracking-widest text-center mt-0.5 opacity-80">HAVE IS</div>
          <div className="text-[21px] uppercase tracking-tighter text-center font-black mt-1 border-t border-dashed border-gray-300 pt-1 w-full">NOW</div>
        </div>
        <div className="w-1.5 bg-gradient-to-r from-gray-300 via-gray-400 to-gray-500 h-full flex-1 flex flex-col items-center">
          <div className="w-0.5 h-0.5 rounded-full bg-black/40 my-2" />
          <div className="w-0.5 h-0.5 rounded-full bg-black/40 my-3" />
          <div className="w-0.5 h-0.5 rounded-full bg-black/40 my-3" />
        </div>
      </div>
    )
  },
  {
    id: 'star-cluster',
    name: '感性闪耀星云 (Metallic Star Cluster)',
    icon: '✨',
    width: 90,
    height: 90,
    render: () => (
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md select-none pointer-events-none">
        <defs>
          <linearGradient id="sparkleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="60%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        {/* Main center star */}
        <path d="M50,15 L53,38 L76,41 L53,44 L50,67 L47,44 L24,41 L47,38 Z" fill="url(#sparkleGrad)" />
        {/* Bottom left small star */}
        <path d="M25,60 L27,72 L39,74 L27,76 L25,88 L23,76 L11,74 L23,72 Z" fill="url(#sparkleGrad)" opacity="0.8" />
        {/* Top right micro star */}
        <path d="M78,45 L79,53 L87,54 L79,55 L78,63 L77,55 L69,54 L77,53 Z" fill="url(#sparkleGrad)" opacity="0.6" />
      </svg>
    )
  },
  {
    id: 'archiv-box',
    name: '极简牛皮纸收纳盒 (archiv Box)',
    icon: '📦',
    width: 130,
    height: 120,
    render: () => (
      <svg viewBox="0 0 120 100" className="w-full h-full drop-shadow-[0_10px_20px_rgba(0,0,0,0.12)] select-none pointer-events-none">
        <defs>
          <linearGradient id="paperLid" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#f1f5f9" />
          </linearGradient>
        </defs>
        <path d="M15,85 L105,85 L95,95 L25,95 Z" fill="#64748b" opacity="0.3" />
        {/* Lid block */}
        <polygon points="10,20 110,20 110,38 10,38" fill="url(#paperLid)" stroke="#cbd5e1" strokeWidth="0.75" />
        <line x1="10" y1="38" x2="110" y2="38" stroke="#94a3b8" strokeWidth="0.75" />
        {/* Deep box */}
        <polygon points="15,38 105,38 102,84 18,84" fill="url(#paperLid)" stroke="#cbd5e1" strokeWidth="0.75" />
        {/* Carrying slot hole */}
        <rect x="48" y="47" width="24" height="7.5" rx="3.75" fill="#334155" />
        <text x="50%" y="74%" textAnchor="middle" fill="#1e293b" fontSize="11" fontFamily="sans-serif" fontWeight="900" letterSpacing="-0.3">archiv</text>
      </svg>
    )
  },
  {
    id: 'dice',
    name: '极简黑白双骰子 (Dual Dice)',
    icon: '🎲',
    width: 120,
    height: 100,
    render: () => (
      <svg viewBox="0 0 120 90" className="w-full h-full drop-shadow-md select-none pointer-events-none">
        <defs>
          <linearGradient id="whiteDice" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e2e8f0" />
          </linearGradient>
        </defs>
        {/* Left Dice */}
        <g transform="translate(15, 12)">
          <rect x="10" y="20" width="36" height="36" rx="6" fill="url(#whiteDice)" stroke="#cbd5e1" strokeWidth="0.5" />
          <circle cx="18" cy="28" r="3.5" fill="#0f172a" />
          <circle cx="38" cy="48" r="3.5" fill="#0f172a" />
        </g>
        {/* Right Dice (rotated) */}
        <g transform="translate(62, 22) rotate(18)">
          <rect x="10" y="10" width="36" height="36" rx="6" fill="url(#whiteDice)" stroke="#cbd5e1" strokeWidth="0.5" />
          <circle cx="18" cy="18" r="3.5" fill="#0f172a" />
          <circle cx="38" cy="18" r="3.5" fill="#0f172a" />
          <circle cx="18" cy="38" r="3.5" fill="#0f172a" />
          <circle cx="38" cy="38" r="3.5" fill="#0f172a" />
          <circle cx="28" cy="28" r="3.5" fill="#0f172a" />
        </g>
      </svg>
    )
  }
];

export default function QQDecoManager({ isDecoMode, setIsDecoMode }: QQDecoManagerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stickers, setStickers] = useState<PageStickerInstance[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(true);

  // Load from local storage on mount
  useEffect(() => {
    const savedStickers = localStorage.getItem('qq_space_stickers');
    if (savedStickers) {
      try {
        setStickers(JSON.parse(savedStickers));
      } catch (e) {
        console.error('Failed to load saved stickers', e);
      }
    } else {
      // Seed default welcoming stickers
      const defaults: PageStickerInstance[] = [
        {
          id: 'def-heart',
          templateId: 'chrome-heart',
          x: 82,
          y: 110,
          scale: 1.1,
          rotation: 12,
          zIndex: 50,
          positionType: 'absolute'
        },
        {
          id: 'def-sign',
          templateId: 'urban-sign',
          x: 6,
          y: 280,
          scale: 1.0,
          rotation: -5,
          zIndex: 49,
          positionType: 'absolute'
        },
        {
          id: 'def-camera',
          templateId: 'vintage-camera',
          x: 84,
          y: 520,
          scale: 0.9,
          rotation: -10,
          zIndex: 48,
          positionType: 'absolute'
        }
      ];
      setStickers(defaults);
      localStorage.setItem('qq_space_stickers', JSON.stringify(defaults));
    }
  }, []);

  // Save current configuration
  const handleSaveLayout = () => {
    localStorage.setItem('qq_space_stickers', JSON.stringify(stickers));
    setIsDecoMode(false);
    setSelectedStickerId(null);
  };

  // Revert / Reset
  const handleResetLayout = () => {
    if (window.confirm('确定清空当前网页上的所有装饰贴纸，恢复初始布局吗？')) {
      setStickers([]);
      localStorage.removeItem('qq_space_stickers');
      setSelectedStickerId(null);
    }
  };

  // Add a new sticker instance
  const handleAddSticker = (templateId: string) => {
    // Generate position at current screen view center
    const scrollY = window.scrollY;
    const windowHeight = window.innerHeight;
    const spawnY = scrollY + (windowHeight / 2) - 100;
    
    const newInst: PageStickerInstance = {
      id: `page-sticker-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      templateId,
      x: 35 + Math.floor(Math.random() * 20), // Center horizontal zone
      y: Math.max(80, spawnY + (Math.floor(Math.random() * 60) - 30)),
      scale: 1.0,
      rotation: Math.floor(Math.random() * 24) - 12,
      zIndex: 100 + stickers.length,
      positionType: 'absolute'
    };

    const updated = [...stickers, newInst];
    setStickers(updated);
    setSelectedStickerId(newInst.id);
  };

  // Update specific sticker attribute
  const updateSticker = (id: string, updates: Partial<PageStickerInstance>) => {
    setStickers(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  // Rotation modifier
  const handleRotate = (id: string) => {
    const s = stickers.find(it => it.id === id);
    if (s) {
      updateSticker(id, { rotation: (s.rotation + 15) % 360 });
    }
  };

  // Scale modifiers
  const handleScale = (id: string, dir: 'up' | 'down') => {
    const s = stickers.find(it => it.id === id);
    if (s) {
      const step = 0.1;
      const nextScale = dir === 'up' ? Math.min(2.0, s.scale + step) : Math.max(0.4, s.scale - step);
      updateSticker(id, { scale: parseFloat(nextScale.toFixed(2)) });
    }
  };

  // Layer level top
  const handleBringToFront = (id: string) => {
    const maxZ = stickers.length > 0 ? Math.max(...stickers.map(s => s.zIndex)) : 100;
    updateSticker(id, { zIndex: maxZ + 1 });
    setSelectedStickerId(id);
  };

  // Position type toggle (fixed viewport pendant vs absolute scrollable page sticker)
  const togglePositionType = (id: string) => {
    const s = stickers.find(it => it.id === id);
    if (s) {
      const nextType = s.positionType === 'absolute' ? 'fixed' : 'absolute';
      
      // If converting to fixed, reset top position to viewport-centered
      let nextY = s.y;
      if (nextType === 'fixed') {
        const scrollOffset = window.scrollY;
        nextY = Math.max(50, s.y - scrollOffset);
      } else {
        // Converting to absolute, add current scroll offset so it stays in the same place
        const scrollOffset = window.scrollY;
        nextY = s.y + scrollOffset;
      }

      updateSticker(id, { 
        positionType: nextType,
        y: nextY
      });
    }
  };

  // Delete individual sticker
  const handleDeleteSticker = (id: string) => {
    setStickers(prev => prev.filter(s => s.id !== id));
    if (selectedStickerId === id) setSelectedStickerId(null);
  };

  return (
    <>
      {/* 1. STICKERS OVERLAY RENDER */}
      <div 
        ref={containerRef}
        className={`absolute inset-0 w-full h-full pointer-events-none ${isDecoMode ? 'z-40' : 'z-30'}`}
        style={{ minHeight: '100%' }}
      >
        {/* Render grid overlay when in active edit deco mode */}
        <AnimatePresence>
          {isDecoMode && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#db2777]/[0.015] bg-grid-slate-100 pointer-events-none z-0"
              style={{
                backgroundImage: 'radial-gradient(#db2777 0.75px, transparent 0.75px)',
                backgroundSize: '24px 24px',
              }}
            />
          )}
        </AnimatePresence>

        {stickers.map((st) => {
          const template = DEC_STICKER_TEMPLATES.find(t => t.id === st.templateId);
          if (!template) return null;

          const isSelected = isDecoMode && selectedStickerId === st.id;
          
          return (
            <motion.div
              key={st.id}
              drag={isDecoMode}
              dragMomentum={false}
              dragElastic={0.05}
              onDragStart={() => handleBringToFront(st.id)}
              onClick={(e) => {
                if (!isDecoMode) return;
                e.stopPropagation();
                setSelectedStickerId(st.id);
                handleBringToFront(st.id);
              }}
              onDragEnd={(_, info) => {
                // info.offset calculates cumulative dragging offset
                // Convert pixel drag offset to responsive percentages for horizontal
                const containerWidth = document.body.clientWidth || window.innerWidth;
                const percentageShift = (info.offset.x / containerWidth) * 100;
                
                updateSticker(st.id, {
                  x: Math.min(95, Math.max(-5, st.x + percentageShift)),
                  y: Math.max(10, st.y + info.offset.y)
                });
              }}
              style={{
                position: st.positionType,
                left: `${st.x}%`,
                top: st.positionType === 'fixed' ? `${st.y}px` : st.y,
                x: 0,
                y: 0,
                rotate: st.rotation,
                scale: st.scale,
                zIndex: st.zIndex,
                width: template.width,
                height: template.height,
              }}
              className={`pointer-events-auto touch-none select-none ${
                isDecoMode ? 'cursor-move' : 'cursor-pointer hover:scale-105 transition-transform duration-300'
              } ${
                isSelected ? 'ring-2 ring-pink-400 ring-offset-2 rounded-xl bg-pink-50/10 backdrop-blur-[1px]' : ''
              }`}
              title={isDecoMode ? `拖动它! ${template.name}` : template.name}
            >
              {/* Sticker Content Render */}
              {template.render()}

              {/* Editing controls overlay */}
              {isSelected && (
                <div className="absolute -top-11 left-1/2 -translate-x-1/2 flex items-center bg-charcoal text-white text-[9px] font-mono rounded-lg shadow-xl border border-charcoal p-1 gap-1.5 z-50 pointer-events-auto">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleRotate(st.id); }}
                    className="p-1 hover:bg-white/15 rounded cursor-pointer"
                    title="旋转角度"
                  >
                    <RotateCw className="w-3 h-3 text-pink-300" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleScale(st.id, 'up'); }}
                    className="px-1.5 py-0.5 hover:bg-white/15 rounded cursor-pointer font-bold text-xs"
                    title="放大"
                  >
                    +
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleScale(st.id, 'down'); }}
                    className="px-1.5 py-0.5 hover:bg-white/15 rounded cursor-pointer font-bold text-xs"
                    title="缩小"
                  >
                    -
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); togglePositionType(st.id); }}
                    className="p-1 hover:bg-white/15 rounded cursor-pointer text-[7px] flex items-center gap-0.5"
                    title={st.positionType === 'absolute' ? '锁定屏幕不随页面滚动' : '贴在页面上随页面滚动'}
                  >
                    <Anchor className={`w-3 h-3 ${st.positionType === 'fixed' ? 'text-amber-300' : 'text-gray-400'}`} />
                    <span>{st.positionType === 'fixed' ? '随屏' : '固顶'}</span>
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDeleteSticker(st.id); }}
                    className="p-1 hover:bg-rose-500 rounded text-rose-300 hover:text-white cursor-pointer"
                    title="移除此挂件"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* 2. FLOATING EDIT ENTRY & BOTTOM SHEET CONTROL PANEL */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {/* Entrance Button */}
        {!isDecoMode && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsDecoMode(true)}
            className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:from-pink-600 hover:to-amber-600 text-white rounded-full font-mono text-[11px] tracking-widest uppercase shadow-lg border border-white/20 relative overflow-hidden group cursor-pointer"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity animate-pulse pointer-events-none" />
            <Sparkles className="w-4 h-4 animate-spin-slow text-amber-200" />
            <span className="font-bold font-sans">QQ空间装扮 (Deco Mode)</span>
            <span className="bg-white/20 text-[8px] font-mono px-1.5 py-0.5 rounded-full">LIVE</span>
          </motion.button>
        )}
      </div>

      {/* 3. WARDROBE DRAWER PANEL (Bottom sheet) */}
      <AnimatePresence>
        {isDecoMode && (
          <motion.div
            initial={{ y: 250, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 250, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 25 }}
            className="fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-pink-200/50 shadow-[0_-15px_40px_rgba(0,0,0,0.15)] z-50 pb-6 font-sans select-none"
          >
            {/* Lace ribbon decoration at the top border */}
            <div className="absolute -top-1.5 left-0 right-0 h-1.5 bg-pink-200/30 lace-trim-pink pointer-events-none" />

            <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col md:flex-row items-stretch justify-between gap-6">
              
              {/* Left Column: Title & Controls */}
              <div className="flex flex-col justify-between shrink-0 md:w-80">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-ping" />
                    <h3 className="text-sm font-bold font-sans text-charcoal tracking-wider uppercase flex items-center gap-1">
                      <Sparkles className="w-4 h-4 text-pink-500" />
                      QQ空间·个性装扮挂件仓
                    </h3>
                  </div>
                  <p className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                    点击下方衣柜中的潮流先锋挂件（源自您的3D金属拼纸灵感），即可将它们“购买”摆放到页面中。<b>随意拖拽、旋转、无极缩放、置于顶层或锁定随屏浮动</b>，DIY您独特的个性空间主页吧！
                  </p>
                </div>

                <div className="flex items-center gap-2 mt-4">
                  <button
                    onClick={handleSaveLayout}
                    className="flex-1 py-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-mono text-[10px] tracking-widest uppercase font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" />
                    保存并应用 / Apply
                  </button>
                  <button
                    onClick={handleResetLayout}
                    className="px-3 py-2 border border-gray-200 hover:border-rose-200 text-gray-400 hover:text-rose-500 hover:bg-rose-50/30 rounded-xl transition-all cursor-pointer"
                    title="清空装饰"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setIsDecoMode(false); setSelectedStickerId(null); }}
                    className="px-3 py-2 border border-gray-200 hover:bg-gray-50 text-gray-400 hover:text-charcoal rounded-xl transition-all cursor-pointer"
                    title="取消编辑"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Middle Row: Custom Stickers grid selection */}
              <div className="flex-1 flex flex-col min-w-0">
                <span className="text-[9px] font-mono text-gray-400 uppercase tracking-widest mb-2 font-bold block">
                  潮流挂件衣柜 / Sticker Wardrobe ({DEC_STICKER_TEMPLATES.length} 款可选)
                </span>
                
                <div className="flex-1 overflow-x-auto pb-2 flex items-center gap-3 snap-x scrollbar-thin">
                  {DEC_STICKER_TEMPLATES.map((tmpl) => (
                    <button
                      key={tmpl.id}
                      onClick={() => handleAddSticker(tmpl.id)}
                      className="w-24 h-24 shrink-0 bg-gray-50/60 hover:bg-pink-100/30 border border-gray-200 hover:border-pink-300 rounded-xl flex flex-col items-center justify-between p-2.5 transition-all cursor-pointer snap-start group relative hover:shadow-sm"
                    >
                      {/* Live visual preview */}
                      <div className="w-12 h-12 flex items-center justify-center pointer-events-none group-hover:scale-110 transition-transform duration-300">
                        {tmpl.id === 'volume-hud' ? (
                          <span className="text-2xl">🔊</span>
                        ) : tmpl.id === 'urban-sign' ? (
                          <span className="text-2xl">🚏</span>
                        ) : tmpl.id === 'archiv-box' ? (
                          <span className="text-2xl">📦</span>
                        ) : (
                          tmpl.render()
                        )}
                      </div>
                      <span className="text-[7.5px] font-mono text-gray-400 group-hover:text-pink-500 transition-colors truncate w-full text-center">
                        {tmpl.name.split(' ')[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
