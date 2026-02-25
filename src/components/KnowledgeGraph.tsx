import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import ForceGraph2D, { ForceGraphMethods } from 'react-force-graph-2d';
import {
  buildDynamicGraph,
  allTags,
  allDocuments,
  TAG_COLORS,
  type GraphData,
  type GraphNode,
  type DocNode,
  type TagNode,
} from '../data/mockData';

// ==========================================
// Constants for Light Theme (Whiteboard)
// ==========================================

const DOC_COLOR_EXPANDED = '#2563EB'; // blue-600
const DOC_COLOR_NORMAL = '#94A3B8';   // slate-400
const DOC_FILL_EXPANDED = '#DBEAFE';  // blue-100
const DOC_FILL_NORMAL = '#F1F5F9';    // slate-100
const LINK_COLOR_DEFAULT = '#CBD5E1'; // slate-300
const BG_COLOR = '#F8FAFC';           // slate-50 (Very light gray whiteboard)

// ==========================================
// Component
// ==========================================

const KnowledgeGraph: React.FC = () => {
  const fgRef = useRef<ForceGraphMethods>();
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Dimensions
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  
  // Core Graph State
  const [expandedDocIds, setExpandedDocIds] = useState<Set<string>>(new Set(['doc-1']));
  const [filterTagId, setFilterTagId] = useState<string | null>(null);
  
  // Interaction State
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  
  // Click timings for double click detection
  const lastClickRef = useRef<{ id: string; time: number } | null>(null);

  // Build graph data dynamically
  const graphData = useMemo<GraphData>(() => {
    return buildDynamicGraph(expandedDocIds);
  }, [expandedDocIds]);

  // Build adjacency map to easily find first-degree connections
  const adjacencyMap = useMemo(() => {
    const map = new Map<string, Set<string>>();
    graphData.nodes.forEach(n => map.set(n.id, new Set()));
    graphData.links.forEach(link => {
      const s = typeof link.source === 'string' ? link.source : (link.source as any).id;
      const t = typeof link.target === 'string' ? link.target : (link.target as any).id;
      if (map.has(s)) map.get(s)!.add(t);
      if (map.has(t)) map.get(t)!.add(s);
    });
    return map;
  }, [graphData]);

  // Window resize handler
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    window.addEventListener('resize', updateDimensions);
    updateDimensions();
    return () => window.removeEventListener('resize', updateDimensions);
  }, []);

  // Force simulation config
  useEffect(() => {
    if (fgRef.current) {
      fgRef.current.d3Force('charge')?.strength(-300); // Repulsion
      fgRef.current.d3Force('link')?.distance(90);    // Link length
      fgRef.current.d3Force('center')?.strength(0.2); // Keep centered
    }
  }, [graphData]);

  // Hover tracking
  const handleNodeHover = useCallback((node: any) => {
    setHoveredNode(node || null);
    if (containerRef.current) {
      containerRef.current.style.cursor = node ? 'pointer' : 'default';
    }
  }, []);

  // Mouse move tracking for native Tooltip position
  const handleMouseMove = (e: React.MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setMousePos({ 
        x: e.clientX - rect.left, 
        y: e.clientY - rect.top 
      });
    }
  };

  // Node Click Logic (Strict Single/Double semantic)
  const handleNodeClick = useCallback((node: any) => {
    if (!node) return;

    const now = Date.now();
    const isDoubleClick = lastClickRef.current && 
                          lastClickRef.current.id === node.id && 
                          (now - lastClickRef.current.time < 300);

    if (isDoubleClick) {
      // ===== DOUBLE CLICK: Data Fetch / Expand Hierarchy =====
      lastClickRef.current = null;
      
      if (node.type === 'document') {
        // Expand document to fetch its tags (simulate DB fetch)
        setExpandedDocIds(prev => {
          const next = new Set(prev);
          next.add(node.id);
          return next;
        });
        // Select it
        setSelectedNodeId(node.id);
        setFilterTagId(null);
      } else {
        // Tag nodes: conceptually "fetch all docs for this tag".
        // In this demo, we can just expand all currently visible docs that have this tag.
        setExpandedDocIds(prev => {
          const next = new Set(prev);
          allDocuments.filter(d => d.tags.includes(node.id)).forEach(d => next.add(d.id));
          return next;
        });
        setFilterTagId(node.id);
        setSelectedNodeId(node.id);
      }
      
    } else {
      // ===== SINGLE CLICK: Focus & Highlight View =====
      lastClickRef.current = { id: node.id, time: now };
      
      // Toggle selection
      setSelectedNodeId(prev => prev === node.id ? null : node.id);
      
      // If clicking tag, align filter
      if (node.type === 'tag') {
        setFilterTagId(prev => prev === node.id ? null : node.id);
      } else {
        setFilterTagId(null); // Clear tag filter if focusing a doc
      }

      // Smooth pan to center, mild zoom to keep context
      if (fgRef.current) {
        // Moderate zoom to avoid getting lost
        fgRef.current.centerAt(node.x, node.y, 800);
        fgRef.current.zoom(1.5, 800); 
      }
    }
  }, []);

  // Dragging nodes - pin them after layout
  const handleNodeDragEnd = useCallback((node: any) => {
    node.fx = node.x;
    node.fy = node.y;
  }, []);

  // Reset to "Fit Screen"
  const handleZoomToFit = useCallback(() => {
    if (fgRef.current) {
      fgRef.current.zoomToFit(800, 50, () => true); // Pad 50px
      setSelectedNodeId(null);
      setFilterTagId(null);
    }
  }, []);

  // Complete Reset (Clear exploration history)
  const handleResetData = useCallback(() => {
    setExpandedDocIds(new Set(['doc-1']));
    setSelectedNodeId('doc-1');
    setFilterTagId(null);
    handleZoomToFit();
  }, [handleZoomToFit]);

  // Determine which nodes should be actively highlighted or dimmed
  // 1. If a Tag is filtered, only its neighbors stay active.
  // 2. Otherwise, if a Node is selected, only its neighbors stay active.
  // 3. Otherwise, if hovering, highlight hover neighbors.
  const activeSet = useMemo(() => {
    if (filterTagId) {
      const neighbors = adjacencyMap.get(filterTagId) || new Set();
      return new Set([filterTagId, ...neighbors]);
    }
    if (selectedNodeId) {
      const neighbors = adjacencyMap.get(selectedNodeId) || new Set();
      return new Set([selectedNodeId, ...neighbors]);
    }
    if (hoveredNode) {
      const neighbors = adjacencyMap.get(hoveredNode.id) || new Set();
      return new Set([hoveredNode.id, ...neighbors]);
    }
    return new Set<string>(); // Empty means "no highlight mode, show all normally"
  }, [filterTagId, selectedNodeId, hoveredNode, adjacencyMap]);

  // Custom Canvas Rendering
  const paintNode = useCallback((node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    if (node.x == null || node.y == null) return;

    // Visibility Logic
    const hasHighlightMode = activeSet.size > 0;
    const isNodeActive = activeSet.has(node.id);
    const isTargetFilter = filterTagId === node.id;
    const isTargetSelected = selectedNodeId === node.id;
    
    // Smooth fade to 15% opacity if there's a highlight mode and this isn't active
    const globalAlpha = hasHighlightMode && !isNodeActive ? 0.15 : 1;
    ctx.globalAlpha = globalAlpha;

    const isExpandedDoc = expandedDocIds.has(node.id);

    if (node.type === 'tag') {
      // ---- TAG NODE ----
      const tagColor = node.color || '#3B82F6';
      const fontSize = Math.max(10 / globalScale, 2.5);
      const paddingX = fontSize * 0.8;
      const paddingY = fontSize * 0.4;
      const textWidth = ctx.measureText(node.name).width;
      const boxW = textWidth + paddingX * 2 + fontSize * 1.2; // space for icon
      const boxH = fontSize + paddingY * 2;
      const radius = boxH / 2;

      ctx.beginPath();
      ctx.roundRect(node.x - boxW / 2, node.y - boxH / 2, boxW, boxH, radius);
      ctx.fillStyle = (isNodeActive || !hasHighlightMode) ? tagColor : '#CBD5E1';
      ctx.fill();

      // Selected stroke
      if (isTargetSelected || isTargetFilter) {
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2 / globalScale;
        ctx.stroke();
      }

      // Text (Right aligned to icon)
      ctx.font = `600 ${fontSize}px "Inter", sans-serif`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(node.name, node.x - boxW/2 + paddingX + fontSize * 0.8, node.y);

      // Icon (#)
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillText('#', node.x - boxW/2 + paddingX, node.y);

    } else {
      // ---- DOCUMENT NODE ----
      const r = isExpandedDoc ? 12 / globalScale : 8 / globalScale;
      const minR = isExpandedDoc ? 6 : 4;
      const finalR = Math.max(r, minR);

      ctx.beginPath();
      ctx.arc(node.x, node.y, finalR, 0, 2 * Math.PI);
      
      if (isTargetSelected) {
        ctx.fillStyle = DOC_COLOR_EXPANDED;
        ctx.fill();
        ctx.strokeStyle = '#1E293B'; // Dark outline when selected
        ctx.lineWidth = 2 / globalScale;
        ctx.stroke();
      } else {
        ctx.fillStyle = isExpandedDoc ? DOC_FILL_EXPANDED : DOC_FILL_NORMAL;
        ctx.fill();
        ctx.strokeStyle = isExpandedDoc ? DOC_COLOR_EXPANDED : DOC_COLOR_NORMAL;
        ctx.lineWidth = (isExpandedDoc ? 2 : 1) / globalScale;
        ctx.stroke();
      }

      // Document Icon (small rectangle)
      const iconH = finalR * 0.8;
      const iconW = iconH * 0.7;
      ctx.fillStyle = isTargetSelected ? '#FFFFFF' : (isExpandedDoc ? DOC_COLOR_EXPANDED : DOC_COLOR_NORMAL);
      ctx.fillRect(node.x - iconW/2, node.y - iconH/2, iconW, iconH);

      // Label Display Logic (Decluttering)
      // Only show text if: Not highlighting (and is expanded node), OR in highlight mode it IS active, OR hovered
      const shouldShowLabel = (hoveredNode?.id === node.id) || 
                              isTargetSelected || 
                              (hasHighlightMode ? isNodeActive : isExpandedDoc);

      if (shouldShowLabel && globalScale > 0.8) {
        const fontSize = Math.max(9 / globalScale, 3);
        ctx.font = `${isExpandedDoc ? '600' : '400'} ${fontSize}px "Inter", sans-serif`;
        const labelStr = node.name.length > 14 ? node.name.slice(0, 14) + '...' : node.name;
        
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#1E293B'; // Dark text for light mode
        ctx.fillText(labelStr, node.x, node.y + finalR + 4/globalScale);
      }
    }
  }, [expandedDocIds, activeSet, hoveredNode, selectedNodeId, filterTagId]);

  // Custom Link Rendering
  const paintLink = useCallback((link: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
    const source = link.source;
    const target = link.target;
    if (!source?.x || !target?.x) return;

    const sourceId = typeof source === 'string' ? source : source.id;
    const targetId = typeof target === 'string' ? target : target.id;
    
    const hasHighlightMode = activeSet.size > 0;
    const isLinkActive = activeSet.has(sourceId) && activeSet.has(targetId);
    
    const globalAlpha = hasHighlightMode && !isLinkActive ? 0.05 : 0.6;
    ctx.globalAlpha = globalAlpha;

    // Let the link color match its Tag Color if it is active, otherwise default slate
    let tagColor = LINK_COLOR_DEFAULT;
    if (isLinkActive) {
      tagColor = link.tagId ? TAG_COLORS[link.tagId] || LINK_COLOR_DEFAULT : LINK_COLOR_DEFAULT;
    }

    ctx.beginPath();
    ctx.moveTo(source.x, source.y);
    ctx.lineTo(target.x, target.y);
    ctx.strokeStyle = tagColor;
    
    if (isLinkActive && !filterTagId && !selectedNodeId && !hoveredNode) {
      // Default state, normal line
      ctx.lineWidth = 1 / globalScale;
    } else if (isLinkActive) {
      // Highlighted line
      ctx.lineWidth = 2 / globalScale;
    } else {
      // Dimmed line
      ctx.lineWidth = 1 / globalScale;
      ctx.setLineDash([4/globalScale, 4/globalScale]);
    }

    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

  }, [activeSet, filterTagId, selectedNodeId, hoveredNode]);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full overflow-hidden relative font-sans" 
      style={{ background: BG_COLOR }}
      onMouseMove={handleMouseMove}
    >
      {/* ---- Top Controls (Light UI) ---- */}
      <div className="absolute top-0 left-0 right-0 z-20 flex flex-col gap-2 p-3 bg-white/80 backdrop-blur-md border-b border-slate-200">
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <h3 className="text-sm font-bold text-slate-800">知识关联图谱</h3>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={handleZoomToFit}
              className="px-3 py-1 text-xs font-medium rounded text-slate-600 bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition-colors"
            >
               适应全图 (Fit)
            </button>
            <button
              onClick={handleResetData}
              className="px-3 py-1 text-xs font-medium rounded text-slate-600 bg-white border border-slate-200 shadow-sm hover:bg-slate-50 transition-colors"
            >
               重新探索
            </button>
          </div>
        </div>

        {/* Dynamic Tag Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="text-xs text-slate-500 flex-shrink-0">高亮维度:</span>
          {allTags.filter(t => graphData.nodes.some(n => n.id === t.id)).map(tag => (
            <button
              key={tag.id}
              onClick={() => {
                setFilterTagId(prev => prev === tag.id ? null : tag.id);
                setSelectedNodeId(prev => prev === tag.id ? null : tag.id);
                if (fgRef.current && filterTagId !== tag.id) {
                    // Try to pan to tag
                    const n = graphData.nodes.find(n => n.id === tag.id);
                    if (n && n.x && n.y) {
                      fgRef.current.centerAt(n.x, n.y, 600);
                      fgRef.current.zoom(1.5, 600);
                    }
                }
              }}
              className={`px-2.5 py-1 text-xs rounded-full transition-all duration-200 flex-shrink-0 border`}
              style={{
                background: filterTagId === tag.id ? `${tag.color}15` : '#FFFFFF',
                color: filterTagId === tag.id ? tag.color : '#475569',
                borderColor: filterTagId === tag.id ? tag.color : '#E2E8F0',
                fontWeight: filterTagId === tag.id ? 600 : 400
              }}
            >
              # {tag.name}
            </button>
          ))}
        </div>
      </div>

      {/* ---- Force Graph Layer ---- */}
      <ForceGraph2D
        ref={fgRef}
        width={dimensions.width}
        height={dimensions.height}
        graphData={graphData}
        backgroundColor={BG_COLOR}
        nodeLabel={() => ''} // Disable native tooltip
        nodeColor={() => 'transparent'}
        linkColor={() => 'transparent'}
        nodeRelSize={6}
        linkWidth={0}
        d3VelocityDecay={0.2}
        cooldownTicks={150}
        onNodeClick={handleNodeClick}
        onNodeDragEnd={handleNodeDragEnd}
        onNodeHover={handleNodeHover}
        nodeCanvasObject={paintNode}
        nodeCanvasObjectMode={() => 'replace'}
        linkCanvasObject={paintLink}
        linkCanvasObjectMode={() => 'replace'}
      />

      {/* ---- Mouse Tracking Tooltip (Scheme A) ---- */}
      {hoveredNode && (
        <div
          className="absolute z-50 pointer-events-none transition-opacity duration-150"
          style={{
            left: mousePos.x + 15, // offset so cursor doesn't block it
            top: mousePos.y + 15,
          }}
        >
          <div className="px-3 py-2.5 bg-white border border-slate-200 rounded-lg shadow-xl max-w-xs text-sm">
            {hoveredNode.type === 'document' ? (
              <div className="flex flex-col gap-1.5">
                <div className="font-bold text-slate-800 leading-tight">
                  {hoveredNode.name}
                </div>
                {(hoveredNode as DocNode).author && (
                  <div className="text-xs text-slate-500">
                    {(hoveredNode as DocNode).author} · {(hoveredNode as DocNode).institution}
                  </div>
                )}
                
                {/* Node Tags */}
                <div className="flex flex-wrap gap-1 mt-1">
                  {(hoveredNode as DocNode).tags.map(tagId => {
                    const tag = allTags.find(t => t.id === tagId);
                    return tag ? (
                      <span key={tagId} className="px-1.5 py-0.5 text-[10px] rounded-md" style={{ backgroundColor: `${tag.color}15`, color: tag.color }}>
                        {tag.name}
                      </span>
                    ) : null;
                  })}
                </div>
                
                <div className="mt-2 text-[10px] text-blue-500 bg-blue-50 p-1.5 rounded align-middle">
                  <strong>左键单击:</strong> 聚焦居中 | <strong>双击:</strong> 展开深入挖掘
                </div>
              </div>
            ) : (
              // Tag Tooltip
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: (hoveredNode as TagNode).color }}></span>
                  <span className="font-bold text-slate-800">维度标签: {hoveredNode.name}</span>
                </div>
                <div className="text-xs text-slate-600 mb-2">
                  作为桥梁连接着 {graphData.nodes.filter(n => n.type==='document' && n.tags?.includes(hoveredNode.id)).length} 篇当前图谱文档
                </div>
                <div className="text-[10px] text-blue-500 bg-blue-50 p-1.5 rounded">
                  <strong>左键单击:</strong> 仅高亮该维度 | <strong>拖拽:</strong> 改变节点位置
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default KnowledgeGraph;
