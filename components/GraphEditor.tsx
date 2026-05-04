import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GraphNode, GraphEdge } from '../types';
import { Plus, Trash2, Network, Link, RefreshCw, Play } from 'lucide-react';

interface GraphEditorProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodesChange: (nodes: GraphNode[]) => void;
  onEdgesChange: (edges: GraphEdge[]) => void;
  startNode: number;
  onStartNodeChange: (nodeId: number) => void;
}

type Mode = 'add' | 'connect' | 'delete';

const NODE_R = 20;

const modeConfig: Record<Mode, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  add:     { label: 'Add',     color: '#a3e635', bg: 'rgba(163,230,53,0.12)',  border: 'rgba(163,230,53,0.3)',  icon: <Plus size={12} />  },
  connect: { label: 'Connect', color: '#60a5fa', bg: 'rgba(96,165,250,0.12)',  border: 'rgba(96,165,250,0.3)',  icon: <Link size={12} />  },
  delete:  { label: 'Delete',  color: '#f87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.3)', icon: <Trash2 size={12} /> },
};

const GraphEditor: React.FC<GraphEditorProps> = ({
  nodes, edges, onNodesChange, onEdgesChange, startNode, onStartNodeChange,
}) => {
  const [mode, setMode] = useState<Mode>('add');
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [draggingNode, setDraggingNode] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const [canvasDims, setCanvasDims] = useState({ w: 300, h: 220 });
  const canvasDimsRef = useRef({ w: 300, h: 220 });

  // Track canvas size
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    // Initialise with real size immediately
    const rect = el.getBoundingClientRect();
    if (rect.width > 0) {
      const d = { w: rect.width, h: rect.height };
      setCanvasDims(d);
      canvasDimsRef.current = d;
    }
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      const d = { w: Math.max(width, 100), h: Math.max(height, 80) };
      setCanvasDims(d);
      canvasDimsRef.current = d;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [])

  // Clamp node positions to stay within canvas
  const clamp = useCallback((node: GraphNode, w: number, h: number): GraphNode => ({
    ...node,
    x: Math.max(NODE_R, Math.min((node.x || 0), w - NODE_R)),
    y: Math.max(NODE_R, Math.min((node.y || 0), h - NODE_R)),
  }), []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingNode !== null) return;
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clickedNode = nodes.find(n => {
      const dx = (n.x || 0) - x, dy = (n.y || 0) - y;
      return Math.sqrt(dx * dx + dy * dy) < NODE_R + 4;
    });

    if (mode === 'add' && !clickedNode) {
      const newId = nodes.length > 0 ? Math.max(...nodes.map(n => n.id)) + 1 : 0;
      onNodesChange([...nodes, { id: newId, value: newId, x, y }]);
    } else if (mode === 'connect' && clickedNode) {
      if (selectedNode === null) {
        setSelectedNode(clickedNode.id);
      } else if (selectedNode !== clickedNode.id) {
        const edgeExists = edges.some(
          e => (e.from === selectedNode && e.to === clickedNode.id) ||
               (e.from === clickedNode.id && e.to === selectedNode)
        );
        if (!edgeExists) onEdgesChange([...edges, { from: selectedNode, to: clickedNode.id }]);
        setSelectedNode(null);
      }
    } else if (mode === 'delete' && clickedNode) {
      onEdgesChange(edges.filter(e => e.from !== clickedNode.id && e.to !== clickedNode.id));
      onNodesChange(nodes.filter(n => n.id !== clickedNode.id));
      if (startNode === clickedNode.id) {
        const remaining = nodes.filter(n => n.id !== clickedNode.id);
        if (remaining.length > 0) onStartNodeChange(remaining[0].id);
      }
    }
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: number) => {
    if (mode === 'delete' || mode === 'connect') return;
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    setDraggingNode(nodeId);
    setDragOffset({ x: e.clientX - (node.x || 0), y: e.clientY - (node.y || 0) });
  };

  useEffect(() => {
    if (draggingNode === null) return;
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const rawX = e.clientX - dragOffset.x;
      const rawY = e.clientY - dragOffset.y;
      onNodesChange(nodes.map(n =>
        n.id === draggingNode
          ? clamp({ ...n, x: rawX, y: rawY }, canvasDims.w, canvasDims.h)
          : n
      ));
    };
    const handleMouseUp = () => setDraggingNode(null);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [draggingNode, nodes, onNodesChange, dragOffset, canvasDims, clamp]);

  const handleEdgeClick = (e: React.MouseEvent, edge: GraphEdge) => {
    if (mode !== 'delete') return;
    e.stopPropagation();
    onEdgesChange(edges.filter(ed => ed !== edge));
  };

  const clearGraph = () => { onNodesChange([]); onEdgesChange([]); };

  const generateSampleGraph = () => {
    const w = canvasDimsRef.current.w, h = canvasDimsRef.current.h;
    const cx = w / 2, cy = h / 2;
    const r1 = Math.min(w, h) * 0.28;
    const r2 = Math.min(w, h) * 0.12;
    const sampleNodes: GraphNode[] = [
      { id: 0, value: 0, x: cx, y: cy - r1 },
      { id: 1, value: 1, x: cx - r1 * 0.6, y: cy - r2 },
      { id: 2, value: 2, x: cx + r1 * 0.6, y: cy - r2 },
      { id: 3, value: 3, x: cx - r1 * 0.85, y: cy + r1 * 0.5 },
      { id: 4, value: 4, x: cx - r1 * 0.2, y: cy + r1 * 0.5 },
      { id: 5, value: 5, x: cx + r1 * 0.2, y: cy + r1 * 0.5 },
      { id: 6, value: 6, x: cx + r1 * 0.85, y: cy + r1 * 0.5 },
    ];
    const sampleEdges: GraphEdge[] = [
      { from: 0, to: 1 }, { from: 0, to: 2 },
      { from: 1, to: 3 }, { from: 1, to: 4 },
      { from: 2, to: 5 }, { from: 2, to: 6 },
    ];
    onNodesChange(sampleNodes);
    onEdgesChange(sampleEdges);
    onStartNodeChange(0);
  };

  const activeMode = modeConfig[mode];

  return (
    <div
      className="rounded-xl overflow-hidden flex flex-col flex-shrink-0"
      style={{ background: 'rgba(10,12,18,0.95)', border: '1px solid rgba(255,255,255,0.08)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)', flexShrink: 0 }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.2)' }}>
            <Network size={13} style={{ color: '#60a5fa' }} />
          </div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">Graph Editor</h4>
        </div>
        <div className="flex gap-1.5">
          <button onClick={generateSampleGraph}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
            <RefreshCw size={11} /> Sample
          </button>
          <button onClick={clearGraph}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
            style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
            <Trash2 size={11} /> Clear
          </button>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-1.5 px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)', flexShrink: 0 }}>
        {(Object.keys(modeConfig) as Mode[]).map(m => {
          const cfg = modeConfig[m];
          const isActive = mode === m;
          return (
            <button key={m}
              onClick={() => { setMode(m); setSelectedNode(null); }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-bold transition-all"
              style={{
                background: isActive ? cfg.bg : 'rgba(255,255,255,0.03)',
                border: `1px solid ${isActive ? cfg.border : 'rgba(255,255,255,0.06)'}`,
                color: isActive ? cfg.color : '#64748b',
              }}>
              {cfg.icon} {cfg.label}
            </button>
          );
        })}
      </div>

      {/* Start node & info row */}
      <div className="flex items-center gap-3 px-4 py-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)', flexShrink: 0 }}>
        {nodes.length > 0 ? (
          <>
            <div className="flex items-center gap-2 flex-1">
              <Play size={11} style={{ color: '#60a5fa' }} />
              <span className="text-[11px] text-slate-500">Start:</span>
              <select value={startNode}
                onChange={e => onStartNodeChange(parseInt(e.target.value))}
                className="flex-1 rounded-lg px-2 py-1 text-[11px] font-semibold focus:outline-none transition-all"
                style={{ background: 'rgba(96,165,250,0.08)', border: '1px solid rgba(96,165,250,0.2)', color: '#60a5fa' }}>
                {nodes.map(n => (
                  <option key={n.id} value={n.id} style={{ background: '#0a0c10' }}>Node {n.value}</option>
                ))}
              </select>
            </div>
            <span className="text-[10px] font-mono text-slate-600">{nodes.length}N · {edges.length}E</span>
          </>
        ) : (
          <p className="text-[11px] text-slate-600 flex-1">Click on canvas to add nodes</p>
        )}
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="relative flex-1"
        style={{
          minHeight: '200px',
          maxHeight: '260px',
          cursor: mode === 'add' ? 'crosshair' : mode === 'delete' ? 'not-allowed' : 'pointer',
          background: 'rgba(255,255,255,0.015)',
          userSelect: 'none',
        }}
      >
        {/* Grid dots */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity: 0.3 }}>
          <defs>
            <pattern id="grid-dots" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.15)" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-dots)" />
        </svg>

        {/* Edges SVG */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <defs>
            <filter id="edge-glow-editor">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {edges.map((edge, idx) => {
            const fn = nodes.find(n => n.id === edge.from);
            const tn = nodes.find(n => n.id === edge.to);
            if (!fn || !tn) return null;
            return (
              <line key={idx}
                x1={fn.x || 0} y1={fn.y || 0}
                x2={tn.x || 0} y2={tn.y || 0}
                stroke={mode === 'delete' ? 'rgba(248,113,113,0.4)' : 'rgba(96,165,250,0.4)'}
                strokeWidth="2" strokeLinecap="round"
                className="pointer-events-auto"
                style={{ cursor: mode === 'delete' ? 'not-allowed' : 'default' }}
                onClick={e => handleEdgeClick(e as any, edge)}
              />
            );
          })}

          {/* Connect mode: line from selected to cursor */}
          {mode === 'connect' && selectedNode !== null && (() => {
            const sn = nodes.find(n => n.id === selectedNode);
            if (!sn) return null;
            return (
              <circle cx={sn.x || 0} cy={sn.y || 0} r={NODE_R + 6}
                fill="none" stroke="#60a5fa" strokeWidth="2" strokeDasharray="5,3" opacity="0.6">
                <animateTransform attributeName="transform" type="rotate"
                  from={`0 ${sn.x} ${sn.y}`} to={`360 ${sn.x} ${sn.y}`} dur="3s" repeatCount="indefinite" />
              </circle>
            );
          })()}
        </svg>

        {/* Nodes */}
        {nodes.map(node => {
          const isStart = startNode === node.id;
          const isSelected = selectedNode === node.id;
          return (
            <div key={node.id}
              className="absolute flex items-center justify-center rounded-full font-bold text-sm transition-all duration-200"
              style={{
                width: NODE_R * 2, height: NODE_R * 2,
                left: (node.x || 0) - NODE_R,
                top: (node.y || 0) - NODE_R,
                cursor: mode === 'add' ? 'grab' : mode === 'delete' ? 'not-allowed' : 'pointer',
                background: isStart
                  ? 'linear-gradient(135deg, #60a5fa, #a78bfa)'
                  : isSelected
                  ? 'linear-gradient(135deg, #fb923c, #fbbf24)'
                  : 'rgba(51,65,85,0.95)',
                border: `2px solid ${isStart ? '#93c5fd' : isSelected ? '#fcd34d' : 'rgba(255,255,255,0.15)'}`,
                boxShadow: isStart
                  ? '0 0 16px rgba(96,165,250,0.5)'
                  : isSelected
                  ? '0 0 16px rgba(251,146,60,0.5)'
                  : 'none',
                color: isStart || isSelected ? '#0a0c10' : '#cbd5e1',
                fontFamily: 'Outfit, sans-serif',
                zIndex: 10,
              }}
              onMouseDown={e => handleNodeMouseDown(e, node.id)}
              title={`Node ${node.value}${isStart ? ' (Start)' : ''}`}
            >
              {node.value}
            </div>
          );
        })}

        {/* Empty state */}
        {nodes.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Network size={18} className="text-slate-600" />
            </div>
            <p className="text-[11px] text-slate-600 font-medium">Click to place nodes</p>
            <p className="text-[10px] text-slate-700">or use Sample to load a preset</p>
          </div>
        )}

        {/* Mode hint overlay */}
        {mode === 'connect' && selectedNode !== null && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full text-[10px] font-semibold animate-fade-in"
            style={{ background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.3)', color: '#60a5fa', pointerEvents: 'none' }}>
            Node {selectedNode} selected — click another to connect
          </div>
        )}
      </div>
    </div>
  );
};

export default GraphEditor;
