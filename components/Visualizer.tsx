import React from 'react';
import { VizStep } from '../types';
import { SortAlgorithm, GraphAlgorithm } from '../types';

interface VisualizerProps {
  step: VizStep | null;
  maxValue: number;
  algorithm?: string;
}

// Map array index to tree (level, position in level). Level 0 = root.
function getNodePosition(i: number): { level: number; pos: number } {
  const level = i === 0 ? 0 : Math.floor(Math.log2(i + 1));
  const pos = i - (1 << level) + 1;
  return { level, pos };
}

const NODE_R = 22;
const NODE_GAP = 8;

const HeapView: React.FC<{ step: VizStep }> = ({ step }) => {
  const { array, compareIndices, swapIndices, sortedIndices, highlightIndex } = step;
  const n = array.length;
  if (n === 0) return <div className="text-slate-500 flex items-center justify-center h-full">Empty array</div>;

  const levelsTotal = Math.floor(Math.log2(n)) + 1;
  const levelHeight = 72;
  const containerHeight = levelsTotal * levelHeight + 24;
  const containerWidth = Math.max(320, (1 << (levelsTotal - 1)) * (NODE_R * 2 + NODE_GAP));

  const getColor = (idx: number) => {
    if (sortedIndices.includes(idx)) return 'bg-lime-400 text-black border-lime-300';
    if (swapIndices.includes(idx)) return 'bg-red-500 text-white border-red-400';
    if (compareIndices.includes(idx)) return 'bg-orange-400 text-black border-orange-300';
    if (idx === highlightIndex) return 'bg-blue-400 text-white border-blue-300';
    return 'bg-slate-600 text-slate-200 border-slate-500';
  };

  const getAnimation = (idx: number) => {
    if (swapIndices.includes(idx)) return 'animate-heap-swap';
    if (compareIndices.includes(idx)) return 'animate-heap-pulse';
    if (idx === highlightIndex) return 'animate-heap-highlight';
    return '';
  };

  const edges: { from: number; to: number }[] = [];
  for (let i = 0; i < n; i++) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    if (left < n) edges.push({ from: i, to: left });
    if (right < n) edges.push({ from: i, to: right });
  }

  const getXY = (idx: number) => {
    const { level, pos } = getNodePosition(idx);
    const nodesInLevel = 1 << level;
    const x = ((pos + 0.5) / nodesInLevel) * containerWidth;
    const y = (level + 0.5) * levelHeight;
    return { x, y };
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center overflow-auto p-4">
      <div
        className="relative flex-shrink-0"
        style={{ width: containerWidth, height: containerHeight }}
      >
        <svg
          width={containerWidth}
          height={containerHeight}
          className="absolute inset-0 pointer-events-none"
        >
          {edges.map(({ from, to }, k) => {
            const { x: x1, y: y1 } = getXY(from);
            const { x: x2, y: y2 } = getXY(to);
            const active = compareIndices.includes(from) || compareIndices.includes(to) || swapIndices.includes(from) || swapIndices.includes(to);
            return (
              <line
                key={k}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={active ? (swapIndices.includes(from) || swapIndices.includes(to) ? '#ef4444' : '#fb923c') : '#475569'}
                strokeWidth={active ? 3 : 2}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            );
          })}
        </svg>
        {array.map((value, idx) => {
          const { x, y } = getXY(idx);
          return (
            <div
              key={idx}
              className={`absolute flex items-center justify-center rounded-full border-2 font-semibold text-sm transition-[background-color,border-color,transform] duration-300 ${getColor(idx)} ${getAnimation(idx)}`}
              style={{
                width: NODE_R * 2,
                height: NODE_R * 2,
                left: x - NODE_R,
                top: y - NODE_R,
              }}
              title={`Index ${idx}: ${value}`}
            >
              {value}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex gap-4 text-xs font-medium text-slate-400 flex-shrink-0">
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-600"></div>Default</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-400"></div>Compare</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500"></div>Swap</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-lime-400"></div>Sorted</div>
      </div>
    </div>
  );
};

const BarView: React.FC<{ step: VizStep; maxValue: number }> = ({ step, maxValue }) => {
  const { array, compareIndices, swapIndices, sortedIndices, highlightIndex } = step;

  return (
    <>
      <div className="flex-1 flex items-end justify-center gap-[2px] md:gap-1 px-4 pb-4">
        {array.map((value, idx) => {
          let colorClass = 'bg-slate-600';
          if (sortedIndices.includes(idx)) colorClass = 'bg-lime-400';
          else if (swapIndices.includes(idx)) colorClass = 'bg-red-500';
          else if (compareIndices.includes(idx)) colorClass = 'bg-orange-400';
          else if (idx === highlightIndex) colorClass = 'bg-blue-400';

          const heightPercentage = Math.max((value / maxValue) * 100, 5);

          return (
            <div
              key={idx}
              className={`relative rounded-t-sm transition-all duration-150 ease-in-out ${colorClass} hover:opacity-80 group`}
              style={{
                height: `${heightPercentage}%`,
                width: `${100 / array.length}%`,
                maxWidth: '40px',
              }}
            >
              <div className="opacity-0 group-hover:opacity-100 absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xs px-2 py-1 rounded shadow-lg pointer-events-none z-10">
                {value}
              </div>
            </div>
          );
        })}
      </div>
      <div className="h-12 border-t border-slate-800 flex items-center justify-between px-6 bg-slate-900/50 rounded-b-xl">
        <span className="text-sm font-mono text-slate-400">
          Array Size: <span className="text-white">{array.length}</span>
        </span>
        <div className="flex gap-4 text-xs font-medium">
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-600"></div>Default</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-400"></div>Compare</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-red-500"></div>Swap</div>
          <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-lime-400"></div>Sorted</div>
        </div>
      </div>
    </>
  );
};

const GraphView: React.FC<{ step: VizStep }> = ({ step }) => {
  if (!step.graph) return <div className="text-slate-500 flex items-center justify-center h-full">No graph data</div>;

  const { nodes, edges, visitedNodes = [], currentNodes = [], path = [] } = step.graph;
  const NODE_R = 24;

  const getNodeColor = (nodeId: number) => {
    if (currentNodes.includes(nodeId)) return 'bg-orange-400 text-black border-orange-300';
    if (visitedNodes.includes(nodeId)) return 'bg-lime-400 text-black border-lime-300';
    return 'bg-slate-600 text-slate-200 border-slate-500';
  };

  const getEdgeColor = (from: number, to: number) => {
    if (currentNodes.includes(from) || currentNodes.includes(to)) return '#fb923c';
    if (visitedNodes.includes(from) && visitedNodes.includes(to)) return '#a3e635';
    return '#475569';
  };

  const getEdgeWidth = (from: number, to: number) => {
    if (currentNodes.includes(from) || currentNodes.includes(to)) return 3;
    if (visitedNodes.includes(from) && visitedNodes.includes(to)) return 2.5;
    return 2;
  };

  const containerWidth = 500;
  const containerHeight = 400;

  return (
    <div className="w-full h-full flex flex-col items-center justify-center overflow-auto p-4">
      <div
        className="relative flex-shrink-0"
        style={{ width: containerWidth, height: containerHeight }}
      >
        <svg
          width={containerWidth}
          height={containerHeight}
          className="absolute inset-0 pointer-events-none"
        >
          {edges.map(({ from, to }, k) => {
            const fromNode = nodes.find(n => n.id === from);
            const toNode = nodes.find(n => n.id === to);
            if (!fromNode || !toNode) return null;
            
            return (
              <line
                key={k}
                x1={fromNode.x || 0}
                y1={fromNode.y || 0}
                x2={toNode.x || 0}
                y2={toNode.y || 0}
                stroke={getEdgeColor(from, to)}
                strokeWidth={getEdgeWidth(from, to)}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            );
          })}
        </svg>
        {nodes.map((node) => {
          const x = node.x || 0;
          const y = node.y || 0;
          return (
            <div
              key={node.id}
              className={`absolute flex items-center justify-center rounded-full border-2 font-semibold text-sm transition-all duration-300 ${getNodeColor(node.id)}`}
              style={{
                width: NODE_R * 2,
                height: NODE_R * 2,
                left: x - NODE_R,
                top: y - NODE_R,
              }}
              title={`Node ${node.id}`}
            >
              {node.value}
            </div>
          );
        })}
      </div>
      <div className="mt-4 flex gap-4 text-xs font-medium text-slate-400 flex-shrink-0">
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-slate-600"></div>Unvisited</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-orange-400"></div>Current</div>
        <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-lime-400"></div>Visited</div>
      </div>
    </div>
  );
};

const Visualizer: React.FC<VisualizerProps> = ({ step, maxValue, algorithm }) => {
  if (!step) return <div className="text-slate-500 flex items-center justify-center h-full">Ready to start...</div>;

  if (algorithm === SortAlgorithm.HEAP) {
    return <HeapView step={step} />;
  }

  if (step.graph || algorithm === GraphAlgorithm.BFS || algorithm === GraphAlgorithm.DFS) {
    return <GraphView step={step} />;
  }

  return (
    <div className="w-full h-full flex flex-col">
      <BarView step={step} maxValue={maxValue} />
    </div>
  );
};

export default Visualizer;
