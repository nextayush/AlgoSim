import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GraphNode, GraphEdge } from '../types';
import { Plus, Trash2, Network, Link, RefreshCw, X, Play, Check } from 'lucide-react';

interface GraphEditorModalProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodesChange: (nodes: GraphNode[]) => void;
  onEdgesChange: (edges: GraphEdge[]) => void;
  startNode: number;
  onStartNodeChange: (id: number) => void;
  onClose: () => void;
}

type Mode = 'add' | 'connect' | 'delete';

const NODE_R = 22;

const modeConfig: Record<Mode, { label: string; hint: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  add:     { label: 'Add Node',   hint: 'Click empty space to place a node',      color: '#a3e635', bg: 'rgba(163,230,53,0.12)',  border: 'rgba(163,230,53,0.35)',  icon: <Plus size={14} />  },
  connect: { label: 'Connect',    hint: 'Click two nodes to draw an edge',         color: '#60a5fa', bg: 'rgba(96,165,250,0.12)',  border: 'rgba(96,165,250,0.35)',  icon: <Link size={14} />  },
  delete:  { label: 'Delete',     hint: 'Click a node or edge to remove it',       color: '#f87171', bg: 'rgba(248,113,113,0.12)', border: 'rgba(248,113,113,0.35)', icon: <Trash2 size={14} /> },
};

const GraphEditorModal: React.FC<GraphEditorModalProps> = ({
  nodes, edges, onNodesChange, onEdgesChange, startNode, onStartNodeChange, onClose,
}) => {
  const [mode, setMode] = useState<Mode>('add');
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [draggingNode, setDraggingNode] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 800, h: 500 });
  const dimsRef = useRef({ w: 800, h: 500 });

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // On first mount: remap existing node positions to fill the modal canvas
  const normalisedRef = useRef(false);
  useEffect(() => {
    if (normalisedRef.current || nodes.length === 0) return;
    const el = canvasRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cw = rect.width || 800;
    const ch = rect.height || 500;
    const PAD = 60;
    const xs = nodes.map(n => n.x || 0);
    const ys = nodes.map(n => n.y || 0);
    const minX = Math.min(...xs), maxX = Math.max(...xs);
    const minY = Math.min(...ys), maxY = Math.max(...ys);
    const rx = maxX - minX || 1, ry = maxY - minY || 1;
    onNodesChange(nodes.map(n => ({
      ...n,
      x: PAD + (((n.x || 0) - minX) / rx) * (cw - PAD * 2),
      y: PAD + (((n.y || 0) - minY) / ry) * (ch - PAD * 2),
    })));
    normalisedRef.current = true;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dims]);

  // Track canvas size with ResizeObserver
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const update = (w: number, h: number) => {
      const d = { w: Math.max(w, 200), h: Math.max(h, 200) };
      setDims(d); dimsRef.current = d;
    };
    const rect = el.getBoundingClientRect();
    if (rect.width > 0) update(rect.width, rect.height);
    const ro = new ResizeObserver(e => update(e[0].contentRect.width, e[0].contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const clamp = useCallback((n: GraphNode, w: number, h: number): GraphNode => ({
    ...n,
    x: Math.max(NODE_R, Math.min(n.x || 0, w - NODE_R)),
    y: Math.max(NODE_R, Math.min(n.y || 0, h - NODE_R)),
  }), []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (draggingNode !== null) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const hit = nodes.find(n => {
      const dx = (n.x || 0) - x, dy = (n.y || 0) - y;
      return Math.sqrt(dx*dx + dy*dy) < NODE_R + 6;
    });

    if (mode === 'add' && !hit) {
      const newId = nodes.length > 0 ? Math.max(...nodes.map(n => n.id)) + 1 : 0;
      onNodesChange([...nodes, { id: newId, value: newId, x, y }]);
    } else if (mode === 'connect' && hit) {
      if (selectedNode === null) {
        setSelectedNode(hit.id);
      } else if (selectedNode !== hit.id) {
        const exists = edges.some(ed =>
          (ed.from === selectedNode && ed.to === hit.id) ||
          (ed.from === hit.id && ed.to === selectedNode)
        );
        if (!exists) onEdgesChange([...edges, { from: selectedNode, to: hit.id }]);
        setSelectedNode(null);
      }
    } else if (mode === 'delete' && hit) {
      onEdgesChange(edges.filter(ed => ed.from !== hit.id && ed.to !== hit.id));
      const remaining = nodes.filter(n => n.id !== hit.id);
      onNodesChange(remaining);
      if (startNode === hit.id && remaining.length > 0) onStartNodeChange(remaining[0].id);
    }
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: number) => {
    if (mode !== 'add') return;
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    setDraggingNode(nodeId);
    setDragOffset({ x: e.clientX - (node.x || 0), y: e.clientY - (node.y || 0) });
  };

  useEffect(() => {
    if (draggingNode === null) return;
    const move = (e: MouseEvent) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      onNodesChange(nodes.map(n =>
        n.id === draggingNode
          ? clamp({ ...n, x: e.clientX - dragOffset.x, y: e.clientY - dragOffset.y }, dimsRef.current.w, dimsRef.current.h)
          : n
      ));
    };
    const up = () => setDraggingNode(null);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => { window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, [draggingNode, nodes, onNodesChange, dragOffset, clamp]);

  const handleEdgeClick = (e: React.MouseEvent, edge: GraphEdge) => {
    if (mode !== 'delete') return;
    e.stopPropagation();
    onEdgesChange(edges.filter(ed => ed !== edge));
  };

  const loadSample = () => {
    const { w, h } = dimsRef.current;
    const cx = w / 2, cy = h / 2;
    const r = Math.min(w, h) * 0.32;
    onNodesChange([
      { id: 0, value: 0, x: cx,          y: cy - r       },
      { id: 1, value: 1, x: cx - r*0.65, y: cy - r*0.1   },
      { id: 2, value: 2, x: cx + r*0.65, y: cy - r*0.1   },
      { id: 3, value: 3, x: cx - r*0.9,  y: cy + r*0.65  },
      { id: 4, value: 4, x: cx - r*0.2,  y: cy + r*0.65  },
      { id: 5, value: 5, x: cx + r*0.2,  y: cy + r*0.65  },
      { id: 6, value: 6, x: cx + r*0.9,  y: cy + r*0.65  },
    ]);
    onEdgesChange([
      { from: 0, to: 1 }, { from: 0, to: 2 },
      { from: 1, to: 3 }, { from: 1, to: 4 },
      { from: 2, to: 5 }, { from: 2, to: 6 },
    ]);
    onStartNodeChange(0);
  };

  const activeMode = modeConfig[mode];

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}
      onClick={onClose}
    >
      {/* Modal */}
      <div
        className="relative flex flex-col rounded-2xl overflow-hidden animate-slide-up"
        style={{
          width: 'min(92vw, 960px)',
          height: 'min(88vh, 680px)',
          background: 'rgba(10,12,18,0.98)',
          border: '1px solid rgba(255,255,255,0.1)',
          boxShadow: '0 40px 100px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05)',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* ─── Header ─── */}
        <div className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0"
          style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.25)' }}>
              <Network size={17} style={{ color: '#60a5fa' }} />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Graph Editor</h2>
              <p className="text-[11px] text-slate-500">
                {nodes.length} nodes · {edges.length} edges
              </p>
            </div>
          </div>

          {/* Start node selector */}
          {nodes.length > 0 && (
            <div className="flex items-center gap-2">
              <Play size={12} style={{ color: '#60a5fa' }} />
              <span className="text-xs text-slate-400 font-medium">Start node:</span>
              <select
                value={startNode}
                onChange={e => onStartNodeChange(parseInt(e.target.value))}
                className="rounded-lg px-3 py-1.5 text-xs font-bold focus:outline-none"
                style={{ background: 'rgba(96,165,250,0.1)', border: '1px solid rgba(96,165,250,0.3)', color: '#60a5fa' }}
              >
                {nodes.map(n => (
                  <option key={n.id} value={n.id} style={{ background: '#0a0c10' }}>Node {n.value}</option>
                ))}
              </select>
            </div>
          )}

          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <X size={15} className="text-slate-400" />
          </button>
        </div>

        {/* ─── Toolbar ─── */}
        <div className="flex items-center gap-3 px-6 py-3 border-b flex-shrink-0"
          style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
          {/* Mode buttons */}
          <div className="flex gap-2">
            {(Object.keys(modeConfig) as Mode[]).map(m => {
              const cfg = modeConfig[m];
              const active = mode === m;
              return (
                <button key={m}
                  onClick={() => { setMode(m); setSelectedNode(null); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    background: active ? cfg.bg : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${active ? cfg.border : 'rgba(255,255,255,0.07)'}`,
                    color: active ? cfg.color : '#64748b',
                    boxShadow: active ? `0 0 20px ${cfg.bg}` : 'none',
                  }}>
                  {cfg.icon} {cfg.label}
                </button>
              );
            })}
          </div>

          {/* Hint */}
          <div className="flex-1 flex items-center">
            <p className="text-[11px] px-3 py-1.5 rounded-lg"
              style={{ background: `${activeMode.bg}`, color: activeMode.color, border: `1px solid ${activeMode.border}` }}>
              💡 {activeMode.hint}
            </p>
          </div>

          {/* Sample / Clear */}
          <div className="flex gap-2">
            <button onClick={loadSample}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#94a3b8' }}>
              <RefreshCw size={12} /> Sample
            </button>
            <button onClick={() => { onNodesChange([]); onEdgesChange([]); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
              <Trash2 size={12} /> Clear
            </button>
            <button onClick={onClose}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all"
              style={{ background: 'linear-gradient(135deg,#a3e635,#4ade80)', color: '#0a0c10' }}>
              <Check size={12} /> Done
            </button>
          </div>
        </div>

        {/* ─── Canvas ─── */}
        <div
          ref={canvasRef}
          onClick={handleCanvasClick}
          className="flex-1 relative"
          style={{
            cursor: mode === 'add' ? 'crosshair' : mode === 'delete' ? 'not-allowed' : 'default',
            background: 'rgba(255,255,255,0.01)',
            userSelect: 'none',
            minHeight: 0,
          }}
        >
          {/* Dot grid */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ opacity: 0.25 }}>
            <defs>
              <pattern id="modal-grid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
                <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.2)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#modal-grid)" />
          </svg>

          {/* SVG for edges */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            <defs>
              <filter id="modal-edge-glow">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>

            {edges.map((edge, i) => {
              const fn = nodes.find(n => n.id === edge.from);
              const tn = nodes.find(n => n.id === edge.to);
              if (!fn || !tn) return null;
              const isDel = mode === 'delete';
              return (
                <g key={i}>
                  {/* Wide invisible hit area */}
                  <line
                    x1={fn.x} y1={fn.y} x2={tn.x} y2={tn.y}
                    stroke="transparent" strokeWidth="16"
                    className="pointer-events-auto"
                    style={{ cursor: isDel ? 'not-allowed' : 'default' }}
                    onClick={ev => handleEdgeClick(ev as any, edge)}
                  />
                  <line
                    x1={fn.x} y1={fn.y} x2={tn.x} y2={tn.y}
                    stroke={isDel ? 'rgba(248,113,113,0.5)' : 'rgba(96,165,250,0.35)'}
                    strokeWidth="2.5" strokeLinecap="round"
                    filter={isDel ? 'url(#modal-edge-glow)' : undefined}
                    style={{ transition: 'stroke 0.2s' }}
                  />
                </g>
              );
            })}

            {/* Selection ring in connect mode */}
            {mode === 'connect' && selectedNode !== null && (() => {
              const sn = nodes.find(n => n.id === selectedNode);
              if (!sn) return null;
              return (
                <circle cx={sn.x} cy={sn.y} r={NODE_R + 8}
                  fill="none" stroke="#60a5fa" strokeWidth="2" strokeDasharray="6,3" opacity="0.7">
                  <animateTransform attributeName="transform" type="rotate"
                    from={`0 ${sn.x} ${sn.y}`} to={`360 ${sn.x} ${sn.y}`} dur="3s" repeatCount="indefinite" />
                </circle>
              );
            })()}
          </svg>

          {/* Nodes */}
          {nodes.map(node => {
            const isStart = startNode === node.id;
            const isSel = selectedNode === node.id;
            return (
              <div key={node.id}
                className="absolute flex items-center justify-center rounded-full font-bold transition-all duration-150"
                style={{
                  width: NODE_R * 2, height: NODE_R * 2,
                  left: (node.x || 0) - NODE_R, top: (node.y || 0) - NODE_R,
                  cursor: mode === 'add' ? 'grab' : mode === 'delete' ? 'not-allowed' : 'pointer',
                  background: isStart
                    ? 'linear-gradient(135deg,#60a5fa,#a78bfa)'
                    : isSel
                    ? 'linear-gradient(135deg,#fb923c,#fbbf24)'
                    : 'rgba(51,65,85,0.95)',
                  border: `2.5px solid ${isStart ? '#93c5fd' : isSel ? '#fcd34d' : 'rgba(255,255,255,0.18)'}`,
                  boxShadow: isStart ? '0 0 20px rgba(96,165,250,0.5)' : isSel ? '0 0 20px rgba(251,146,60,0.5)' : '0 2px 8px rgba(0,0,0,0.4)',
                  color: isStart || isSel ? '#0a0c10' : '#cbd5e1',
                  fontSize: 13, fontFamily: 'Outfit, sans-serif',
                  zIndex: 10,
                }}
                onMouseDown={e => handleNodeMouseDown(e, node.id)}
                title={`Node ${node.value}${isStart ? ' (Start)' : ''}`}
              >
                {node.value}
                {isStart && (
                  <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full flex items-center justify-center"
                    style={{ background: '#60a5fa', fontSize: 7, color: '#fff', fontWeight: 800, border: '1.5px solid #0a0c10' }}>
                    S
                  </div>
                )}
              </div>
            );
          })}

          {/* Empty state */}
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                <Network size={28} className="text-slate-700" />
              </div>
              <div className="text-center">
                <p className="text-sm text-slate-500 font-semibold">Canvas is empty</p>
                <p className="text-xs text-slate-700 mt-1">Click anywhere to place your first node</p>
                <p className="text-xs text-slate-700">or press <span className="text-slate-500 font-mono">Sample</span> to load a preset graph</p>
              </div>
            </div>
          )}

          {/* Connect mode: selected node hint */}
          {mode === 'connect' && selectedNode !== null && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs font-semibold animate-fade-in pointer-events-none"
              style={{ background: 'rgba(96,165,250,0.15)', border: '1px solid rgba(96,165,250,0.35)', color: '#60a5fa' }}>
              Node {selectedNode} selected — click another node to connect
            </div>
          )}
        </div>

        {/* ─── Footer ─── */}
        <div className="flex items-center justify-between px-6 py-2 border-t flex-shrink-0"
          style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
          <p className="text-[10px] text-slate-600 font-mono">
            {mode === 'add' && 'In Add mode: drag existing nodes to reposition'}
            {mode === 'connect' && 'In Connect mode: click node A then node B to create edge'}
            {mode === 'delete' && 'In Delete mode: click a node or edge to remove it'}
          </p>
          <p className="text-[10px] text-slate-600">Press <span className="font-mono text-slate-500">Esc</span> to close</p>
        </div>
      </div>
    </div>
  );
};

export default GraphEditorModal;
