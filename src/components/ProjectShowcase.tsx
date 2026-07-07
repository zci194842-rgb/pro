import React, { useState, useRef } from 'react';
import { Project, FileItem, CategoryFilter } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, ExternalLink, Github, Trash2, Calendar, FileText, 
  Sparkles, Code, Palette, BookOpen, Layers, Edit2, Link, Link2, Heart, Award, Upload
} from 'lucide-react';

interface ProjectShowcaseProps {
  projects: Project[];
  files: FileItem[];
  searchQuery: string;
  onAddProject: (p: Omit<Project, 'id' | 'createdAt'>) => void;
  onEditProject: (p: Project) => void;
  onDeleteProject: (id: string) => void;
}

// Simple custom markdown renderer for longDescription
function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-4 text-charcoal-light leading-relaxed text-xs sm:text-sm font-sans">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('###')) {
          return (
            <h4 key={idx} className="text-base font-display italic font-bold text-charcoal mt-6 mb-2 border-b border-dashed border-gray-200 pb-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-300 inline-block" />
              {trimmed.replace(/^###\s*/, '')}
            </h4>
          );
        }
        if (trimmed.startsWith('##')) {
          return (
            <h3 key={idx} className="text-lg font-display font-semibold text-charcoal mt-6 mb-3 flex items-center gap-2">
              ◇ {trimmed.replace(/^##\s*/, '')}
            </h3>
          );
        }
        if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
          const text = trimmed.replace(/^[\*\-]\s*/, '');
          const boldParts = text.split('**');
          return (
            <li key={idx} className="list-none pl-4 relative text-charcoal-light my-1">
              <span className="absolute left-0 top-2 w-1 h-1 bg-pink-400 rounded-full" />
              {boldParts.map((part, pIdx) => 
                pIdx % 2 === 1 ? <strong key={pIdx} className="text-charcoal font-semibold">{part}</strong> : part
              )}
            </li>
          );
        }
        if (trimmed.startsWith('1.') || trimmed.match(/^\d+\./)) {
          const text = trimmed.replace(/^\d+\.\s*/, '');
          const boldParts = text.split('**');
          return (
            <li key={idx} className="list-decimal ml-5 text-charcoal-light pl-1 my-1">
              {boldParts.map((part, pIdx) => 
                pIdx % 2 === 1 ? <strong key={pIdx} className="text-charcoal font-semibold">{part}</strong> : part
              )}
            </li>
          );
        }
        if (trimmed === '') {
          return <div key={idx} className="h-2" />;
        }
        
        const boldParts = line.split('**');
        return (
          <p key={idx} className="leading-relaxed">
            {boldParts.map((part, pIdx) => {
              const isBold = pIdx % 2 === 1;
              const inlineCodeParts = part.split('`');
              
              const textElement = inlineCodeParts.map((subPart, sIdx) => {
                if (sIdx % 2 === 1) {
                  return <code key={sIdx} className="px-1.5 py-0.5 bg-gray-100 border border-gray-200 rounded font-mono text-xs text-pink-400">{subPart}</code>;
                }
                return subPart;
              });

              return isBold ? <strong key={pIdx} className="text-charcoal font-semibold">{textElement}</strong> : textElement;
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function ProjectShowcase({
  projects,
  files,
  searchQuery,
  onAddProject,
  onEditProject,
  onDeleteProject,
}: ProjectShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('All');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editProjectId, setEditProjectId] = useState('');
  
  // Case Study interactive states
  const [caseStudyTab, setCaseStudyTab] = useState<'story' | 'visual' | 'deliverables'>('story');
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  const copyColorToClipboard = (hex: string) => {
    navigator.clipboard.writeText(hex);
    setCopiedColor(hex);
    setTimeout(() => setCopiedColor(null), 1500);
  };

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [category, setCategory] = useState('Development');
  const [tagsInput, setTagsInput] = useState('');
  const [imageGradient, setImageGradient] = useState('violet');
  const [demoUrl, setDemoUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [selectedAttachedFileIds, setSelectedAttachedFileIds] = useState<string[]>([]);

  // Drag and drop image states & refs
  const [isDragging, setIsDragging] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // Awards state
  const [awardName, setAwardName] = useState('');
  const [awardLevel, setAwardLevel] = useState('');
  const [awardYear, setAwardYear] = useState('');

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImageGradient(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const categories: CategoryFilter[] = ['All', 'Development', 'Design', 'Creative', 'Documents'];

  const getGradientClass = (color: string) => {
    switch (color) {
      case 'violet': return 'from-pink-100 to-pink-200 border-pink-300';
      case 'emerald': return 'from-gray-100 to-pink-50 border-gray-300';
      case 'rose': return 'from-pink-200 to-pink-300 border-pink-400';
      case 'amber': return 'from-gray-200 to-pink-100 border-gray-300';
      case 'indigo': return 'from-pink-100 to-gray-200 border-pink-200';
      default: return 'from-pink-100 to-pink-200 border-pink-300';
    }
  };

  const getCardBorderColor = (color: string) => {
    if (color && (color.startsWith('data:') || color.startsWith('http') || color.startsWith('/'))) {
      return 'hover:border-amber-300 hover:shadow-pink-100/40';
    }
    switch (color) {
      case 'violet': return 'hover:border-pink-300';
      case 'emerald': return 'hover:border-gray-400';
      case 'rose': return 'hover:border-pink-400';
      case 'amber': return 'hover:border-gray-400';
      default: return 'hover:border-pink-300';
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setTitle('');
    setDescription('');
    setLongDescription('');
    setCategory('Development');
    setTagsInput('');
    setImageGradient('violet');
    setDemoUrl('');
    setGithubUrl('');
    setSelectedAttachedFileIds([]);
    setAwardName('');
    setAwardLevel('');
    setAwardYear('');
    setIsCreateOpen(true);
  };

  const openEditModal = (p: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
    setEditProjectId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setLongDescription(p.longDescription);
    setCategory(p.category);
    setTagsInput(p.tags.join(', '));
    setImageGradient(p.image);
    setDemoUrl(p.demoUrl || '');
    setGithubUrl(p.githubUrl || '');
    setSelectedAttachedFileIds(p.attachedFileIds || []);
    setAwardName(p.awardName || '');
    setAwardLevel(p.awardLevel || '');
    setAwardYear(p.awardYear || '');
    setIsCreateOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const projectData = {
      title,
      description,
      longDescription: longDescription || `### ${title}\n\n${description}`,
      category,
      tags,
      image: imageGradient,
      demoUrl: demoUrl.trim() || undefined,
      githubUrl: githubUrl.trim() || undefined,
      attachedFileIds: selectedAttachedFileIds,
      awardName: awardName.trim() || undefined,
      awardLevel: awardLevel.trim() || undefined,
      awardYear: awardYear.trim() || undefined,
    };

    if (isEditing) {
      const currentProject = projects.find(p => p.id === editProjectId);
      onEditProject({
        ...projectData,
        id: editProjectId,
        createdAt: currentProject ? currentProject.createdAt : Date.now(),
      });
    } else {
      onAddProject(projectData);
    }
    setIsCreateOpen(false);
  };

  const toggleFileAttachment = (fileId: string) => {
    setSelectedAttachedFileIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const filteredProjects = projects.filter((p) => {
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchesSearch = 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 pb-20 relative z-10">
      
      {/* Category selector & addition button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div className="flex flex-wrap items-center gap-2 bg-white/80 backdrop-blur-xs p-1.5 rounded-xl border border-gray-200">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-lg text-[10px] font-mono tracking-widest uppercase transition-all cursor-pointer ${
                  isActive
                    ? 'bg-charcoal text-white font-semibold shadow-xs'
                    : 'text-gray-400 hover:text-charcoal'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <button
          onClick={openCreateModal}
          id="btn-add-project"
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-charcoal hover:bg-charcoal-light text-white text-xs font-mono tracking-widest uppercase shadow-md transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>增加全新作品</span>
        </button>
      </div>

      {/* High-Fashion Editorial Intro Banner */}
      <div className="mb-14 text-center lg:text-left relative py-10 px-6 bg-white/40 border-b border-dashed border-gray-200/80 rounded-2xl">
        <div className="absolute top-0 right-0 w-44 h-44 bg-pink-100/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-3 left-10 w-24 h-5 washi-tape-pink -rotate-2 z-10 flex items-center justify-center">
          <span className="text-[8px] font-mono tracking-widest text-charcoal/40 font-semibold">CRAFT & LOGIC</span>
        </div>
        <div className="flex flex-col lg:flex-row items-baseline justify-between gap-6 relative z-10">
          <div>
            <span className="text-[10px] font-mono tracking-widest text-pink-400 uppercase font-bold flex items-center gap-1.5 justify-center lg:justify-start">
              <span className="w-1.5 h-1.5 rounded-full bg-pink-300 animate-ping" />
              크리에이티브 아카이브 // COLLECTION.2026
            </span>
            <h2 className="text-4xl sm:text-6xl lg:text-8xl font-serif italic text-charcoal/90 mt-2 font-medium tracking-tighter leading-none">
              Selected Pieces
            </h2>
          </div>
          <div className="max-w-md text-center lg:text-right lg:ml-auto">
            <p className="text-xs sm:text-sm text-charcoal-light leading-relaxed font-sans italic">
              "The beauty of design lies in the quiet rhythm between negative space, delicate handmade textures, and physical matter."
            </p>
            <p className="text-[9px] font-mono text-gray-400 mt-2.5 uppercase tracking-widest">
              — Korean Modern Editorial Aesthetic · Behance Featured
            </p>
          </div>
        </div>
      </div>

      {/* Collage Card List with Asymmetric Grid Layout */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-20 rounded-2xl border border-dashed border-gray-200 bg-white/40">
          <Layers className="w-10 h-10 text-gray-400 mx-auto mb-4" />
          <h4 className="text-sm font-mono tracking-wider text-gray-500">未找到任何作品档案</h4>
          <p className="text-xs font-mono text-gray-400 mt-1">试着切换分类、重置搜索词，或新建第一个极简作品集。</p>
        </div>
      ) : (
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch"
        >
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((proj, index) => {
              // Asymmetric Grid Strategy: Every 3rd card spans 2 columns on large screens
              const isAsymmetricLarge = index % 3 === 0;
              const colSpanClass = isAsymmetricLarge ? 'lg:col-span-2' : 'lg:col-span-1';
              
              // Alternative rotations for collage aesthetic
              const rotationClass = index % 2 === 0 ? 'tilt-left' : 'tilt-right';
              const tapeColorClass = index % 3 === 0 ? 'washi-tape-pink' : 'washi-tape-gray';
              const tapeAngle = index % 2 === 0 ? '-rotate-3' : 'rotate-2';

              // Check if it is a custom uploaded image
              const isUploadedImage = proj.image && (proj.image.startsWith('data:') || proj.image.startsWith('http') || proj.image.startsWith('/'));
              const isAwarded = !!proj.awardName;

              return (
                <motion.div
                  key={proj.id}
                  layoutId={proj.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.35 }}
                  onClick={() => setSelectedProject(proj)}
                  className={`group relative flex flex-col justify-between rounded-xl bg-white border p-5 overflow-hidden premium-hover cursor-pointer ${colSpanClass} ${rotationClass} ${getCardBorderColor(proj.image)} ${isAwarded ? 'border-amber-300/80 bg-amber-50/5/30 shadow-md' : 'border-gray-200'}`}
                >
                  {/* Adhesive Tape overlay at the top */}
                  <div className={`absolute -top-2.5 left-1/2 -translate-x-1/2 w-20 h-5 ${tapeColorClass} ${tapeAngle} z-20`} />

                  {isAsymmetricLarge ? (
                    /* Large Asymmetric Column Layout (Horizontal Composition) */
                    <div className="flex flex-col sm:flex-row gap-6 h-full">
                      {/* Left: Image display */}
                      <div className={`relative w-full sm:w-1/2 h-48 sm:h-full min-h-[12rem] rounded-lg bg-gradient-to-tr ${getGradientClass(proj.image)} border border-gray-150 flex items-center justify-center overflow-hidden shrink-0`}>
                        {isUploadedImage ? (
                          <img src={proj.image} alt={proj.title} className="absolute inset-0 w-full h-full object-cover z-0 transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                        ) : (
                          <>
                            <div className="absolute inset-0 bg-polka-dots opacity-40 mix-blend-multiply" />
                            <span className="text-7xl font-serif italic font-bold tracking-wider opacity-20 text-charcoal">
                              {proj.title.slice(0, 2)}
                            </span>
                          </>
                        )}
                        
                        {/* Stamp Overlay */}
                        <div className="absolute top-3 right-3 w-10 h-10 border border-pink-400/30 rounded-full flex items-center justify-center rotate-12 bg-white/45 backdrop-blur-xs z-10">
                          <span className="text-[7px] font-mono text-pink-400 tracking-tighter">DESIGN.KR</span>
                        </div>

                        {/* Award Stamp inside Image Frame */}
                        {isAwarded && (
                          <div className="absolute top-3 left-3 z-10 flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-white font-mono text-[8px] tracking-widest uppercase font-bold shadow-xs">
                            <Award className="w-2.5 h-2.5 animate-bounce" />
                            <span>{proj.awardYear} {proj.awardLevel || 'AWARD'}</span>
                          </div>
                        )}

                        <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded bg-charcoal text-white text-[8px] font-mono tracking-widest uppercase z-10">
                          {proj.category}
                        </span>
                      </div>

                      {/* Right: Text description */}
                      <div className="flex flex-col justify-between flex-1 py-1">
                        <div>
                          <div className="flex items-center gap-2">
                            {isAwarded ? (
                              <>
                                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                                <span className="text-[9px] font-mono text-amber-600 tracking-widest uppercase font-bold flex items-center gap-0.5">
                                  <Award className="w-3 h-3 text-amber-500 inline" />
                                  AWARD-WINNING DESIGN
                                </span>
                              </>
                            ) : (
                              <>
                                <span className="w-2 h-2 rounded-full bg-pink-400" />
                                <span className="text-[9px] font-mono text-gray-400 tracking-widest uppercase">CASE STUDY // FEATURED</span>
                              </>
                            )}
                          </div>
                          
                          <h3 className="text-xl lg:text-2xl font-serif italic font-medium text-charcoal leading-tight mt-2 group-hover:text-pink-400 transition-colors">
                            {proj.title}
                          </h3>
                          
                          {/* Award display banner */}
                          {isAwarded && (
                            <div className="mt-1 text-[10px] font-mono text-amber-700/90 font-medium">
                              ★ {proj.awardName}
                            </div>
                          )}
                          
                          <p className="text-xs text-charcoal-light mt-3 leading-relaxed">
                            {proj.description}
                          </p>
                        </div>

                        <div>
                          {/* Tags */}
                          <div className="mt-6 pt-4 border-t border-dashed border-gray-100 flex flex-wrap gap-1.5">
                            {proj.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-0.5 rounded bg-gray-50 border border-gray-200 text-[9px] font-mono text-gray-500"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Classic Scrapbook Vertical Layout */
                    <div className="flex flex-col h-full justify-between">
                      <div>
                        {/* Image/accent container */}
                        <div className={`relative h-44 w-full rounded-lg bg-gradient-to-tr ${getGradientClass(proj.image)} border border-gray-150 flex items-center justify-center overflow-hidden`}>
                          {isUploadedImage ? (
                            <img src={proj.image} alt={proj.title} className="absolute inset-0 w-full h-full object-cover z-0 transition-transform duration-500 group-hover:scale-105" referrerPolicy="no-referrer" />
                          ) : (
                            <>
                              {/* Retro Polka dot grid pattern on card cover */}
                              <div className="absolute inset-0 bg-polka-dots opacity-40 mix-blend-multiply" />
                              <span className="text-5xl font-serif italic font-bold tracking-wider opacity-15 text-charcoal">
                                {proj.title.slice(0, 2)}
                              </span>
                            </>
                          )}
                          
                          {/* Small category sticker */}
                          <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded bg-white/90 border border-gray-200 text-[9px] font-mono tracking-widest text-charcoal uppercase z-10">
                            {proj.category}
                          </span>

                          {/* Award Stamp inside Image Frame */}
                          {isAwarded && (
                            <div className="absolute top-3 left-3 z-10 flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-white font-mono text-[8px] tracking-widest uppercase font-bold shadow-xs">
                              <Award className="w-2.5 h-2.5 animate-bounce" />
                              <span>{proj.awardYear} {proj.awardLevel || 'AWARD'}</span>
                            </div>
                          )}
                          
                          {/* Quick Edit icon */}
                          <button
                            onClick={(e) => openEditModal(proj, e)}
                            className="absolute top-3 right-3 p-1.5 bg-white/90 rounded-lg border border-gray-200 text-gray-400 hover:text-charcoal transition-colors cursor-pointer z-10 animate-fade-in"
                            title="编辑项目"
                          >
                            <Edit2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Description */}
                        <div className="pt-5">
                          {isAwarded && (
                            <div className="flex items-center gap-1.5 mb-1 text-[9px] font-mono text-amber-600 font-bold uppercase tracking-wider">
                              <Award className="w-3 h-3" />
                              <span>{proj.awardYear} {proj.awardLevel || 'AWARDED'} // {proj.awardName.split(' ')[0]}</span>
                            </div>
                          )}
                          <h3 className="text-lg font-serif italic font-medium text-charcoal leading-snug group-hover:text-pink-400 transition-colors">
                            {proj.title}
                          </h3>
                          
                          <p className="text-xs text-charcoal-light line-clamp-3 mt-2 leading-relaxed">
                            {proj.description}
                          </p>
                        </div>
                      </div>

                      {/* Tags at the card footer */}
                      <div className="mt-5 pt-4 border-t border-dashed border-gray-100 flex flex-wrap gap-1.5">
                        {proj.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-0.5 rounded bg-gray-50 border border-gray-200 text-[9px] font-mono text-gray-500"
                          >
                            #{tag}
                          </span>
                        ))}
                        {proj.tags.length > 3 && (
                          <span className="px-1.5 py-0.5 text-[8px] font-mono text-gray-400">
                            +{proj.tags.length - 3}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* MULTI-MEDIA SCRAPBOOK DETAIL LIGHTBOX */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="absolute inset-0 bg-charcoal/45 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 15 }}
              className="w-full max-w-3xl max-h-[85vh] rounded-2xl bg-white border border-gray-200 overflow-hidden shadow-2xl relative z-10 flex flex-col"
            >
              {/* Aesthetic Tape on top center */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 washi-tape-pink rotate-1 z-30" />

              {/* Giant color hero bar with Polka Dot overlay */}
              <div className={`relative shrink-0 p-8 bg-gradient-to-tr ${getGradientClass(selectedProject.image)} border-b flex flex-col justify-end min-h-40 overflow-hidden mt-2`}>
                {selectedProject.image && (selectedProject.image.startsWith('data:') || selectedProject.image.startsWith('http') || selectedProject.image.startsWith('/')) ? (
                  <>
                    <img src={selectedProject.image} alt={selectedProject.title} className="absolute inset-0 w-full h-full object-cover z-0" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/50 to-transparent z-10" />
                  </>
                ) : (
                  <div className="absolute inset-0 bg-polka-dots opacity-40 mix-blend-multiply" />
                )}
                
                {/* Lace trim overlay in header */}
                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/30 lace-trim-white z-10" />

                <button
                  onClick={() => setSelectedProject(null)}
                  className="absolute top-4 right-4 p-2 bg-white/90 hover:bg-white border border-gray-200 rounded-xl text-charcoal transition-colors cursor-pointer z-20"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                
                <div className="relative z-20">
                  <span className={`px-2.5 py-0.5 rounded border text-[9px] font-mono tracking-widest uppercase font-bold shadow-2xs ${
                    selectedProject.image && (selectedProject.image.startsWith('data:') || selectedProject.image.startsWith('http') || selectedProject.image.startsWith('/')) 
                      ? 'bg-charcoal/90 border-charcoal/40 text-white/95' 
                      : 'bg-white/95 border-gray-200 text-charcoal'
                  }`}>
                    {selectedProject.category}
                  </span>
                  <h2 className={`text-3xl sm:text-4xl font-display font-medium mt-3 tracking-tight ${
                    selectedProject.image && (selectedProject.image.startsWith('data:') || selectedProject.image.startsWith('http') || selectedProject.image.startsWith('/')) 
                      ? 'text-white' 
                      : 'text-charcoal'
                  }`}>
                    {selectedProject.title}
                  </h2>
                </div>
              </div>

              {/* CASE STUDY TAB BAR (Quiet luxury editorial sub-menu) */}
              <div className="flex bg-gray-50/60 border-b border-gray-100 p-2 gap-2 text-[10px] font-mono tracking-widest uppercase shrink-0 select-none overflow-x-auto">
                {[
                  { id: 'story', label: '◇ 创意日志 / Case Story' },
                  { id: 'visual', label: '◇ 视觉规范 / Design Spec' },
                  { id: 'deliverables', label: '◇ 关联交付物 / Deliverables' }
                ].map((tab) => {
                  const isActive = caseStudyTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setCaseStudyTab(tab.id as any)}
                      className={`px-4 py-2 rounded-lg transition-all duration-300 cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-white text-charcoal font-semibold shadow-xs border border-gray-200/80'
                          : 'text-gray-400 hover:text-charcoal'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Content Pane */}
              <div className="p-8 overflow-y-auto flex-1 bg-white">
                
                {caseStudyTab === 'story' && (
                  <div className="space-y-6">
                    {/* Details Meta Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-dashed border-gray-200 pb-5">
                      <div className="p-4 rounded-xl bg-gray-50/75 border border-gray-200 flex flex-col justify-center">
                        <span className="text-[10px] font-mono text-gray-400 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                          <Calendar className="w-3.5 h-3.5 text-pink-300" />
                          创建时刻
                        </span>
                        <span className="text-xs font-mono font-bold text-charcoal">
                          {new Date(selectedProject.createdAt).toLocaleDateString('zh-CN', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-gray-50/75 border border-gray-200 flex flex-col justify-center">
                        <span className="text-[10px] font-mono text-gray-400 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                          <Layers className="w-3.5 h-3.5 text-pink-300" />
                          所属领域
                        </span>
                        <span className="text-xs font-mono font-bold text-pink-400">
                          {selectedProject.category}
                        </span>
                      </div>

                      <div className="p-4 rounded-xl bg-gray-50/75 border border-gray-200 flex flex-col justify-center">
                        <span className="text-[10px] font-mono text-gray-400 flex items-center gap-1.5 uppercase tracking-wider mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-pink-300" />
                          阅读耗时
                        </span>
                        <span className="text-xs font-mono font-bold text-charcoal">
                          大约 {Math.max(1, Math.ceil(selectedProject.longDescription.length / 350))} 分钟
                        </span>
                      </div>
                    </div>

                    {/* Award Display Area */}
                    {selectedProject.awardName && (
                      <div className="p-5 rounded-2xl bg-gradient-to-r from-amber-50 to-amber-100/50 border border-amber-250 flex items-center gap-4 relative overflow-hidden shadow-2xs">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-polka-dots opacity-20 mix-blend-multiply pointer-events-none" />
                        <div className="p-3 rounded-xl bg-amber-500 text-white shrink-0 shadow-xs">
                          <Award className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 text-[8px] font-mono text-amber-800 bg-amber-200/60 border border-amber-300 rounded font-bold uppercase tracking-wider">
                              {selectedProject.awardYear || 'HONOR'} · {selectedProject.awardLevel || 'WINNER'}
                            </span>
                            <span className="text-[10px] font-mono text-amber-600 font-bold tracking-widest uppercase">
                              EDITORIAL AWARD RECOGNITION
                            </span>
                          </div>
                          <h4 className="text-sm font-serif italic font-bold text-amber-900 mt-1 leading-snug">
                            {selectedProject.awardName}
                          </h4>
                        </div>
                      </div>
                    )}

                    {/* Long Markdown-styled Description */}
                    <div className="space-y-3">
                      <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">深度展示详情 / READ.me</h4>
                      <div className="p-6 rounded-2xl bg-gray-50/40 border border-gray-200/80 relative">
                        {/* Little sticker embellishment */}
                        <div className="absolute -top-3 right-5 px-3 py-0.5 washi-tape-pink text-[8px] font-mono text-charcoal/50 uppercase tracking-widest rotate-2">
                          JOURNAL RECORD
                        </div>
                        <MarkdownRenderer content={selectedProject.longDescription} />
                      </div>
                    </div>

                    {/* Tech Stacks */}
                    <div>
                      <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3">核心标签 / Tag Cloud</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-3 py-1 rounded-lg bg-gray-50 border border-gray-200 text-xs font-mono text-charcoal-light shadow-xs"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {caseStudyTab === 'visual' && (
                  <div className="space-y-8">
                    {/* Visual Identity Spec Title */}
                    <div className="border-b border-dashed border-gray-200 pb-5">
                      <h3 className="text-3xl font-display font-medium text-charcoal italic tracking-tight">Silent Spec</h3>
                      <p className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mt-1">韩系极简感性视觉规范与审美原质</p>
                    </div>

                    {/* Interactive Color Swatches */}
                    <div>
                      <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3">
                        色彩情绪面板 / Color Swatch (点击可一键复制色值)
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                          { name: '韩系枯粉 / Dusty Rose', hex: '#EBD2D2', desc: '用于高亮标签、装饰胶带与感性焦点' },
                          { name: '温暖灰砂 / Sand Ash', hex: '#E3DFDF', desc: '用于卡片底色、页面边框与次要中性字' },
                          { name: '冷淡墨炭 / Warm Charcoal', hex: '#2D2626', desc: '用于主标题字体、深邃轮廓与绝对极简重音' }
                        ].map((color) => {
                          const isCopied = copiedColor === color.hex;
                          return (
                            <button
                              key={color.hex}
                              type="button"
                              onClick={() => copyColorToClipboard(color.hex)}
                              className="p-4 rounded-2xl border border-gray-200 bg-white hover:border-pink-300 transition-all text-left group cursor-pointer relative overflow-hidden"
                            >
                              <div className="flex items-center justify-between">
                                <div className="w-10 h-10 rounded-xl border" style={{ backgroundColor: color.hex }} />
                                <span className="text-[9px] font-mono text-gray-400 bg-gray-50 border border-gray-100 px-2 py-0.5 rounded uppercase font-bold">
                                  {isCopied ? 'COPIED!' : 'COPY'}
                                </span>
                              </div>
                              <h5 className="text-xs font-semibold text-charcoal mt-3">{color.name}</h5>
                              <p className="text-[10px] font-mono text-gray-400 mt-1">{color.hex}</p>
                              <p className="text-[9px] text-gray-400 mt-2 leading-relaxed italic">{color.desc}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Typography specimens */}
                    <div>
                      <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3">
                        字体谱系 specimens / Typography pairing
                      </h4>
                      <div className="p-6 rounded-2xl bg-gray-50/40 border border-gray-200/80 grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                        {/* Display Font */}
                        <div className="space-y-2 border-r border-dashed border-gray-200/80 pr-6">
                          <div className="flex items-baseline gap-3">
                            <span className="text-5xl font-display italic font-bold text-pink-400">Aa</span>
                            <span className="text-3xl font-display font-bold text-charcoal">가</span>
                          </div>
                          <div>
                            <h5 className="text-xs font-mono font-bold text-charcoal">Instrument Serif</h5>
                            <p className="text-[10px] text-gray-400 mt-1">专为大字标题、品牌印记与诗意引言而选的感性衬线字体。具有高贵、纤细而轻盈的几何美学形态。</p>
                          </div>
                        </div>

                        {/* Body / Mono Font */}
                        <div className="space-y-4 pl-0 sm:pl-2">
                          <div className="space-y-1">
                            <span className="text-xs font-mono font-bold text-charcoal">Inter / 简约无衬线</span>
                            <p className="text-[10px] text-gray-400">主要应用于整站正文与细节说明，提供卓越的高分辨率屏幕辨识度与极简观感。</p>
                          </div>
                          <div className="space-y-1">
                            <span className="text-xs font-mono font-bold text-charcoal">JetBrains Mono / 代码微等宽</span>
                            <p className="text-[10px] text-gray-400">运用于时间戳、状态栏、文件大小及技术标签，带有一丝冰冷理智的科技质感。</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {caseStudyTab === 'deliverables' && (
                  <div className="space-y-6">
                    {/* Attached Files segment */}
                    <div>
                      <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3">
                        绑定的本地收纳档案 / Artifact Files
                      </h4>
                      {selectedProject.attachedFileIds && selectedProject.attachedFileIds.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {selectedProject.attachedFileIds.map((fileId) => {
                            const targetFile = files.find((f) => f.id === fileId);
                            if (!targetFile) return null;
                            return (
                              <div
                                key={fileId}
                                className="flex items-center justify-between p-3.5 rounded-xl bg-white border border-gray-200 hover:border-pink-300 hover:shadow-xs transition-all duration-300"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <FileText className="w-4 h-4 text-pink-400 shrink-0" />
                                  <span className="text-xs text-charcoal font-mono truncate">{targetFile.name}</span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span className="text-[8px] font-mono text-gray-400 bg-gray-50 border px-1.5 py-0.5 rounded">
                                    {(targetFile.size / 1024).toFixed(1)} KB
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-8 rounded-xl border border-dashed border-gray-200/80 text-gray-400 text-xs font-mono">
                          该项目暂未绑定任何收纳文件
                        </div>
                      )}
                    </div>

                    {/* Web Link Simulator Devices Frame */}
                    <div>
                      <h4 className="text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-3">线上艺术体验 / Responsive Simulation</h4>
                      <div className="p-6 rounded-2xl bg-gray-50/40 border border-gray-200/80 flex flex-col items-center justify-center relative">
                        {/* Mini Macbook Simulated Shell */}
                        <div className="w-full max-w-sm border border-gray-300/80 rounded-xl overflow-hidden shadow-md bg-white">
                          <div className="bg-gray-100 border-b border-gray-200 px-3 py-1.5 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-300 inline-block" />
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-300 inline-block" />
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 inline-block" />
                            <div className="flex-1 bg-white mx-3 rounded text-[7px] text-center text-gray-400 font-mono py-0.5 truncate">
                              {selectedProject.demoUrl || 'https://aurafolio.design/specs'}
                            </div>
                          </div>
                          <div className="p-8 text-center bg-white border-b flex flex-col items-center justify-center min-h-24">
                            <h5 className="text-sm font-display italic text-charcoal font-semibold">{selectedProject.title}</h5>
                            <p className="text-[9px] font-mono text-gray-400 mt-1 uppercase tracking-widest">Minimalist Interactive Framework</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* External Links */}
                    {(selectedProject.demoUrl || selectedProject.githubUrl) && (
                      <div className="flex flex-wrap gap-3 pt-3 border-t border-dashed border-gray-200">
                        {selectedProject.demoUrl && (
                          <a
                            href={selectedProject.demoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-100 border border-pink-200 text-pink-400 hover:bg-pink-200 hover:text-charcoal text-xs font-mono tracking-wider transition-all cursor-pointer shadow-2xs"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            访问线上体验 DEMO
                          </a>
                        )}
                        {selectedProject.githubUrl && (
                          <a
                            href={selectedProject.githubUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 border border-gray-200 text-gray-600 hover:bg-gray-200 hover:text-charcoal text-xs font-mono tracking-wider transition-all cursor-pointer shadow-2xs"
                          >
                            <Github className="w-3.5 h-3.5" />
                            查看开源代码仓库
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}

              </div>

              {/* Action bar */}
              <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between shrink-0">
                <button
                  onClick={() => {
                    if (confirm('确认删除这件艺术作品集吗？此操作无法撤销。')) {
                      onDeleteProject(selectedProject.id);
                      setSelectedProject(null);
                    }
                  }}
                  className="flex items-center gap-1.5 text-xs font-mono text-rose-500 hover:text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  删除作品
                </button>

                <button
                  onClick={(e) => {
                    openEditModal(selectedProject, e);
                    setSelectedProject(null);
                  }}
                  className="flex items-center gap-1.5 text-xs font-mono text-charcoal hover:text-pink-400 px-3 py-1.5 rounded-lg hover:bg-gray-200/50 transition-colors cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  再次编辑
                </button>
              </div>
            </motion.div>
          </div>
        )}
       </AnimatePresence>

      {/* CREATE & EDIT OVERLAY MODAL */}
      <AnimatePresence>
        {isCreateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateOpen(false)}
              className="absolute inset-0 bg-charcoal/45 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 15 }}
              className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-white border border-gray-200 overflow-hidden shadow-2xl relative z-10 flex flex-col"
            >
              {/* Adhesive tape for visual consistency */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-5 washi-tape-pink rotate-1 z-30" />

              <div className="p-6 border-b border-gray-100 flex items-center justify-between shrink-0 mt-2">
                <h3 className="text-lg font-display font-medium text-charcoal flex items-center gap-2">
                  <Heart className="w-4 h-4 text-pink-300 fill-pink-300" />
                  {isEditing ? '调整创意作品集' : '发布全新个人作品'}
                </h3>
                <button
                  onClick={() => setIsCreateOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-charcoal hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Form Content - Scrollable */}
              <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 flex-1 text-xs sm:text-sm font-sans">
                
                {/* Title */}
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">作品标题</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    placeholder="如: Aura UI 极简设计系统"
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300"
                  />
                </div>

                {/* Category & Accent Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Category */}
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">所属分类</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300"
                    >
                      <option value="Development">Development (技术开发)</option>
                      <option value="Design">Design (美术/视觉设计)</option>
                      <option value="Creative">Creative (生成式/多维艺术)</option>
                      <option value="Documents">Documents (学术/设计文献)</option>
                    </select>
                  </div>

                  {/* Card theme gradient */}
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">卡片视觉背景色系</label>
                    <div className="grid grid-cols-5 gap-2">
                      {[
                        { id: 'violet', label: '温粉', bg: 'bg-pink-100 border-pink-300' },
                        { id: 'emerald', label: '灰绿', bg: 'bg-gray-100 border-gray-300' },
                        { id: 'rose', label: '烟红', bg: 'bg-pink-200 border-pink-400' },
                        { id: 'amber', label: '沙灰', bg: 'bg-gray-200 border-gray-400' },
                        { id: 'indigo', label: '粉灰', bg: 'bg-pink-100/50 border-gray-300' },
                      ].map((grad) => (
                        <button
                          key={grad.id}
                          type="button"
                          onClick={() => setImageGradient(grad.id)}
                          className={`p-1.5 rounded-lg border flex flex-col items-center justify-center cursor-pointer ${
                            imageGradient === grad.id ? 'border-pink-400 bg-pink-50' : 'border-gray-200 bg-white'
                          }`}
                        >
                          <div className={`w-4 h-4 rounded-md ${grad.bg} border`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Custom Image Upload Block */}
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">作品主图 (支持自定义图片上传)</label>
                  <div className="p-4 rounded-xl bg-gray-50 border border-dashed border-gray-300 relative flex flex-col items-center justify-center min-h-[7.5rem] overflow-hidden group">
                    <div
                      className={`absolute inset-0 z-10 transition-colors cursor-pointer ${isDragging ? 'bg-pink-100/30 border-2 border-pink-400' : ''}`}
                      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file && file.type.startsWith('image/')) {
                          handleImageUpload(file);
                        }
                      }}
                      onClick={() => imageInputRef.current?.click()}
                    />
                    
                    <input
                      ref={imageInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload(file);
                      }}
                    />

                    {imageGradient && (imageGradient.startsWith('data:') || imageGradient.startsWith('http') || imageGradient.startsWith('/')) ? (
                      <div className="absolute inset-0 w-full h-full flex items-center justify-center z-20 bg-white">
                        <img src={imageGradient} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-charcoal/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-[10px] font-mono text-white tracking-widest uppercase bg-charcoal px-2.5 py-1 rounded shadow-md pointer-events-none">
                            点击或拖拽 重新上传
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setImageGradient('violet');
                          }}
                          className="absolute top-2 right-2 p-1 bg-white/95 text-rose-500 rounded-lg border border-gray-200 hover:bg-rose-50 hover:text-rose-600 transition-colors z-30 shadow-xs cursor-pointer"
                          title="重置为默认色系"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center pointer-events-none">
                        <Upload className="w-5 h-5 text-gray-400 mb-1.5" />
                        <p className="text-[10px] font-mono text-gray-500 font-bold tracking-wider uppercase">拖拽图片至此或点击上传</p>
                        <p className="text-[9px] text-gray-400 mt-0.5">支持 PNG, JPG, GIF 等格式，图片将安全存储至本地离线库</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Brief description */}
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">
                    简短摘要描述 (100 字内最佳)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                    maxLength={150}
                    placeholder="简短说明这是一件怎样的作品，便于访客在卡片列表一目了然..."
                    className="w-full px-4 py-2 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-sans text-xs focus:outline-hidden focus:border-pink-300 resize-none h-16 leading-relaxed"
                  />
                </div>

                {/* Detailed Readme */}
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">
                    深度展示详情 (支持简易 Markdown 语法)
                  </label>
                  <textarea
                    value={longDescription}
                    onChange={(e) => setLongDescription(e.target.value)}
                    rows={6}
                    placeholder={`### 项目初心与背景\n描述为何要创作这件作品...\n\n### 突破性的核心特色\n- **设计思路**: 基于粉灰冷调性...\n- **作品收纳**: 归集了三份核心日志规范`}
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300 resize-none leading-relaxed"
                  />
                </div>

                {/* Commma tags */}
                <div>
                  <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">
                    核心技术 / 设计标签 (用英文逗号 `,` 分隔)
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="例如: Figma, React, Framer Motion, TypeScript"
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300"
                  />
                </div>

                {/* External Links */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5" /> 线上体验 Demo 链接
                    </label>
                    <input
                      type="url"
                      value={demoUrl}
                      onChange={(e) => setDemoUrl(e.target.value)}
                      placeholder="https://example.com/demo"
                      className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2 flex items-center gap-1.5">
                      <Github className="w-3.5 h-3.5" /> 开源代码仓库
                    </label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/yourname/project"
                      className="w-full px-4 py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-charcoal font-mono text-xs focus:outline-hidden focus:border-pink-300"
                    />
                  </div>
                </div>

                {/* Award & Honors Recognition Area */}
                <div className="p-4 rounded-xl bg-amber-50/20 border border-amber-200/50 space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-dashed border-amber-200/40 pb-2">
                    <Award className="w-4 h-4 text-amber-500" />
                    <span className="text-[10px] font-mono text-amber-700 font-bold uppercase tracking-widest">设计获奖及荣誉记录 (可选) / Awards & Honors</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[9px] font-mono text-amber-600 uppercase tracking-widest mb-1.5 font-bold">奖项名称 / Award Name</label>
                      <input
                        type="text"
                        value={awardName}
                        onChange={(e) => setAwardName(e.target.value)}
                        placeholder="例如: Awwwards Site of the Day"
                        className="w-full px-3 py-2.5 rounded-lg bg-white border border-amber-200 text-charcoal font-sans text-xs focus:outline-hidden focus:border-amber-450"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono text-amber-600 uppercase tracking-widest mb-1.5 font-bold">荣誉级别 / Award Level</label>
                      <input
                        type="text"
                        value={awardLevel}
                        onChange={(e) => setAwardLevel(e.target.value)}
                        placeholder="例如: SOTD, Gold Award"
                        className="w-full px-3 py-2.5 rounded-lg bg-white border border-amber-200 text-charcoal font-sans text-xs focus:outline-hidden focus:border-amber-450"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono text-amber-600 uppercase tracking-widest mb-1.5 font-bold">获奖年份 / Award Year</label>
                      <input
                        type="text"
                        value={awardYear}
                        onChange={(e) => setAwardYear(e.target.value)}
                        placeholder="例如: 2026"
                        className="w-full px-3 py-2.5 rounded-lg bg-white border border-amber-200 text-charcoal font-sans text-xs focus:outline-hidden focus:border-amber-450"
                      />
                    </div>
                  </div>
                </div>

                {/* Bind File Cabinet items */}
                {files.length > 0 && (
                  <div>
                    <label className="block text-[10px] font-mono text-gray-400 uppercase tracking-widest mb-2">
                      关联收纳档案 (您可以将收纳箱中的设计图纸、规格说明或开发日志在此项目中进行绑定)
                    </label>
                    <div className="max-h-36 overflow-y-auto p-3.5 rounded-xl bg-gray-50 border border-gray-200 space-y-1.5">
                      {files.map((file) => {
                        const isChecked = selectedAttachedFileIds.includes(file.id);
                        return (
                          <label
                            key={file.id}
                            className={`flex items-center justify-between p-2 rounded-lg border text-[11px] font-mono transition-colors cursor-pointer ${
                              isChecked
                                ? 'bg-pink-100/50 border-pink-300 text-charcoal font-semibold'
                                : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleFileAttachment(file.id)}
                                className="rounded border-gray-300 text-charcoal focus:ring-pink-300 h-3.5 w-3.5 bg-white cursor-pointer"
                              />
                              <span className="truncate">{file.name}</span>
                            </div>
                            <span className="text-[9px] text-gray-400 shrink-0">
                              {(file.size / 1024).toFixed(1)} KB
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Buttons */}
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsCreateOpen(false)}
                    className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-500 text-xs font-mono tracking-widest uppercase cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-charcoal hover:bg-charcoal-light text-white text-xs font-mono tracking-widest uppercase shadow-md cursor-pointer"
                  >
                    完成并发布
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
