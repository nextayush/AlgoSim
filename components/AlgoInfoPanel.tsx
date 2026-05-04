import React, { useState } from 'react';
import { AlgorithmName, SortAlgorithm, SearchAlgorithm, GraphAlgorithm } from '../types';
import { Info, ChevronDown, ChevronUp, Zap, Database, Clock } from 'lucide-react';

interface AlgoInfoPanelProps {
  algorithm: AlgorithmName;
}

interface AlgoDetails {
  description: string;
  best: string;
  average: string;
  worst: string;
  space: string;
  stable: boolean | null;
  useCases: string[];
  category: string;
}

const ALGO_INFO: Record<string, AlgoDetails> = {
  [SortAlgorithm.BUBBLE]: {
    description: 'Repeatedly steps through the list, compares adjacent elements and swaps them if out of order. Simplest sorting algorithm.',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
    useCases: ['Teaching sorting concepts', 'Very small datasets', 'Nearly sorted data'],
    category: 'Comparison Sort',
  },
  [SortAlgorithm.SELECTION]: {
    description: 'Finds the minimum element from the unsorted portion and places it at the beginning. Performs O(n) swaps.',
    best: 'O(n²)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: false,
    useCases: ['Small datasets', 'Minimizing writes to storage', 'Auxiliary memory is limited'],
    category: 'Comparison Sort',
  },
  [SortAlgorithm.INSERTION]: {
    description: 'Builds the final sorted array one item at a time. Very efficient for small datasets and nearly sorted arrays.',
    best: 'O(n)', average: 'O(n²)', worst: 'O(n²)', space: 'O(1)', stable: true,
    useCases: ['Online sorting (data arrives one at a time)', 'Nearly sorted arrays', 'Small n'],
    category: 'Comparison Sort',
  },
  [SortAlgorithm.QUICK]: {
    description: 'Divides the array using a pivot element, recursively sorts sub-arrays. Extremely fast in practice.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)', space: 'O(log n)', stable: false,
    useCases: ['General purpose sorting', 'Large datasets', 'When average case matters most'],
    category: 'Divide & Conquer',
  },
  [SortAlgorithm.HEAP]: {
    description: 'Builds a max-heap from the array, then extracts elements one by one. Guaranteed O(n log n) performance.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)', stable: false,
    useCases: ['Priority queues', 'When memory is limited', 'Guaranteed worst-case performance'],
    category: 'Heap Sort',
  },
  [SortAlgorithm.MERGE]: {
    description: 'Divides array in half, recursively sorts each half, then merges. Stable and predictably fast.',
    best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: true,
    useCases: ['External sorting (large files)', 'Linked lists', 'Stable sort required'],
    category: 'Divide & Conquer',
  },
  [SortAlgorithm.BUCKET]: {
    description: 'Distributes elements into buckets based on value range, sorts each bucket, then concatenates.',
    best: 'O(n+k)', average: 'O(n+k)', worst: 'O(n²)', space: 'O(n+k)', stable: true,
    useCases: ['Uniformly distributed data', 'Floating point numbers', 'Parallel processing'],
    category: 'Distribution Sort',
  },
  [SearchAlgorithm.LINEAR]: {
    description: 'Sequentially checks each element until the target is found or the end is reached.',
    best: 'O(1)', average: 'O(n)', worst: 'O(n)', space: 'O(1)', stable: null,
    useCases: ['Unsorted data', 'Small datasets', 'One-time search on unsorted list'],
    category: 'Search',
  },
  [SearchAlgorithm.BINARY]: {
    description: 'Divides the search interval in half each time. Requires sorted array. Very efficient.',
    best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)', stable: null,
    useCases: ['Sorted arrays', 'Dictionary lookups', 'Large static datasets'],
    category: 'Search',
  },
  [SearchAlgorithm.FIBONACCI]: {
    description: 'Uses Fibonacci numbers to divide the array. Similar to binary search but uses addition instead of division.',
    best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', space: 'O(1)', stable: null,
    useCases: ['Large datasets on slow access storage', 'Sorted arrays', 'Cache-friendly searches'],
    category: 'Search',
  },
  [SearchAlgorithm.HASHING]: {
    description: 'Uses a hash function to compute an index for the target. Linear probing handles collisions.',
    best: 'O(1)', average: 'O(1)', worst: 'O(n)', space: 'O(n)', stable: null,
    useCases: ['Database indexing', 'Caches & hash maps', 'Frequent searches on large data'],
    category: 'Hashing',
  },
  [GraphAlgorithm.BFS]: {
    description: 'Explores all vertices at the current depth before moving deeper. Uses a queue. Finds shortest paths in unweighted graphs.',
    best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)', stable: null,
    useCases: ['Shortest path (unweighted)', 'Web crawlers', 'Social network analysis'],
    category: 'Graph Traversal',
  },
  [GraphAlgorithm.DFS]: {
    description: 'Explores as far as possible along each branch before backtracking. Uses a stack (or recursion).',
    best: 'O(V+E)', average: 'O(V+E)', worst: 'O(V+E)', space: 'O(V)', stable: null,
    useCases: ['Cycle detection', 'Topological sorting', 'Maze solving', 'Connected components'],
    category: 'Graph Traversal',
  },
};

const AlgoInfoPanel: React.FC<AlgoInfoPanelProps> = ({ algorithm }) => {
  const [expanded, setExpanded] = useState(false);
  const info = ALGO_INFO[algorithm];
  if (!info) return null;

  const complexityColor = (val: string) => {
    if (val.includes('1)')) return 'text-emerald-400';
    if (val.includes('log')) return 'text-lime-400';
    if (val.includes('n+') || val.includes('n)')) return 'text-yellow-400';
    if (val.includes('n²') || val.includes('n*')) return 'text-red-400';
    return 'text-slate-300';
  };

  return (
    <div className="algo-info-panel rounded-xl border border-slate-700/60 overflow-hidden backdrop-blur-sm" style={{ background: 'rgba(20,22,28,0.85)' }}>
      {/* Header - always visible */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 text-left hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
            <Info size={14} className="text-white" />
          </div>
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-400">Algorithm Info</p>
            <p className="text-sm font-semibold text-white">{info.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {info.stable !== null && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${info.stable ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-red-500/20 text-red-400 border border-red-500/30'}`}>
              {info.stable ? 'Stable' : 'Unstable'}
            </span>
          )}
          {expanded ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
        </div>
      </button>

      {/* Complexity badges - always visible */}
      <div className="grid grid-cols-3 divide-x divide-slate-700/50 border-t border-slate-700/50">
        {[
          { label: 'Best', value: info.best, icon: <Zap size={10} /> },
          { label: 'Avg', value: info.average, icon: <Clock size={10} /> },
          { label: 'Worst', value: info.worst, icon: <Clock size={10} /> },
        ].map(({ label, value, icon }) => (
          <div key={label} className="flex flex-col items-center py-2.5">
            <span className="text-[10px] uppercase tracking-wider text-slate-500 mb-1 flex items-center gap-1">{icon}{label}</span>
            <span className={`text-sm font-bold font-mono ${complexityColor(value)}`}>{value}</span>
          </div>
        ))}
      </div>

      {/* Space complexity */}
      <div className="px-4 py-2 flex items-center gap-2 border-t border-slate-700/50">
        <Database size={12} className="text-slate-500" />
        <span className="text-xs text-slate-500">Space:</span>
        <span className={`text-xs font-mono font-semibold ${complexityColor(info.space)}`}>{info.space}</span>
      </div>

      {/* Expandable section */}
      {expanded && (
        <div className="border-t border-slate-700/50 p-4 space-y-3">
          <p className="text-xs text-slate-400 leading-relaxed">{info.description}</p>
          <div>
            <p className="text-xs uppercase tracking-wider font-semibold text-slate-500 mb-2">Common Use Cases</p>
            <div className="flex flex-wrap gap-1.5">
              {info.useCases.map((uc, i) => (
                <span key={i} className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700/50">{uc}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlgoInfoPanel;
