import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, RotateCw, Trash2, Plus, Layers, Image, FileText, 
  BookOpen, Heart, RefreshCw, Palette, Compass, HelpCircle, ArrowUpRight
} from 'lucide-react';
import { FileItem, Project } from '../types';

interface CollageCanvasProps {
  files: FileItem[];
  projects: Project[];
}

interface CanvasItem {
  id: string;
  type: 'sticker' | 'polaroid' | 'washi' | 'paper' | 'stamp' | 'text' | 'lace' | 'ribbon';
  label: string;
  content: string; // text content, or CSS/SVG descriptors, or dataUrl
  x: number;
  y: number;
  rotation: number;
  scale: number;
  zIndex: number;
  colorClass?: string;
}

export default function CollageCanvas({ files, projects }: CollageCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeBg, setActiveBg] = useState<'polka' | 'paper' | 'grid' | 'dusty'>('paper');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [customText, setCustomText] = useState('');
  const [showHelp, setShowHelp] = useState(true);
  
  // Base materials list
  const STICKERS = [
    { label: '🌸 樱粉小贴纸 (Flower)', type: 'sticker', content: '🌸' },
    { label: '🌿 莫奈绿叶 (Leaf)', type: 'sticker', content: '🌿' },
    { label: '🎀 丝质蝴蝶结 (Bow)', type: 'ribbon', content: '🎀' },
    { label: '🎟️ 复古门票 (Ticket)', type: 'paper', content: '🎟️' },
    { label: '☕ 拿铁心情 (Coffee)', type: 'sticker', content: '☕' },
    { label: '☁️ 极简云朵 (Cloud)', type: 'sticker', content: '☁️' },
  ];

  const WASHI_TAPES = [
    { label: '胶带 - 尘粉蕾丝 (Rose Lace)', colorClass: 'washi-tape-pink', content: 'pink' },
    { label: '胶带 - 暖灰网格 (Warm Grid)', colorClass: 'washi-tape-gray', content: 'gray' },
    { label: '胶带 - 金箔压花 (Gold Emboss)', colorClass: 'washi-tape-gold', content: 'gold' },
  ];

  const LACES_AND_RIBBONS = [
    { label: '蕾丝花边 (Delicate Lace Trimming)', type: 'lace', content: 'lace-scallop' },
    { label: '波纹蕾丝 (Wavy Lace Band)', type: 'lace', content: 'lace-wave' },
    { label: '丝绸缎带 (Rose Pink Silk Ribbon)', type: 'ribbon', content: 'silk-ribbon' },
    { label: '麻绳系带 (Hemp Twist Rope)', type: 'ribbon', content: 'hemp-rope' },
  ];

  const VINTAGE_STAMPS = [
    { label: '邮票 - 汉城·1998 (Seoul Classic)', content: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200' },
    { label: '邮票 - 枯玫瑰植物学 (Botanical)', content: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&q=80&w=200' },
    { label: '邮票 - 墨色石纹 (Mineral)', content: 'https://images.unsplash.com/photo-1605721911519-3dfeb3be25e7?auto=format&fit=crop&q=80&w=200' },
  ];

  // Collage items state
  const [items, setItems] = useState<CanvasItem[]>([]);
  const [nextZ, setNextZ] = useState(10);

  // Seed default beautiful collage layout on first load
  useEffect(() => {
    const defaultItems: CanvasItem[] = [
      {
        id: 'init-header',
        type: 'text',
        label: '艺术标题',
        content: 'Aesthetics of Calmness\n韩系极简感性剪贴簿',
        x: 180,
        y: 60,
        rotation: -2,
        scale: 1,
        zIndex: 1,
      },
      {
        id: 'init-polaroid',
        type: 'polaroid',
        label: '默认拍立得',
        content: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=400',
        x: 480,
        y: 120,
        rotation: 4,
        scale: 1,
        zIndex: 2,
      },
      {
        id: 'init-lace',
        type: 'lace',
        label: '蕾丝底纹',
        content: 'lace-scallop',
        x: 100,
        y: 350,
        rotation: 0,
        scale: 1.1,
        zIndex: 1,
      },
      {
        id: 'init-stamp-1',
        type: 'stamp',
        label: '复古邮票',
        content: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&q=80&w=200',
        x: 150,
        y: 200,
        rotation: -12,
        scale: 0.9,
        zIndex: 3,
      },
      {
        id: 'init-tape-1',
        type: 'washi',
        label: '粉红胶带',
        content: 'pink',
        colorClass: 'washi-tape-pink',
        x: 460,
        y: 100,
        rotation: -15,
        scale: 1,
        zIndex: 4,
      },
      {
        id: 'init-sticker-1',
        type: 'sticker',
        content: '🌿',
        label: '莫奈绿叶',
        x: 350,
        y: 280,
        rotation: 8,
        scale: 1.2,
        zIndex: 3,
      },
      {
        id: 'init-paper-1',
        type: 'paper',
        label: '碎纸便签',
        content: 'AURA CREATIVE LAB\n致力于构建具有感性呼吸的产品体验，将代码的绝对理智，融入蕾丝、波点与纸张的细腻感度中。',
        x: 140,
        y: 280,
        rotation: 2,
        scale: 1,
        zIndex: 2,
      }
    ];
    setItems(defaultItems);
    setNextZ(10);
  }, []);

  const handleAddItem = (
    type: CanvasItem['type'],
    label: string,
    content: string,
    colorClass?: string
  ) => {
    // Generate random centered positions with small offsets
    const rect = containerRef.current?.getBoundingClientRect();
    const centerX = rect ? rect.width / 2 - 100 : 250;
    const centerY = rect ? rect.height / 2 - 100 : 150;
    const randomOffset = () => Math.floor(Math.random() * 60) - 30;

    const newItem: CanvasItem = {
      id: `collage-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      type,
      label,
      content,
      x: Math.max(20, centerX + randomOffset()),
      y: Math.max(20, centerY + randomOffset()),
      rotation: Math.floor(Math.random() * 20) - 10,
      scale: 1.0,
      zIndex: nextZ,
      colorClass,
    };

    setItems((prev) => [...prev, newItem]);
    setSelectedItemId(newItem.id);
    setNextZ((z) => z + 1);
  };

  // Interact with individual canvas item
  const updateItem = (id: string, updates: Partial<CanvasItem>) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleRotate = (id: string) => {
    const item = items.find((it) => it.id === id);
    if (item) {
      updateItem(id, { rotation: (item.rotation + 15) % 360 });
    }
  };

  const handleScale = (id: string, dir: 'up' | 'down') => {
    const item = items.find((it) => it.id === id);
    if (item) {
      const scaleStep = 0.1;
      const newScale = dir === 'up' 
        ? Math.min(2.0, item.scale + scaleStep)
        : Math.max(0.5, item.scale - scaleStep);
      updateItem(id, { scale: parseFloat(newScale.toFixed(2)) });
    }
  };

  const handleBringToFront = (id: string) => {
    updateItem(id, { zIndex: nextZ });
    setNextZ((z) => z + 1);
    setSelectedItemId(id);
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (selectedItemId === id) setSelectedItemId(null);
  };

  const handleClearAll = () => {
    if (confirm('确认清空当前的剪贴板，开始崭新的无拘束创作吗？')) {
      setItems([]);
      setSelectedItemId(null);
    }
  };

  // Add Custom Text Slip
  const handleAddCustomText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    handleAddItem('paper', '碎纸便签', customText);
    setCustomText('');
  };

  // Add selected file from FileCabinet as item
  const handleAddFileToCanvas = (file: FileItem) => {
    if (file.type === 'image') {
      // Find or generate image url
      const url = file.dataUrl || (file.blob ? URL.createObjectURL(file.blob) : '');
      if (url) {
        handleAddItem('polaroid', `照片: ${file.name}`, url);
      }
    } else {
      // It's text/code, let's load text snippet
      if (file.blob) {
        const reader = new FileReader();
        reader.onload = () => {
          const text = typeof reader.result === 'string' ? reader.result : '';
          const trimmed = text.slice(0, 150) + (text.length > 150 ? '...' : '');
          handleAddItem('paper', `档案: ${file.name}`, `◇ ${file.name}\n==================\n${trimmed}`);
        };
        reader.readAsText(file.blob);
      } else {
        handleAddItem('paper', `档案: ${file.name}`, `◇ ${file.name}\n==================\n这是一个本地存储的收纳档案，大小 ${(file.size / 1024).toFixed(1)} KB`);
      }
    }
  };

  // Add project summary to Canvas
  const handleAddProjectToCanvas = (proj: Project) => {
    handleAddItem('paper', `作品: ${proj.title}`, `◇ ${proj.title}\n------------------\n${proj.description}\n\n🏷️ ${proj.tags.slice(0, 3).join(', ')}`);
  };

  // Add Tape Sticker on top of a selected polaroid or paper
  const handleAttachTapeToSelected = () => {
    if (!selectedItemId) return;
    const item = items.find((it) => it.id === selectedItemId);
    if (item) {
      // Spawn tape slightly above the current item
      const tapeItem: CanvasItem = {
        id: `collage-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        type: 'washi',
        label: '粘贴带',
        content: 'pink',
        colorClass: 'washi-tape-pink',
        x: item.x + 40,
        y: item.y - 12,
        rotation: -25,
        scale: 1,
        zIndex: nextZ,
      };
      setItems((prev) => [...prev, tapeItem]);
      setNextZ((z) => z + 1);
    }
  };

  // Get background style
  const getCanvasBgClass = () => {
    switch (activeBg) {
      case 'polka': return 'bg-polka-dots';
      case 'grid': return 'scrapbook-grid bg-pink-50/50';
      case 'dusty': return 'bg-gradient-to-tr from-pink-100 to-gray-200';
      case 'paper':
      default:
        return 'handmade-paper';
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 pb-20 flex flex-col lg:flex-row gap-8 relative z-10 font-sans">
      
      {/* LEFT BOARD - SCRAPBOOK SCREEN */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Board Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 bg-white/70 backdrop-blur-xs p-3 rounded-2xl border border-gray-200">
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <Palette className="w-4 h-4 text-pink-300" />
              画幅底纸 / Papers
            </span>
            <div className="flex items-center bg-gray-100 p-1 rounded-lg border border-gray-200 gap-1 text-[10px] font-mono">
              {(['paper', 'polka', 'grid', 'dusty'] as const).map((bg) => (
                <button
                  key={bg}
                  onClick={() => setActiveBg(bg)}
                  className={`px-2.5 py-1 rounded transition-all capitalize cursor-pointer ${
                    activeBg === bg ? 'bg-charcoal text-white font-medium' : 'text-gray-400 hover:text-charcoal'
                  }`}
                >
                  {bg}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowHelp((prev) => !prev)}
              className="p-1.5 hover:bg-gray-100 border border-transparent hover:border-gray-200 rounded-lg text-gray-400 hover:text-charcoal transition-all cursor-pointer flex items-center gap-1.5 text-xs font-mono"
            >
              <HelpCircle className="w-4 h-4" />
              <span>{showHelp ? '隐藏指示' : '创作提示'}</span>
            </button>
            <button
              onClick={handleClearAll}
              className="p-1.5 hover:bg-rose-50 border border-transparent hover:border-rose-100 rounded-lg text-rose-400 hover:text-rose-600 transition-all cursor-pointer flex items-center gap-1 text-xs font-mono"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>清空底纸</span>
            </button>
          </div>
        </div>

        {/* HELP TIP BANNER */}
        <AnimatePresence>
          {showHelp && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-4"
            >
              <div className="p-4 rounded-xl bg-pink-100/40 border border-pink-200 text-xs text-charcoal-light leading-relaxed flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-pink-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-charcoal">拼贴艺术互动台：</span>
                  在右侧选择蕾丝、丝带、复古邮票和手账贴纸，或者将您在<b>文件收纳箱</b>中保存的文件、<b>作品展示区</b>的项目直接投掷在画板上。
                  您可以通过<b>自由拖拽、旋转、缩放</b>，排列出极具韩系粉灰冷淡、叠纸胶带风格的艺术拼纸展示！
                  <br />
                  <span className="text-[10px] text-gray-400">💡 提示：双击拼贴画中的物体可以将其层级“置于顶层”；选中拍立得照片后，点击“贴入胶带”可以完美将 Washi-Tape 粘在边缘。</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* THE SCRAPBOOK CANVAS VIEWSTAGE */}
        <div 
          ref={containerRef}
          className={`w-full h-[580px] rounded-3xl border border-gray-200 shadow-inner relative overflow-hidden transition-all duration-300 ${getCanvasBgClass()}`}
          onClick={() => setSelectedItemId(null)}
        >
          {/* Aesthetic scalloped lace margins inside */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-pink-200/20 lace-trim-pink pointer-events-none" />
          <div className="absolute bottom-0 left-0 right-0 h-2 bg-pink-200/20 lace-trim-white pointer-events-none" />

          {/* BACKGROUND BRANDING watermark */}
          <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center opacity-3 pointer-events-none">
            <span className="text-[80px] font-display italic font-bold tracking-widest text-charcoal leading-none">collage</span>
            <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-charcoal mt-2">KOREAN EDITORIAL SCRAPBOOK DECK</span>
          </div>

          {items.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <Compass className="w-10 h-10 text-pink-300/40 animate-pulse mb-3" />
              <p className="text-xs font-display italic text-gray-400">Empty Handmade Board</p>
              <p className="text-[10px] font-mono text-gray-300 uppercase tracking-widest mt-1">在右侧点选素材，开始拼贴艺术之旅</p>
            </div>
          )}

          {/* RENDER ITEMS ON CANVAS */}
          {items.map((item) => {
            const isSelected = selectedItemId === item.id;
            
            return (
              <motion.div
                key={item.id}
                drag
                dragMomentum={false}
                dragElastic={0.05}
                dragConstraints={containerRef}
                onDragStart={() => handleBringToFront(item.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedItemId(item.id);
                  handleBringToFront(item.id);
                }}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  handleBringToFront(item.id);
                }}
                style={{
                  left: item.x,
                  top: item.y,
                  x: 0,
                  y: 0,
                  rotate: item.rotation,
                  scale: item.scale,
                  zIndex: item.zIndex,
                }}
                onDragEnd={(_, info) => {
                  // Save drag coordinates relative
                  updateItem(item.id, {
                    x: item.x + info.offset.x,
                    y: item.y + info.offset.y
                  });
                }}
                className={`absolute cursor-move select-none group touch-none ${
                  isSelected ? 'ring-1.5 ring-pink-300 ring-offset-2 rounded-lg' : ''
                }`}
              >
                
                {/* 1. STICKER RENDER */}
                {item.type === 'sticker' && (
                  <div className="text-5xl filter drop-shadow-md transform transition-transform duration-200 hover:scale-110">
                    {item.content}
                  </div>
                )}

                {/* 2. POLAROID PHOTO FRAME */}
                {item.type === 'polaroid' && (
                  <div className="p-2.5 pb-6 bg-white border border-gray-200 shadow-md rounded-xs max-w-44 w-40 flex flex-col text-center">
                    <div className="aspect-square bg-gray-50 rounded-xs border border-gray-100 overflow-hidden relative">
                      <img 
                        src={item.content} 
                        alt="Scrapbook" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover grayscale-20 group-hover:grayscale-0 transition-all duration-500 pointer-events-none" 
                      />
                    </div>
                    <span className="text-[8px] font-mono text-gray-400 mt-2 truncate uppercase tracking-wider">
                      {item.label}
                    </span>
                  </div>
                )}

                {/* 3. WASHI TAPE */}
                {item.type === 'washi' && (
                  <div className={`w-24 h-5.5 ${item.colorClass} opacity-85 rotate-[-8deg] flex items-center justify-center text-[8px] font-mono text-charcoal/40 font-bold tracking-wider`}>
                    washi
                  </div>
                )}

                {/* 4. PAPER SLIP / MEMO NOTE */}
                {item.type === 'paper' && (
                  <div className="p-4 bg-[#fdfcfa] border border-gray-200 shadow-xs max-w-56 w-52 text-charcoal border-l-2 border-l-pink-300">
                    <div className="w-full h-1 border-b border-dashed border-gray-200 mb-2" />
                    <p className="text-[11px] font-sans leading-relaxed text-charcoal-light whitespace-pre-wrap">
                      {item.content}
                    </p>
                  </div>
                )}

                {/* 5. VINTAGE POST POSTAGE STAMP */}
                {item.type === 'stamp' && (
                  <div className="p-1 bg-white border border-dashed border-gray-300 shadow-sm rounded-none w-14 h-16 flex flex-col justify-between items-center relative">
                    <div className="w-full h-11 bg-gray-50 overflow-hidden">
                      <img 
                        src={item.content} 
                        alt="Stamp" 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover pointer-events-none" 
                      />
                    </div>
                    <span className="text-[7px] font-mono text-gray-400 scale-90">SEOUL 1998</span>
                  </div>
                )}

                {/* 6. LACE BORDER SCRAPS */}
                {item.type === 'lace' && (
                  <div className="w-56 flex flex-col pointer-events-none">
                    <div className="lace-trim-pink opacity-80" />
                    <div className="h-4 bg-white/40 border-y border-dashed border-gray-200 flex items-center justify-center text-[7px] font-mono text-pink-300 uppercase tracking-widest">
                      Lace Trimming
                    </div>
                    <div className="lace-trim-white" />
                  </div>
                )}

                {/* 7. SILK RIBBONS & BOWS */}
                {item.type === 'ribbon' && (
                  <div className="relative">
                    {item.content === 'silk-ribbon' ? (
                      <div className="w-36 h-3.5 bg-gradient-to-r from-pink-200/60 to-pink-300/60 backdrop-blur-xs rounded-full border-y border-pink-400/20 relative flex items-center justify-center">
                        <div className="absolute inset-y-0 left-2 right-2 border-y border-dashed border-white/40" />
                        <span className="text-[7px] font-mono text-white tracking-widest scale-90">SILK.RIBBON</span>
                      </div>
                    ) : item.content === 'hemp-rope' ? (
                      <div className="w-32 h-1 border-t border-b border-dashed border-gray-400 rotate-1 flex items-center" />
                    ) : (
                      <span className="text-4xl filter drop-shadow-md">🎀</span>
                    )}
                  </div>
                )}

                {/* 8. ART TYPOGRAPHY SLIP */}
                {item.type === 'text' && (
                  <div className="px-3 py-1 bg-transparent max-w-xs text-charcoal">
                    <h2 className="text-xl sm:text-2xl font-display italic text-charcoal leading-tight font-medium tracking-tight whitespace-pre-wrap">
                      {item.content}
                    </h2>
                  </div>
                )}

                {/* GENTLE INLINE FLOATING ACTION GROUP FOR SELECTED ITEM */}
                {isSelected && (
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center bg-charcoal text-white text-[9px] font-mono rounded-lg shadow-xl border border-charcoal p-1 gap-1 z-50 pointer-events-auto">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRotate(item.id);
                      }}
                      className="p-1 hover:bg-white/15 rounded cursor-pointer"
                      title="旋转物块"
                    >
                      <RotateCw className="w-3 h-3 text-pink-200" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleScale(item.id, 'up');
                      }}
                      className="px-1 py-0.5 hover:bg-white/15 rounded cursor-pointer"
                      title="放大"
                    >
                      +
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleScale(item.id, 'down');
                      }}
                      className="px-1 py-0.5 hover:bg-white/15 rounded cursor-pointer"
                      title="缩小"
                    >
                      -
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBringToFront(item.id);
                      }}
                      className="p-1 hover:bg-white/15 rounded cursor-pointer"
                      title="置于顶层"
                    >
                      <Layers className="w-3 h-3" />
                    </button>
                    {['polaroid', 'paper', 'stamp'].includes(item.type) && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAttachTapeToSelected();
                        }}
                        className="px-1 hover:bg-white/15 rounded text-pink-300 cursor-pointer text-[7px]"
                        title="贴入胶带"
                      >
                        STICK
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteItem(item.id);
                      }}
                      className="p-1 hover:bg-rose-500 rounded text-rose-300 hover:text-white cursor-pointer"
                      title="删除"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}

              </motion.div>
            );
          })}

        </div>

      </div>

      {/* RIGHT BOARD - MATERIAL SELECTION WIDGET */}
      <div className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
        
        {/* TAB 1: ADD BASIC ELEMENTS & ART STICKERS */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            艺术手账贴片 / Deco Stickers
          </h4>
          
          <div className="grid grid-cols-3 gap-2">
            {STICKERS.map((sticker, idx) => (
              <button
                key={idx}
                onClick={() => handleAddItem('sticker', sticker.label, sticker.content)}
                className="py-2.5 px-1 bg-gray-50 hover:bg-pink-100/40 border border-gray-200 hover:border-pink-300 rounded-xl text-center text-xl transition-all cursor-pointer flex flex-col items-center justify-center gap-1"
              >
                <span>{sticker.content}</span>
                <span className="text-[7px] font-mono text-gray-400">{sticker.label.split(' ')[1]}</span>
              </button>
            ))}
          </div>

          <div className="h-px bg-dashed border-b border-gray-100 my-4" />

          <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3">
            胶带与丝带 / Ribbon & Washi
          </h4>
          <div className="space-y-2">
            {/* Washi Tapes */}
            <div className="grid grid-cols-3 gap-1.5">
              {WASHI_TAPES.map((tape, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAddItem('washi', tape.label, tape.content, tape.colorClass)}
                  className={`py-1.5 rounded text-[8px] font-mono border border-transparent hover:border-charcoal/10 transition-all text-charcoal/60 font-semibold cursor-pointer ${tape.colorClass}`}
                >
                  {tape.label.split(' - ')[1]}
                </button>
              ))}
            </div>

            {/* Laces & Ribbons */}
            <div className="grid grid-cols-2 gap-1.5 pt-1.5">
              {LACES_AND_RIBBONS.map((lace, idx) => (
                <button
                  key={idx}
                  onClick={() => handleAddItem(lace.type as any, lace.label, lace.content)}
                  className="py-2 px-2 bg-gray-50 hover:bg-pink-100/30 border border-gray-200 hover:border-pink-200 rounded-lg text-[8px] font-sans text-gray-500 text-left cursor-pointer truncate"
                  title={lace.label}
                >
                  🎀 {lace.label.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="h-px bg-dashed border-b border-gray-100 my-4" />

          <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3">
            复古集邮 / Vintage Stamp
          </h4>
          <div className="grid grid-cols-3 gap-2">
            {VINTAGE_STAMPS.map((stamp, idx) => (
              <button
                key={idx}
                onClick={() => handleAddItem('stamp', stamp.label, stamp.content)}
                className="p-1 bg-white border border-gray-200 hover:border-pink-300 rounded-lg cursor-pointer hover:shadow-xs transition-all relative overflow-hidden h-14"
              >
                <img 
                  src={stamp.content} 
                  alt="Post stamp" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover grayscale-30" 
                />
                <div className="absolute inset-0 bg-charcoal/5 hover:bg-transparent" />
              </button>
            ))}
          </div>
        </div>

        {/* TAB 2: ADD WRITTEN JOURNAL NOTES */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-pink-400" />
            随笔剪纸便签 / Write Journal
          </h4>
          
          <form onSubmit={handleAddCustomText} className="space-y-2">
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="写下感性心绪、设计名言，或者关于作品的艺术札记..."
              maxLength={200}
              className="w-full p-3 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-sans text-xs focus:outline-hidden focus:border-pink-300 resize-none h-20 leading-relaxed"
            />
            <button
              type="submit"
              disabled={!customText.trim()}
              className="w-full py-2.5 bg-charcoal hover:bg-charcoal-light disabled:bg-gray-200 text-white font-mono text-[10px] tracking-widest uppercase rounded-xl transition-colors cursor-pointer"
            >
              塞入底纸便签
            </button>
          </form>

          <button
            onClick={() => handleAddItem('text', '艺术大标题', 'Silent Luxury')}
            className="w-full mt-2.5 py-2 border border-dashed border-gray-300 hover:border-pink-300 rounded-xl text-[10px] font-mono tracking-widest uppercase text-gray-400 hover:text-pink-400 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>添加手写大字标题</span>
          </button>
        </div>

        {/* TAB 3: INTEGRATED DATA - LOAD FROM CABINET */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex-1 flex flex-col min-h-60 max-h-96">
          <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-pink-400" />
            投掷收纳箱档案 / File Cabinet
          </h4>
          <p className="text-[9px] font-sans text-gray-400 mb-3">可将您保存在收纳箱里的图纸、照片或代码直接渲染在拼贴画上！</p>
          
          <div className="flex-1 overflow-y-auto pr-1 space-y-1.5">
            {files.length === 0 ? (
              <div className="text-center py-8 text-gray-300 font-mono text-[10px]">
                收纳箱中暂无任何档案
              </div>
            ) : (
              files.map((file) => (
                <button
                  key={file.id}
                  onClick={() => handleAddFileToCanvas(file)}
                  className="w-full p-2.5 rounded-xl bg-gray-50 hover:bg-pink-100/30 border border-gray-200 hover:border-pink-300 transition-all text-left flex items-center justify-between gap-2 cursor-pointer group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {file.type === 'image' ? (
                      <Image className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                    ) : (
                      <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    )}
                    <span className="text-[10px] font-mono text-charcoal truncate">{file.name}</span>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-pink-400 transition-colors shrink-0" />
                </button>
              ))
            )}
          </div>

          <div className="h-px bg-gray-100 my-3" />

          <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-1.5">
            投掷作品摘要 / Projects
          </h4>
          <div className="overflow-y-auto max-h-36 space-y-1.5">
            {projects.map((proj) => (
              <button
                key={proj.id}
                onClick={() => handleAddProjectToCanvas(proj)}
                className="w-full p-2.5 rounded-xl bg-gray-50 hover:bg-pink-100/30 border border-gray-200 hover:border-pink-300 transition-all text-left flex items-center justify-between gap-2 cursor-pointer group"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-2 h-2 rounded-full bg-pink-300 shrink-0" />
                  <span className="text-[10px] font-mono text-charcoal truncate">{proj.title}</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-gray-300 group-hover:text-pink-400 transition-colors shrink-0" />
              </button>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
