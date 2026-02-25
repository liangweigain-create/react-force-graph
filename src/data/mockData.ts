// ==========================================
// Types
// ==========================================

export type NodeType = 'document' | 'tag';

export interface DocNode {
  id: string;
  name: string;
  type: 'document';
  tags: string[];       // tag IDs this doc belongs to
  author?: string;
  institution?: string;
  abstract?: string;
  val: number;           // node visual size
}

export interface TagNode {
  id: string;
  name: string;
  type: 'tag';
  color: string;         // unique color for this tag
  val: number;
}

export type GraphNode = DocNode | TagNode;

export interface GraphLink {
  source: string;
  target: string;
  tagId?: string;           // which tag connects these two
  tagName?: string;
}

export interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[];
}

// ==========================================
// Tag Definitions (first-class entities)
// ==========================================

export const TAG_COLORS: Record<string, string> = {
  'tag-llm': '#8B5CF6',       // purple
  'tag-kg': '#3B82F6',        // blue
  'tag-quality': '#10B981',   // green
  'tag-bim': '#F59E0B',       // amber
  'tag-5g': '#EF4444',        // red
  'tag-smart': '#06B6D4',     // cyan
  'tag-ontology': '#EC4899',  // pink
  'tag-ner': '#F97316',       // orange
  'tag-vr': '#14B8A6',        // teal
  'tag-assembly': '#6366F1',  // indigo
  'tag-monitoring': '#84CC16',// lime
  'tag-dam': '#A855F7',       // violet
};

export const allTags: TagNode[] = [
  { id: 'tag-llm',        name: '大语言模型',    type: 'tag', color: TAG_COLORS['tag-llm'],        val: 14 },
  { id: 'tag-kg',         name: '知识图谱',      type: 'tag', color: TAG_COLORS['tag-kg'],         val: 14 },
  { id: 'tag-quality',    name: '工程质量',      type: 'tag', color: TAG_COLORS['tag-quality'],    val: 14 },
  { id: 'tag-bim',        name: 'BIM技术',       type: 'tag', color: TAG_COLORS['tag-bim'],        val: 14 },
  { id: 'tag-5g',         name: '5G技术',        type: 'tag', color: TAG_COLORS['tag-5g'],         val: 14 },
  { id: 'tag-smart',      name: '智能建造',      type: 'tag', color: TAG_COLORS['tag-smart'],      val: 14 },
  { id: 'tag-ontology',   name: '本体',          type: 'tag', color: TAG_COLORS['tag-ontology'],   val: 14 },
  { id: 'tag-ner',        name: '实体识别',      type: 'tag', color: TAG_COLORS['tag-ner'],        val: 14 },
  { id: 'tag-vr',         name: '全景技术',      type: 'tag', color: TAG_COLORS['tag-vr'],         val: 14 },
  { id: 'tag-assembly',   name: '装配式建筑',    type: 'tag', color: TAG_COLORS['tag-assembly'],   val: 14 },
  { id: 'tag-monitoring', name: '监理服务',      type: 'tag', color: TAG_COLORS['tag-monitoring'], val: 14 },
  { id: 'tag-dam',        name: '水利工程',      type: 'tag', color: TAG_COLORS['tag-dam'],        val: 14 },
];

// ==========================================
// Document Definitions (with tag associations)
// ==========================================

export const allDocuments: DocNode[] = [
  {
    id: 'doc-1',
    name: '基于大语言模型的施工质量知识图谱构建',
    type: 'document',
    tags: ['tag-llm', 'tag-kg', 'tag-quality', 'tag-ontology', 'tag-ner'],
    author: '余瑞仁，史健勇',
    institution: '上海交通大学 船舶海洋与建筑工程学院',
    abstract: '多模态知识图谱能够有效组织施工质量管理中的多源异构数据，解决传统文档存在的信息模态单一、数据分散、检索低效等问题。',
    val: 22,
  },
  {
    id: 'doc-2',
    name: '360全景场地布置在全过程咨询中的应用',
    type: 'document',
    tags: ['tag-vr', 'tag-bim', 'tag-quality'],
    author: '李明远，陈芳',
    institution: '同济大学 建筑与城市规划学院',
    abstract: '本文探讨了360全景技术在场地布置中的应用，结合BIM技术提升咨询服务质量。',
    val: 16,
  },
  {
    id: 'doc-3',
    name: '装配式建筑施工质量控制方法研究',
    type: 'document',
    tags: ['tag-assembly', 'tag-quality', 'tag-smart'],
    author: '王建国，赵丽',
    institution: '清华大学 土木工程系',
    abstract: '研究装配式建筑施工过程中的质量控制方法，引入智能建造技术进行自动化检测。',
    val: 16,
  },
  {
    id: 'doc-4',
    name: 'BIM技术对监理行业的影响与机遇',
    type: 'document',
    tags: ['tag-bim', 'tag-monitoring', 'tag-smart'],
    author: '刘伟，孙红',
    institution: '浙江大学 建筑工程学院',
    abstract: 'BIM技术在监理行业中的应用现状分析，探讨其为监理工作带来的变革与机遇。',
    val: 16,
  },
  {
    id: 'doc-5',
    name: '智能建造技术在工程质量管理中的应用',
    type: 'document',
    tags: ['tag-smart', 'tag-quality', 'tag-kg', 'tag-llm'],
    author: '张伟，李强',
    institution: '东南大学 土木工程学院',
    abstract: '综述智能建造技术在工程质量管理领域的最新研究进展，包括知识图谱和大语言模型的应用。',
    val: 16,
  },
  {
    id: 'doc-6',
    name: '5G时代下监理智能服务管理应用的探索',
    type: 'document',
    tags: ['tag-5g', 'tag-monitoring', 'tag-smart'],
    author: '陈亮，徐斌',
    institution: '华南理工大学 电子与信息学院',
    abstract: '探索5G技术在监理行业智能服务管理中的应用前景。',
    val: 16,
  },
  {
    id: 'doc-7',
    name: '大型碎石土心墙料冬季施工技术研究',
    type: 'document',
    tags: ['tag-dam', 'tag-quality'],
    author: '黄志远',
    institution: '武汉大学 水利水电学院',
    abstract: '针对大型碎石土心墙料在冬季施工中的技术难题，提出改进方案。',
    val: 16,
  },
  {
    id: 'doc-8',
    name: '基于知识图谱的建筑规范智能检索系统',
    type: 'document',
    tags: ['tag-kg', 'tag-ontology', 'tag-ner'],
    author: '周磊，何明',
    institution: '北京大学 信息科学与技术学院',
    abstract: '利用知识图谱技术构建建筑规范智能检索系统，通过本体建模和实体识别实现规范的语义化管理。',
    val: 16,
  },
  {
    id: 'doc-9',
    name: '大语言模型在工程文档分析中的应用',
    type: 'document',
    tags: ['tag-llm', 'tag-ner', 'tag-smart'],
    author: '吴婷，郑浩',
    institution: '中国科学院 计算技术研究所',
    abstract: '探讨大语言模型在工程文档自动分析中的应用，重点研究实体识别和信息提取技术。',
    val: 16,
  },
  {
    id: 'doc-10',
    name: 'BIM与VR融合技术在施工模拟中的应用',
    type: 'document',
    tags: ['tag-bim', 'tag-vr', 'tag-smart'],
    author: '杨毅，马丽',
    institution: '哈尔滨工业大学 土木工程学院',
    abstract: '研究BIM与VR融合技术在施工过程模拟中的应用效果。',
    val: 16,
  },
];

// ==========================================
// Graph Building Utilities
// ==========================================

/**
 * Build a dynamic graph based on a set of expanded documents.
 * 
 * Logic:
 * 1. For every document in `expandedDocIds`, add it to the graph.
 * 2. Add all tags associated with those expanded documents.
 * 3. Add all documents that share those tags (1-hop neighbors).
 * 
 * This enables progressive exploration: you start with [doc-1]. You see its tags and peers.
 * If you double-click a peer, it gets added to `expandedDocIds`, bringing in its own tags and broader peers.
 */
export function buildDynamicGraph(
  expandedDocIds: Set<string>
): GraphData {
  const nodes = new Map<string, GraphNode>();
  const links: GraphLink[] = [];

  // Helper to add a link (prevents duplicates)
  const addLink = (source: string, target: string, tagId: string, tagName: string) => {
    // Force graph undirected links can be checked either way
    if (!links.some(l => 
      ((typeof l.source === 'string' ? l.source : (l.source as any).id) === source && (typeof l.target === 'string' ? l.target : (l.target as any).id) === target) ||
      ((typeof l.source === 'string' ? l.source : (l.source as any).id) === target && (typeof l.target === 'string' ? l.target : (l.target as any).id) === source)
    )) {
      links.push({ source, target, tagId, tagName });
    }
  };

  // 1. Process all expanded core documents
  for (const docId of expandedDocIds) {
    const doc = allDocuments.find(d => d.id === docId);
    if (!doc) continue;

    // Add core doc
    nodes.set(doc.id, { ...doc, val: 22 });

    // Add its tags
    for (const tagId of doc.tags) {
      const tag = allTags.find(t => t.id === tagId);
      if (!tag) continue;

      if (!nodes.has(tag.id)) {
        nodes.set(tag.id, { ...tag });
      }

      // Link Core Doc <-> Tag
      addLink(doc.id, tag.id, tag.id, tag.name);

      // Add all peer documents sharing this tag
      const peerDocs = allDocuments.filter(d => d.id !== doc.id && d.tags.includes(tag.id));
      for (const peer of peerDocs) {
        if (!nodes.has(peer.id)) {
          // If a peer is also one of the expanded cores, we already processed its size, but here we just ensure it exists
          nodes.set(peer.id, { ...peer, val: expandedDocIds.has(peer.id) ? 22 : 16 });
        }
        
        // Link Tag <-> Peer Doc
        // We always link tag to doc so it forms a star around the tag
        addLink(tag.id, peer.id, tag.id, tag.name);
      }
    }
  }

  return {
    nodes: Array.from(nodes.values()),
    links,
  };
}

// ==========================================
// Document Info (for the info panel)
// ==========================================

export const documentInfo = {
  title: '基于大语言模型的施工质量知识图谱构建',
  author: '余瑞仁，史健勇',
  institution: '上海交通大学 船舶海洋与建筑工程学院，上海 200240',
  abstract: '摘要：多模态知识图谱能够有效组织施工质量管理中的多源异构数据，解决传统文档存在的信息模态单一、数据分散、检索低效等问题。因此，本文基于本体与大语言模型技术提出一种施工质量知识图谱构建方法。',
  keywords: ['大语言模型', '知识图谱', '工程质量', '本体', '实体识别', '文本分类'],
  stats: {
    downloads: 3,
    views: 16,
    shares: 7,
    favorites: 0,
  },
  relatedDocs: [
    '5G时代下监理智能服务管理应用的探索.docx',
    '360全景场地布置在全过程咨询中的应用...',
    'BIM技术对监理而言是负担还是机会...',
    '大型碎石土心墙料冬季施工技术研究与...'
  ]
};
