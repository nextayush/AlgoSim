import React, { useRef, useEffect, useState } from 'react';
import { VizStep } from '../types';
import { SortAlgorithm, GraphAlgorithm } from '../types';

interface VisualizerProps {
  step: VizStep | null;
  maxValue: number;
  algorithm?: string;
}

function getNodePosition(i: number): { level: number; pos: number } {
  const level = i === 0 ? 0 : Math.floor(Math.log2(i + 1));
  const pos = i - (1 << level) + 1;
  return { level, pos };
}

// =============== HEAP VIEW ===============
const HeapView: React.FC<{ step: VizStep }> = ({ step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 600, h: 400 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setDims({ w: Math.max(width, 200), h: Math.max(height, 150) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const { array, compareIndices, swapIndices, sortedIndices, highlightIndex } = step;
  const n = array.length;

  const NODE_R = Math.min(24, Math.max(14, Math.floor(dims.w / (n * 2.5))));
  const levelsTotal = n === 0 ? 1 : Math.floor(Math.log2(n)) + 1;
  const levelHeight = Math.min(90, Math.max(55, Math.floor(dims.h / (levelsTotal + 1))));
  const treeWidth = dims.w - NODE_R * 4;
  const treeHeight = levelsTotal * levelHeight;

  const getXY = (idx: number) => {
    const { level, pos } = getNodePosition(idx);
    const nodesInLevel = 1 << level;
    const x = NODE_R * 2 + ((pos + 0.5) / nodesInLevel) * treeWidth;
    const y = NODE_R + (level + 0.5) * levelHeight;
    return { x, y };
  };

  const getStyle = (idx: number): React.CSSProperties => {
    if (sortedIndices.includes(idx)) return { background: 'linear-gradient(135deg,#a3e635,#4ade80)', color: '#0a0c10', borderColor: '#86efac', boxShadow: '0 0 15px rgba(163,230,53,0.4)' };
    if (swapIndices.includes(idx)) return { background: 'linear-gradient(135deg,#ef4444,#f97316)', color: 'white', borderColor: '#fca5a5', boxShadow: '0 0 15px rgba(239,68,68,0.5)' };
    if (compareIndices.includes(idx)) return { background: 'linear-gradient(135deg,#fb923c,#fbbf24)', color: '#0a0c10', borderColor: '#fcd34d', boxShadow: '0 0 12px rgba(251,146,60,0.45)' };
    if (idx === highlightIndex) return { background: 'linear-gradient(135deg,#60a5fa,#a78bfa)', color: 'white', borderColor: '#93c5fd', boxShadow: '0 0 12px rgba(96,165,250,0.45)' };
    return { background: 'rgba(255,255,255,0.06)', color: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)' };
  };

  const getAnimation = (idx: number) => {
    if (swapIndices.includes(idx)) return 'animate-heap-swap';
    if (compareIndices.includes(idx)) return 'animate-heap-pulse';
    if (idx === highlightIndex) return 'animate-heap-highlight';
    return '';
  };

  const edges: { from: number; to: number }[] = [];
  for (let i = 0; i < n; i++) {
    const left = 2 * i + 1, right = 2 * i + 2;
    if (left < n) edges.push({ from: i, to: left });
    if (right < n) edges.push({ from: i, to: right });
  }

  if (n === 0) return (
    <div ref={containerRef} className="w-full h-full flex items-center justify-center">
      <p className="text-slate-500 text-sm">Empty array</p>
    </div>
  );

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col items-center" style={{ minHeight: 0 }}>
      <div className="flex-1 w-full relative" style={{ minHeight: 0, overflow: 'hidden' }}>
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${dims.w} ${Math.max(treeHeight + NODE_R * 2, 100)}`}
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0"
        >
          <defs>
            <filter id="glow-heap">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          {edges.map(({ from, to }, k) => {
            const { x: x1, y: y1 } = getXY(from);
            const { x: x2, y: y2 } = getXY(to);
            const isSwap = swapIndices.includes(from) || swapIndices.includes(to);
            const isCmp = compareIndices.includes(from) || compareIndices.includes(to);
            return (
              <line key={k} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={isSwap ? '#ef4444' : isCmp ? '#fb923c' : 'rgba(255,255,255,0.08)'}
                strokeWidth={isSwap || isCmp ? 2.5 : 1.5} strokeLinecap="round"
                filter={isSwap || isCmp ? 'url(#glow-heap)' : undefined}
                style={{ transition: 'stroke 0.3s, stroke-width 0.3s' }}
              />
            );
          })}
          {array.map((value, idx) => {
            const { x, y } = getXY(idx);
            const s = getStyle(idx);
            const anim = getAnimation(idx);
            return (
              <g key={idx} className={anim} style={{ transition: 'all 0.3s' }}>
                <circle cx={x} cy={y} r={NODE_R}
                  fill={typeof s.background === 'string' ? s.background : '#334155'}
                  stroke={s.borderColor as string}
                  strokeWidth="2"
                  filter={s.boxShadow ? 'url(#glow-heap)' : undefined}
                />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central"
                  fill={s.color as string} fontSize={Math.max(10, NODE_R * 0.75)} fontWeight="700"
                  fontFamily="Outfit, sans-serif">
                  {value}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <Legend type="sort" />
    </div>
  );
};

// =============== BAR VIEW ===============
const BarView: React.FC<{ step: VizStep; maxValue: number }> = ({ step, maxValue }) => {
  const { array, compareIndices, swapIndices, sortedIndices, highlightIndex } = step;

  const getGradient = (idx: number) => {
    if (sortedIndices.includes(idx)) return 'linear-gradient(to top, #4ade80, #a3e635)';
    if (swapIndices.includes(idx)) return 'linear-gradient(to top, #ef4444, #f97316)';
    if (compareIndices.includes(idx)) return 'linear-gradient(to top, #fb923c, #fbbf24)';
    if (idx === highlightIndex) return 'linear-gradient(to top, #6366f1, #60a5fa)';
    return 'linear-gradient(to top, rgba(71,85,105,0.8), rgba(100,116,139,0.9))';
  };

  const getShadow = (idx: number) => {
    if (sortedIndices.includes(idx)) return '0 0 12px rgba(163,230,53,0.5)';
    if (swapIndices.includes(idx)) return '0 0 12px rgba(239,68,68,0.6)';
    if (compareIndices.includes(idx)) return '0 0 10px rgba(251,146,60,0.5)';
    if (idx === highlightIndex) return '0 0 15px rgba(99,102,241,0.6)';
    return 'none';
  };

  const showValue = array.length <= 20;

  return (
    <>
      <div className="flex-1 flex items-end justify-center gap-[2px] md:gap-1 px-4 pb-2 pt-6" style={{ minHeight: 0 }}>
        {array.map((value, idx) => {
          const heightPct = Math.max((value / maxValue) * 88, 4);
          const isActive = compareIndices.includes(idx) || swapIndices.includes(idx) || idx === highlightIndex;
          return (
            <div key={idx} className="relative flex flex-col items-center bar-item group"
              style={{ width: `${100 / array.length}%`, maxWidth: '48px', height: '100%', justifyContent: 'flex-end' }}>
              <div className="tooltip-val">{value}</div>
              <div className="w-full rounded-t-md transition-all duration-200 ease-in-out relative overflow-hidden"
                style={{
                  height: `${heightPct}%`,
                  background: getGradient(idx),
                  boxShadow: getShadow(idx),
                  transform: isActive ? 'scaleX(1.02)' : 'scaleX(1)',
                }}>
                {sortedIndices.includes(idx) && (
                  <div className="absolute inset-0 opacity-30"
                    style={{ background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.4) 50%, transparent 70%)', backgroundSize: '200% 100%', animation: 'shimmer 1.5s ease infinite' }} />
                )}
              </div>
              {showValue && (
                <div className="text-[9px] font-mono text-slate-600 mt-0.5 leading-none">{value}</div>
              )}
            </div>
          );
        })}
      </div>
      <Legend type="sort" />
    </>
  );
};

// =============== GRAPH VIEW (responsive) ===============
const GraphView: React.FC<{ step: VizStep }> = ({ step }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 500, h: 380 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(entries => {
      const { width, height } = entries[0].contentRect;
      setDims({ w: Math.max(width, 200), h: Math.max(height, 150) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!step.graph) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p className="text-slate-500 text-sm">No graph data</p>
      </div>
    );
  }

  const { nodes, edges, visitedNodes = [], currentNodes = [] } = step.graph;

  // Compute scale factors: map node coords to fit inside dims with padding
  const PAD = 40;
  const allX = nodes.map(n => n.x || 0);
  const allY = nodes.map(n => n.y || 0);
  const minX = allX.length ? Math.min(...allX) : 0;
  const maxX = allX.length ? Math.max(...allX) : 1;
  const minY = allY.length ? Math.min(...allY) : 0;
  const maxY = allY.length ? Math.max(...allY) : 1;
  const rangeX = maxX - minX || 1;
  const rangeY = maxY - minY || 1;

  const scaleX = (x: number) => PAD + ((x - minX) / rangeX) * (dims.w - PAD * 2);
  const scaleY = (y: number) => PAD + ((y - minY) / rangeY) * (dims.h - PAD * 2 - 36); // 36 for legend

  const NODE_R = Math.min(28, Math.max(18, Math.floor(dims.w / (nodes.length * 3 + 4))));

  const getNodeStyle = (nodeId: number): React.CSSProperties => {
    if (currentNodes.includes(nodeId)) return { fill: 'url(#grad-current)', stroke: '#fcd34d', filter: 'url(#glow-node)' };
    if (visitedNodes.includes(nodeId)) return { fill: 'url(#grad-visited)', stroke: '#86efac', filter: 'url(#glow-visited)' };
    return { fill: 'rgba(51,65,85,0.9)', stroke: 'rgba(255,255,255,0.12)' };
  };

  const getNodeTextColor = (nodeId: number) =>
    currentNodes.includes(nodeId) || visitedNodes.includes(nodeId) ? '#0a0c10' : '#94a3b8';

  const getEdgeColor = (from: number, to: number) => {
    if (currentNodes.includes(from) || currentNodes.includes(to)) return '#fb923c';
    if (visitedNodes.includes(from) && visitedNodes.includes(to)) return '#a3e635';
    return 'rgba(255,255,255,0.1)';
  };

  const getEdgeWidth = (from: number, to: number) => {
    if (currentNodes.includes(from) || currentNodes.includes(to)) return 3;
    if (visitedNodes.includes(from) && visitedNodes.includes(to)) return 2.5;
    return 1.5;
  };

  return (
    <div ref={containerRef} className="w-full h-full flex flex-col" style={{ minHeight: 0 }}>
      <div className="flex-1 w-full relative" style={{ minHeight: 0 }}>
        <svg
          width="100%" height="100%"
          viewBox={`0 0 ${dims.w} ${dims.h - 36}`}
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0"
        >
          <defs>
            <linearGradient id="grad-current" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#fbbf24" />
            </linearGradient>
            <linearGradient id="grad-visited" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="100%" stopColor="#a3e635" />
            </linearGradient>
            <filter id="glow-node" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="glow-visited" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <filter id="glow-edge" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
            <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L8,3 z" fill="rgba(255,255,255,0.2)" />
            </marker>
          </defs>

          {/* Edges */}
          {edges.map(({ from, to }, k) => {
            const fn = nodes.find(n => n.id === from);
            const tn = nodes.find(n => n.id === to);
            if (!fn || !tn) return null;
            const x1 = scaleX(fn.x || 0), y1 = scaleY(fn.y || 0);
            const x2 = scaleX(tn.x || 0), y2 = scaleY(tn.y || 0);
            const color = getEdgeColor(from, to);
            const isActive = currentNodes.includes(from) || currentNodes.includes(to);
            const isVisited = visitedNodes.includes(from) && visitedNodes.includes(to);
            return (
              <line key={k} x1={x1} y1={y1} x2={x2} y2={y2}
                stroke={color} strokeWidth={getEdgeWidth(from, to)} strokeLinecap="round"
                filter={isActive || isVisited ? 'url(#glow-edge)' : undefined}
                style={{ transition: 'stroke 0.35s, stroke-width 0.35s' }}
              />
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const x = scaleX(node.x || 0);
            const y = scaleY(node.y || 0);
            const style = getNodeStyle(node.id);
            const isScaled = currentNodes.includes(node.id);
            return (
              <g key={node.id} style={{ transition: 'transform 0.3s' }}
                transform={isScaled ? `translate(${x},${y}) scale(1.2) translate(${-x},${-y})` : undefined}>
                <circle cx={x} cy={y} r={NODE_R}
                  fill={style.fill as string}
                  stroke={style.stroke as string}
                  strokeWidth="2"
                  filter={style.filter as string}
                  style={{ transition: 'fill 0.35s, stroke 0.35s' }}
                />
                <text x={x} y={y} textAnchor="middle" dominantBaseline="central"
                  fill={getNodeTextColor(node.id)}
                  fontSize={Math.max(10, NODE_R * 0.7)} fontWeight="700"
                  fontFamily="Outfit, sans-serif"
                  style={{ transition: 'fill 0.35s', userSelect: 'none' }}>
                  {node.value}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <Legend type="graph" />
    </div>
  );
};

// =============== LEGEND ===============
const Legend: React.FC<{ type: 'sort' | 'graph' }> = ({ type }) => {
  const items = type === 'sort'
    ? [
        { color: 'rgba(71,85,105,0.8)', label: 'Default' },
        { color: 'linear-gradient(135deg, #fb923c, #fbbf24)', label: 'Compare' },
        { color: 'linear-gradient(135deg, #ef4444, #f97316)', label: 'Swap' },
        { color: 'linear-gradient(135deg, #4ade80, #a3e635)', label: 'Sorted' },
        { color: 'linear-gradient(135deg, #6366f1, #60a5fa)', label: 'Target' },
      ]
    : [
        { color: 'rgba(71,85,105,0.8)', label: 'Unvisited' },
        { color: 'linear-gradient(135deg, #fb923c, #fbbf24)', label: 'Current' },
        { color: 'linear-gradient(135deg, #4ade80, #a3e635)', label: 'Visited' },
      ];

  return (
    <div className="flex items-center gap-3 flex-wrap justify-center flex-shrink-0" style={{ padding: '6px 12px 10px' }}>
      {items.map(({ color, label }) => (
        <div key={label} className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: color }} />
          <span className="text-[10px] text-slate-500 font-medium">{label}</span>
        </div>
      ))}
    </div>
  );
};

// =============== MAIN VISUALIZER ===============
const Visualizer: React.FC<VisualizerProps> = ({ step, maxValue, algorithm }) => {
  if (!step) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <span className="text-2xl">⚡</span>
        </div>
        <p className="text-slate-500 text-sm">Select an algorithm to begin</p>
      </div>
    );
  }

  if (algorithm === SortAlgorithm.HEAP) {
    return <HeapView step={step} />;
  }

  if (step.graph || algorithm === GraphAlgorithm.BFS || algorithm === GraphAlgorithm.DFS) {
    return <GraphView step={step} />;
  }

  return (
    <div className="w-full h-full flex flex-col" style={{ minHeight: 0 }}>
      <BarView step={step} maxValue={maxValue} />
    </div>
  );
};

export default Visualizer;
