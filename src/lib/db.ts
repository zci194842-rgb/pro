import { Project, Folder, FileItem } from '../types';

const DB_NAME = 'AuraFolioDB';
const DB_VERSION = 1;

export function initDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = request.result;
      if (!db.objectStoreNames.contains('projects')) {
        db.createObjectStore('projects', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('folders')) {
        db.createObjectStore('folders', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files', { keyPath: 'id' });
      }
    };
  });
}

// Helper to make transactions simpler
function runTx<T>(
  storeName: 'projects' | 'folders' | 'files',
  mode: IDBTransactionMode,
  callback: (store: IDBObjectStore) => IDBRequest
): Promise<T> {
  return initDB().then((db) => {
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const store = tx.objectStore(storeName);
      const req = callback(store);

      tx.oncomplete = () => resolve(req.result as T);
      tx.onerror = () => reject(tx.error);
    });
  });
}

export const dbService = {
  // PROJECTS CRUD
  getProjects(): Promise<Project[]> {
    return initDB().then((db) => {
      return new Promise((resolve, reject) => {
        const tx = db.transaction('projects', 'readonly');
        const store = tx.objectStore('projects');
        const req = store.getAll();
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
      });
    });
  },

  saveProject(project: Project): Promise<void> {
    return runTx('projects', 'readwrite', (store) => store.put(project));
  },

  deleteProject(id: string): Promise<void> {
    return runTx('projects', 'readwrite', (store) => store.delete(id));
  },

  // FOLDERS CRUD
  getFolders(): Promise<Folder[]> {
    return initDB().then((db) => {
      return new Promise((resolve, reject) => {
        const tx = db.transaction('folders', 'readonly');
        const store = tx.objectStore('folders');
        const req = store.getAll();
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
      });
    });
  },

  saveFolder(folder: Folder): Promise<void> {
    return runTx('folders', 'readwrite', (store) => store.put(folder));
  },

  deleteFolder(id: string): Promise<void> {
    return runTx('folders', 'readwrite', (store) => store.delete(id));
  },

  // FILES CRUD
  getFiles(): Promise<FileItem[]> {
    return initDB().then((db) => {
      return new Promise((resolve, reject) => {
        const tx = db.transaction('files', 'readonly');
        const store = tx.objectStore('files');
        const req = store.getAll();
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error);
      });
    });
  },

  saveFile(file: FileItem): Promise<void> {
    return runTx('files', 'readwrite', (store) => store.put(file));
  },

  deleteFile(id: string): Promise<void> {
    return runTx('files', 'readwrite', (store) => store.delete(id));
  },
};

// Seed initial data if database is empty
export async function seedInitialData() {
  const projects = await dbService.getProjects();
  const folders = await dbService.getFolders();
  const files = await dbService.getFiles();

  // Always seed the requested Flower project if it doesn't exist
  const hasFlower = projects.some(p => p.id === 'proj-flower' || p.demoUrl === 'https://flower.dxcat.cn/');
  if (!hasFlower) {
    const flowerProj: Project = {
      id: 'proj-flower',
      title: '花影 (Hanami) - 互动数字花园与花卉美学系统',
      description: '一个探讨植物花卉美学、生命周期与自然哲学的交互式数字花园。将生动的花瓣散落特效、细腻的微交互动效与诗意的手账拼贴排版融为一体。',
      longDescription: `### 花语意境 (Hanami) // Interactive Digital Garden

该项目是一个沉浸式互动数字花园平台，融合了东方插花艺术 (Ikebana) 的留白美学与现代数字交互技术。

#### 🌸 核心美学设计 (Floral Aesthetics)
*   **数字生机 (Generative Flora)**：利用矢量曲线与轻量级算法模拟花朵生长的自然律动。花瓣、枝叶与线条皆能随着微风传感器或触控进行自然摆动，重塑数字媒介的生命张力。
*   **东方留白与意境 (Zen & Hanami Space)**：排版布局追求日式与韩式现代极简，配以柔和、清透的浅灰粉及自然大地色，让每一次视线停留都如同踏入一座晨雾中的温室花房。
*   **花语手账与拼贴 (Botanical Collage)**：在细节处辅以手工撕纸质感的 Washi 胶带、精致的蕾丝饰边，以及微观草本植物的复古印章。

#### 🛠️ 技术实现 (Implementation Stack)
*   React 18 / 响应式 Tailwind 容器布局
*   Framer Motion 精细物理阻尼弹簧动画
*   Canvas 互动式花瓣飘落与微风模拟算法
*   演示链接：[https://flower.dxcat.cn/](https://flower.dxcat.cn/)`,
      category: 'Creative',
      tags: ['Interactive Art', 'Botanical Design', 'Digital Garden', 'Collage Aesthetic'],
      image: 'rose',
      demoUrl: 'https://flower.dxcat.cn/',
      createdAt: Date.now(),
      awardName: 'Awwwards 最佳数字艺术设计提名',
      awardLevel: 'Honorable Mention',
      awardYear: '2026',
    };
    await dbService.saveProject(flowerProj);
  }

  if (projects.length === 0) {
    const defaultProjects: Project[] = [
      {
        id: 'proj-1',
        title: 'MIN_MAISON Luxury Branding & UI/UX',
        description: '为首尔本土高端买手店设计的品牌视觉体系与前沿线上电商体验。结合了极致的留白美学、细腻的蕾丝边纹，以及温柔优雅的灰粉色阶调。',
        longDescription: `### MIN_MAISON 品牌美学系统
        
Awwwards 年度提名项目 · Dribbble 精选趋势。

MIN_MAISON 是一家坐落于首尔汉南洞的高端设计师时装买手店。本次 UI/UX 设计将实体空间的“安静奢华 (Quiet Luxury)”质感完美复刻至数字化载体。

#### 核心设计推演 (Design Strategy)
*   **温润留白 (Whispering Negative Space)**：布局遵循杂志级非对称网格比例，让时装摄影作品成为视线唯一的焦点，营造出高级艺术展览般的呼吸感。
*   **手工宣纸纹理 (Layered Paper Textures)**：数字化界面底层渲染了微观纸浆纤维质感，通过软颗粒噪声滤镜，消解高像素屏幕带来的生硬。
*   **宫廷蕾丝封边 (Heritage Lace Detail)**：在轮廓区或卡片底沿，以现代 CSS 径向渐变算法复刻了精致的扇形蕾丝饰边，柔化了现代极简主义的冷冽边界。

#### 体验细节技术栈 (Core Technologies)
*   React 18 / Tailwind CSS v4 样式层级
*   Framer Motion 高拟真阻尼弹簧动效
*   Canvas 交互式光影粒子跟随`,
        category: 'Design',
        tags: ['UX Case Study', 'Quiet Luxury', 'Seoul Fashion', 'Asymmetric Grid'],
        image: 'rose',
        demoUrl: 'https://example.com/minmaison',
        githubUrl: 'https://github.com/example/minmaison',
        createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
        attachedFileIds: ['file-1'],
        awardName: 'K-Design Award 国际设计金奖',
        awardLevel: 'Gold Winner',
        awardYear: '2026',
      },
      {
        id: 'proj-2',
        title: 'AURA Editorial Poetry & Graphic Identity',
        description: '探讨韩式新极简主义与手工拼贴艺术的互动档案网站。通过叠加手工宣纸质感、复古邮票和丝带细节，展现视觉叙事在数字媒介中的诗意延伸。',
        longDescription: `### AURA 叙事美学印记
        
Behance 首页推荐优秀案例 · 现代韩系设计趋势。

本案例为先锋多媒体视觉实验室 AURA 制作 of 交互式学术归档系统。设计核心在于消融“数字高科技”与“手工质感”的对立。

#### 艺术装置亮点 (Artistic Highlights)
1.  **复古拼贴艺术 (Scrapbook Aesthetic)**：在 UI 组件边缘增加不规则旋转的纸胶带 (Washi Tape) 贴图、手绘细针蕾丝、以及极具触感的做旧铜版印记。
2.  **不规则网格 (Asymmetric Collage Grid)**：卡片采用轻微角度倾斜与错落有致的多维堆叠，鼠标滑过时触发高阶 scale-rotate 物理平滑复位动画。
3.  **温柔雾面玻璃 (Frosted Glass Accents)**：模态窗口与侧边悬浮控制台采用 12px 深度高斯模糊高光比例，宛如晨雾中的韩式温室。

#### 媒体技术支撑 (Media Stack)
*   D3.js 动态网络矢量关联
*   GSAP 丝滑视差滚动渲染
*   IndexedDB 极速无感本地数据存取`,
        category: 'Creative',
        tags: ['Collage Art', 'Modern Typography', 'Paper Texture', 'Scrapbook'],
        image: 'violet',
        demoUrl: 'https://example.com/aurapoetry',
        githubUrl: 'https://github.com/example/aurapoetry',
        createdAt: Date.now() - 8 * 24 * 60 * 60 * 1000,
        attachedFileIds: ['file-2'],
        awardName: 'Red Dot: Brand & Communication Design',
        awardLevel: 'Best of the Best',
        awardYear: '2025',
      },
      {
        id: 'proj-3',
        title: 'The Poetics of Space: Typographic Exhibition',
        description: '致敬传统排版美学的互动字体视觉艺术展。利用高级的排版律动、超大显示字号和流动的数字墨迹，构建了一场空间和文本的感性对话。',
        longDescription: `### 空间诗学：韩文排版律动展
        
国际排版协会优秀互动设计大奖。

探讨东方排版艺术中“虚与实”、“黑与白”的辩证关系。我们让每一个音节、每一处蕾丝丝带线条，都随着用户的滚动、拖拽以及呼吸在屏幕上生长。

#### 概念探索：
字体不仅是信息的载体，更是情绪的雕塑。我们使用优雅衬线体搭配轻盈的灰粉色调背景，将原本繁复的时装社论排版，转化为灵动、极富韵致的现代数字诗歌。`,
        category: 'Creative',
        tags: ['Typography', 'Editorial Magazine', 'Interactive Exhibit', 'Korean Wave'],
        image: 'amber',
        demoUrl: 'https://example.com/poetryofspace',
        createdAt: Date.now() - 15 * 24 * 60 * 60 * 1000,
        attachedFileIds: ['file-3'],
        awardName: 'Behance Editorial & Interaction Featured',
        awardLevel: 'Excellence Honor',
        awardYear: '2025',
      },
    ];

    for (const p of defaultProjects) {
      await dbService.saveProject(p);
    }
  }

  if (folders.length === 0) {
    const defaultFolders: Folder[] = [
      { id: 'fold-1', name: '🎨 视觉规范 & 蕾丝编排 Spec', parentId: null, createdAt: Date.now() },
      { id: 'fold-2', name: '📁 秀场交付 & 物料附件 Material', parentId: null, createdAt: Date.now() },
      { id: 'fold-3', name: '📄 国际设计证书 & 归档 Rec', parentId: null, createdAt: Date.now() },
    ];

    for (const f of defaultFolders) {
      await dbService.saveFolder(f);
    }
  }

  const updatedFiles = await dbService.getFiles();
  if (updatedFiles.length === 0) {
    // We can create a few initial files with readable text content
    const file1Text = `MIN_MAISON Design Spec - v1.0.0
======================================================
Primary Editorial Colors:
- Warm Charcoal Accent: Gray 900 (#111827)
- Dusty Silk Pink: Pink 200 (#fbcfe8)
- Ash Sand: Warm Gray 200 (#e5e7eb)

Font Selection & Hierarchy:
- Display Headings: Playfair Display / Instrument Serif (Italic)
- Body: Inter, ui-sans-serif
- Metadata: JetBrains Mono (Tech elegant vibe)

Lace & Ribbon Framework:
- Top Seal: CSS radial gradient scallop
- Hanging Ribbon Accent: tilt angle (-2.5deg) with washi pink backdrop

Aesthetic balance above everything.`;

    const file2Text = `Aura Editorial Creative Dev Log
======================================================
- Implemented smooth transition on portfolio cards with scale-rotation corrections.
- Added layered paper texture overlays to standard HTML container divs.
- Enabled custom dragging coordinates simulation.
- Polished the scrapbook layout margins and negative spaces.

Next focus: Asymmetrical columns dynamically adapting to modern ultrawide aspect ratios.`;

    const file3Text = `// Editorial Layout Fluidity Simulation
function computeAsymmetricFlow(items) {
  return items.map((item, idx) => {
    // Alternate sizing to create a high-fashion Behance grid
    const cols = idx % 3 === 0 ? "lg:col-span-2" : "lg:col-span-1";
    const tilt = idx % 2 === 0 ? "tilt-left-deep" : "tilt-right-deep";
    return { ...item, colSpan: cols, tiltClass: tilt };
  });
}`;

    const seedFiles: FileItem[] = [
      {
        id: 'file-1',
        name: 'MIN_MAISON_排版规范Spec.txt',
        type: 'text/plain',
        size: file1Text.length,
        folderId: 'fold-1',
        createdAt: Date.now(),
        blob: new Blob([file1Text], { type: 'text/plain' }),
      },
      {
        id: 'file-2',
        name: 'AURA_视觉创意手账.txt',
        type: 'text/plain',
        size: file2Text.length,
        folderId: 'fold-2',
        createdAt: Date.now(),
        blob: new Blob([file2Text], { type: 'text/plain' }),
      },
      {
        id: 'file-3',
        name: '非对称栅格流体仿真.js',
        type: 'text/javascript',
        size: file3Text.length,
        folderId: 'fold-2',
        createdAt: Date.now(),
        blob: new Blob([file3Text], { type: 'text/javascript' }),
      },
    ];

    for (const f of seedFiles) {
      await dbService.saveFile(f);
    }
  }
}
