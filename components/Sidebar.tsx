import React, { useState } from 'react';
import { SortAlgorithm, SearchAlgorithm, GraphAlgorithm, AlgoType } from '../types';
import { Search, ArrowUpDown, Network, ChevronRight, Layers } from 'lucide-react';

interface SidebarProps {
  currentAlgo: string;
  onSelectAlgo: (algo: string, type: AlgoType) => void;
  selectedType: AlgoType;
}

const categoryMeta = {
  [AlgoType.SORTING]: {
    label: 'Sorting',
    icon: <ArrowUpDown size={13} />,
    color: '#a3e635',
    glow: 'rgba(163, 230, 53, 0.2)',
    activeClass: 'active-sort',
  },
  [AlgoType.SEARCHING]: {
    label: 'Searching',
    icon: <Search size={13} />,
    color: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.2)',
    activeClass: 'active-search',
  },
  [AlgoType.GRAPH]: {
    label: 'Graph',
    icon: <Network size={13} />,
    color: '#60a5fa',
    glow: 'rgba(96, 165, 250, 0.2)',
    activeClass: 'active-graph',
  },
};

const complexityBadge: Record<string, string> = {
  [SortAlgorithm.BUBBLE]: 'O(n²)',
  [SortAlgorithm.SELECTION]: 'O(n²)',
  [SortAlgorithm.INSERTION]: 'O(n²)',
  [SortAlgorithm.QUICK]: 'O(n log n)',
  [SortAlgorithm.HEAP]: 'O(n log n)',
  [SortAlgorithm.MERGE]: 'O(n log n)',
  [SortAlgorithm.BUCKET]: 'O(n+k)',
  [SearchAlgorithm.LINEAR]: 'O(n)',
  [SearchAlgorithm.BINARY]: 'O(log n)',
  [SearchAlgorithm.FIBONACCI]: 'O(log n)',
  [SearchAlgorithm.HASHING]: 'O(1)~',
  [GraphAlgorithm.BFS]: 'O(V+E)',
  [GraphAlgorithm.DFS]: 'O(V+E)',
};

const Sidebar: React.FC<SidebarProps> = ({ currentAlgo, onSelectAlgo, selectedType }) => {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleSection = (type: string) => setCollapsed(c => ({ ...c, [type]: !c[type] }));

  const sections: [AlgoType, string[]][] = [
    [AlgoType.SORTING, Object.values(SortAlgorithm)],
    [AlgoType.SEARCHING, Object.values(SearchAlgorithm)],
    [AlgoType.GRAPH, Object.values(GraphAlgorithm)],
  ];

  return (
    <div
      className="flex-shrink-0 flex flex-col h-screen sticky top-0 overflow-hidden"
      style={{
        width: '248px',
        background: 'rgba(8, 10, 14, 0.95)',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="logo-mark">A</div>
        <div>
          <span className="text-lg font-bold text-white tracking-tight">AlgoSim</span>
          <p className="text-[10px] text-slate-500 font-medium tracking-wider uppercase">Visualizer</p>
        </div>
      </div>

      {/* Algorithm Count Badge */}
      <div className="px-5 pt-4 pb-2">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <Layers size={12} className="text-slate-500" />
          <span className="text-[11px] text-slate-500">13 algorithms available</span>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {sections.map(([type, algos]) => {
          const meta = categoryMeta[type];
          const isCollapsed = collapsed[type];
          const isActiveCategory = selectedType === type;

          return (
            <div key={type}>
              {/* Section header */}
              <button
                onClick={() => toggleSection(type)}
                className="w-full flex items-center gap-2 px-3 py-2 mb-1 rounded-lg transition-all hover:bg-white/5 cursor-pointer"
                style={{ background: 'transparent', border: 'none' }}
              >
                <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
                  style={{ background: `${meta.glow}`, color: meta.color }}>
                  {meta.icon}
                </div>
                <span className="text-[11px] uppercase tracking-widest font-bold flex-1 text-left"
                  style={{ color: isActiveCategory ? meta.color : '#64748b' }}>
                  {meta.label}
                </span>
                <span className="text-[10px] text-slate-600 mr-1">{algos.length}</span>
                <ChevronRight
                  size={12}
                  className="text-slate-600 transition-transform duration-200"
                  style={{ transform: isCollapsed ? 'rotate(0deg)' : 'rotate(90deg)' }}
                />
              </button>

              {/* Algo list */}
              {!isCollapsed && (
                <div className="space-y-0.5 pl-1 mb-3">
                  {algos.map((algo) => {
                    const isActive = currentAlgo === algo;
                    return (
                      <button
                        key={algo}
                        onClick={() => onSelectAlgo(algo, type)}
                        className={`sidebar-btn ${isActive ? meta.activeClass : ''}`}
                      >
                        {/* Active indicator */}
                        {isActive && (
                          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r-full"
                            style={{ background: meta.color }} />
                        )}
                        <span className="flex-1 text-left text-[13px]">{algo}</span>
                        <span className="text-[10px] font-mono opacity-60 flex-shrink-0">
                          {complexityBadge[algo]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-5 py-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <p className="text-[10px] text-slate-600 text-center leading-relaxed">
          Click an algorithm to start visualizing
        </p>
      </div>
    </div>
  );
};

export default Sidebar;
