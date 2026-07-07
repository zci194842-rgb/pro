export interface Project {
  id: string;
  title: string;
  description: string;
  longDescription: string;
  category: string;
  tags: string[];
  image: string; // URL or base64 or custom accent
  demoUrl?: string;
  githubUrl?: string;
  createdAt: number;
  attachedFileIds?: string[];
  awardName?: string;
  awardLevel?: string;
  awardYear?: string;
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // null for root folder
  createdAt: number;
}

export interface FileItem {
  id: string;
  name: string;
  type: string;
  size: number;
  folderId: string | null; // null for root folder
  createdAt: number;
  blob?: Blob; // Actual file blob for IndexedDB
  dataUrl?: string; // Cache dataUrl for display
}

export type CategoryFilter = 'All' | 'Development' | 'Design' | 'Creative' | 'Documents';
