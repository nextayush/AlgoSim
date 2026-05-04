import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
    AlgorithmName,
    AlgoType,
    SortAlgorithm,
    SearchAlgorithm,
    GraphAlgorithm,
    VizStep,
    GraphNode,
    GraphEdge
} from './types';
import Sidebar from './components/Sidebar';
import Visualizer from './components/Visualizer';
import Controls from './components/Controls';
import StatsCard from './components/StatsCard';
import GraphEditorModal from './components/GraphEditorModal';
import AlgoInfoPanel from './components/AlgoInfoPanel';
import {
    bubbleSort, selectionSort, insertionSort, quickSort, heapSort, mergeSort, bucketSort,
    linearSearch, binarySearch, fibonacciSearch, hashSearch,
    bfs, dfs
} from './services/algorithms';
import { ALGORITHM_CODE } from './services/algorithmCode';
import { Code2, Target, Cpu, Activity, Edit3 } from 'lucide-react';

const INITIAL_ARRAY = [45, 12, 89, 33, 27, 68, 91, 15, 70, 56, 38, 42];

const DEFAULT_GRAPH_NODES: GraphNode[] = [
  { id: 0, value: 0, x: 105, y: 30 },
  { id: 1, value: 1, x: 50,  y: 100 },
  { id: 2, value: 2, x: 160, y: 100 },
  { id: 3, value: 3, x: 20,  y: 170 },
  { id: 4, value: 4, x: 80,  y: 170 },
  { id: 5, value: 5, x: 130, y: 170 },
  { id: 6, value: 6, x: 190, y: 170 },
];

const DEFAULT_GRAPH_EDGES: GraphEdge[] = [
  { from: 0, to: 1 }, { from: 0, to: 2 },
  { from: 1, to: 3 }, { from: 1, to: 4 },
  { from: 2, to: 5 }, { from: 2, to: 6 },
];

const categoryColor: Record<AlgoType, string> = {
  [AlgoType.SORTING]: '#a3e635',
  [AlgoType.SEARCHING]: '#fb923c',
  [AlgoType.GRAPH]: '#60a5fa',
};

const App: React.FC = () => {
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmName>(SortAlgorithm.BUBBLE);
  const [algoType, setAlgoType] = useState<AlgoType>(AlgoType.SORTING);
  const [array, setArray] = useState<number[]>(INITIAL_ARRAY);
  const [graphNodes, setGraphNodes] = useState<GraphNode[]>(DEFAULT_GRAPH_NODES);
  const [graphEdges, setGraphEdges] = useState<GraphEdge[]>(DEFAULT_GRAPH_EDGES);
  const [startNode, setStartNode] = useState<number>(0);
  const [steps, setSteps] = useState<VizStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(500);
  const [searchTarget, setSearchTarget] = useState<number>(68);
  const [showGraphEditor, setShowGraphEditor] = useState(false);

  const timerRef = useRef<number | null>(null);

  // --- Generate Steps ---
  const generateSteps = useCallback(() => {
    let generator: Generator<VizStep>;
    let data = [...array];

    if (selectedAlgo === SearchAlgorithm.BINARY || selectedAlgo === SearchAlgorithm.FIBONACCI) {
      data.sort((a, b) => a - b);
    }

    switch (selectedAlgo) {
      case SortAlgorithm.BUBBLE: generator = bubbleSort(data); break;
      case SortAlgorithm.SELECTION: generator = selectionSort(data); break;
      case SortAlgorithm.INSERTION: generator = insertionSort(data); break;
      case SortAlgorithm.QUICK: generator = quickSort(data); break;
      case SortAlgorithm.HEAP: generator = heapSort(data); break;
      case SortAlgorithm.MERGE: generator = mergeSort(data); break;
      case SortAlgorithm.BUCKET: generator = bucketSort(data); break;
      case SearchAlgorithm.LINEAR: generator = linearSearch(data, searchTarget); break;
      case SearchAlgorithm.BINARY: generator = binarySearch(data, searchTarget); break;
      case SearchAlgorithm.FIBONACCI: generator = fibonacciSearch(data, searchTarget); break;
      case SearchAlgorithm.HASHING: generator = hashSearch(data, searchTarget); break;
      case GraphAlgorithm.BFS: generator = bfs(startNode, graphNodes, graphEdges); break;
      case GraphAlgorithm.DFS: generator = dfs(startNode, graphNodes, graphEdges); break;
      default: generator = bubbleSort(data);
    }

    const stepsArray: VizStep[] = [];
    const isGraphAlgo = selectedAlgo === GraphAlgorithm.BFS || selectedAlgo === GraphAlgorithm.DFS;
    const initialArray = (selectedAlgo === SearchAlgorithm.BINARY || selectedAlgo === SearchAlgorithm.FIBONACCI)
      ? [...data].sort((a, b) => a - b)
      : [...data];

    stepsArray.push({
      array: isGraphAlgo ? [] : initialArray,
      compareIndices: [],
      swapIndices: [],
      sortedIndices: [],
      description: isGraphAlgo
        ? `Ready to start ${selectedAlgo} — press ▶ to begin`
        : (selectedAlgo === SearchAlgorithm.BINARY || selectedAlgo === SearchAlgorithm.FIBONACCI)
          ? `Array sorted. Target: ${searchTarget}. Press ▶ to search.`
          : 'Press ▶ to start visualization',
      codeLine: 0,
      // Include initial graph state so the visualizer shows the graph on step 0
      ...(isGraphAlgo ? {
        graph: {
          nodes: graphNodes,
          edges: graphEdges,
          visitedNodes: [],
          currentNodes: [],
          path: [],
        }
      } : {}),
    });

    for (const step of generator) {
      stepsArray.push(step);
    }
    setSteps(stepsArray);
    setCurrentStepIndex(0);
  }, [selectedAlgo, array, searchTarget, graphNodes, graphEdges, startNode]);

  useEffect(() => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    generateSteps();
  }, [selectedAlgo, array, searchTarget, graphNodes, graphEdges, startNode, generateSteps]);

  useEffect(() => {
    if (algoType === AlgoType.GRAPH && graphNodes.length === 0) {
      setGraphNodes(DEFAULT_GRAPH_NODES);
      setGraphEdges(DEFAULT_GRAPH_EDGES);
      setStartNode(0);
    }
  }, [algoType, graphNodes.length]);

  // --- Playback ---
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isPlaying, speed, steps.length]);

  const handleSelectAlgo = (name: string, type: AlgoType) => {
    setSelectedAlgo(name as AlgorithmName);
    setAlgoType(type);
  };

  const currentStep = steps[currentStepIndex] || null;
  const displayArray = currentStep?.array ?? array;
  const maxValue = displayArray.length ? Math.max(...displayArray, 100) : 100;
  const accentColor = categoryColor[algoType];

  // Is done?
  const isDone = currentStepIndex === steps.length - 1 && steps.length > 1;

  return (
    <div className="flex min-h-screen overflow-hidden" style={{ background: 'var(--bg-primary)', fontFamily: 'Outfit, sans-serif' }}>
      <Sidebar currentAlgo={selectedAlgo} onSelectAlgo={handleSelectAlgo} selectedType={algoType} />

      <main className="flex-1 flex flex-col overflow-hidden h-screen">
        {/* Top Header Bar */}
        <header
          className="flex-shrink-0 flex items-center justify-between px-6 py-4 border-b"
          style={{ borderColor: 'rgba(255,255,255,0.05)', background: 'rgba(8,10,14,0.6)', backdropFilter: 'blur(16px)' }}
        >
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-white tracking-tight">{selectedAlgo}</h1>
                {/* Status badge */}
                <div
                  className="status-badge"
                  style={{
                    background: isDone ? 'rgba(163,230,53,0.12)' : isPlaying ? 'rgba(251,146,60,0.12)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${isDone ? 'rgba(163,230,53,0.25)' : isPlaying ? 'rgba(251,146,60,0.25)' : 'rgba(255,255,255,0.08)'}`,
                    color: isDone ? '#a3e635' : isPlaying ? '#fb923c' : '#64748b',
                  }}
                >
                  <div className="status-dot" style={{ background: isDone ? '#a3e635' : isPlaying ? '#fb923c' : '#475569', animation: isPlaying || isDone ? undefined : 'none' }} />
                  {isDone ? 'Done' : isPlaying ? 'Running' : 'Paused'}
                </div>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-medium">{algoType} Algorithm • Visualization Dashboard</p>
            </div>
          </div>

          {/* Right side: search target or algo type badge */}
          <div className="flex items-center gap-3">
            {algoType === AlgoType.SEARCHING && (
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl"
                style={{ background: 'rgba(251,146,60,0.08)', border: '1px solid rgba(251,146,60,0.2)' }}
              >
                <Target size={13} style={{ color: '#fb923c' }} />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Target</span>
                <input
                  type="number"
                  className="bg-transparent w-14 text-white font-mono text-sm font-bold focus:outline-none border-b"
                  style={{ borderColor: '#fb923c' }}
                  value={searchTarget}
                  onChange={(e) => setSearchTarget(parseInt(e.target.value) || 0)}
                />
              </div>
            )}
            <div
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl"
              style={{
                background: `${accentColor}12`,
                border: `1px solid ${accentColor}30`,
              }}
            >
              <Cpu size={12} style={{ color: accentColor }} />
              <span className="text-[11px] font-semibold" style={{ color: accentColor }}>{algoType}</span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto grid-bg" style={{ padding: '20px', display: 'grid', gridTemplateColumns: '1fr 300px', gap: '16px', gridTemplateRows: '1fr auto' }}>

          {/* LEFT: Visualizer */}
          <div className="flex flex-col gap-4" style={{ gridColumn: '1', gridRow: '1' }}>
            {/* Viz Card */}
            <div className="viz-card flex-1 flex flex-col" style={{ minHeight: '380px' }}>
              {/* Viz card header */}
              <div className="flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)', flexShrink: 0 }}>
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/60" />
                    <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                    <div className="w-3 h-3 rounded-full bg-green-500/60" />
                  </div>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">Execution Flow</h2>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <Activity size={12} style={{ color: accentColor }} />
                    <p
                      className="text-xs font-mono font-medium"
                      style={{ color: accentColor, maxWidth: '340px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {currentStep?.description || 'Initializing...'}
                    </p>
                  </div>
                  {/* Edit Graph button — only for graph algorithms */}
                  {algoType === AlgoType.GRAPH && (
                    <button
                      onClick={() => setShowGraphEditor(true)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all"
                      style={{
                        background: 'rgba(96,165,250,0.1)',
                        border: '1px solid rgba(96,165,250,0.3)',
                        color: '#60a5fa',
                      }}
                    >
                      <Edit3 size={12} /> Edit Graph
                    </button>
                  )}
                </div>
              </div>

              {/* The visualizer itself */}
              <div className="flex-1 overflow-hidden" style={{ minHeight: 0 }}>
                <Visualizer step={currentStep} maxValue={maxValue} algorithm={selectedAlgo} />
              </div>
            </div>

            {/* Controls */}
            <Controls
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onReset={() => { setIsPlaying(false); setCurrentStepIndex(0); }}
              onStepForward={() => setCurrentStepIndex(prev => Math.min(prev + 1, steps.length - 1))}
              onSpeedChange={setSpeed}
              onArrayInput={setArray}
              isPlaying={isPlaying}
              speed={speed}
              currentStep={currentStepIndex}
              totalSteps={steps.length}
            />
          </div>

          {/* Graph Editor Modal (portal, only mounted when open) */}
          {showGraphEditor && algoType === AlgoType.GRAPH && (
            <GraphEditorModal
              nodes={graphNodes}
              edges={graphEdges}
              onNodesChange={setGraphNodes}
              onEdgesChange={setGraphEdges}
              startNode={startNode}
              onStartNodeChange={setStartNode}
              onClose={() => setShowGraphEditor(false)}
            />
          )}

          {/* RIGHT COLUMN */}
          <div className="flex flex-col gap-4 overflow-y-auto" style={{ gridColumn: '2', gridRow: '1 / 3', maxHeight: '100%' }}>

            {/* Graph summary tile (only for graph algos) */}
            {algoType === AlgoType.GRAPH && (
              <button
                onClick={() => setShowGraphEditor(true)}
                className="w-full rounded-xl flex items-center gap-4 px-4 py-3 transition-all group text-left"
                style={{
                  background: 'rgba(96,165,250,0.06)',
                  border: '1px solid rgba(96,165,250,0.2)',
                }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.25)' }}>
                  <Edit3 size={16} style={{ color: '#60a5fa' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white">Edit Graph</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {graphNodes.length} nodes · {graphEdges.length} edges · Start: Node {startNode}
                  </p>
                </div>
                <div className="text-[11px] font-semibold px-2 py-1 rounded-lg transition-all"
                  style={{ background: 'rgba(96,165,250,0.1)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.25)' }}>
                  Open →
                </div>
              </button>
            )}

            {/* Algorithm Info Panel */}
            <AlgoInfoPanel algorithm={selectedAlgo} />

            {/* Stats Card */}
            <div style={{ height: '240px', flexShrink: 0 }}>
              <StatsCard algorithm={selectedAlgo} />
            </div>

            {/* Code Panel */}
            <div
              className="rounded-xl flex flex-col overflow-hidden"
              style={{
                background: 'rgba(8, 10, 14, 0.95)',
                border: '1px solid rgba(255,255,255,0.07)',
                maxHeight: '280px',
              }}
            >
              <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)', flexShrink: 0 }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(251,146,60,0.12)', border: '1px solid rgba(251,146,60,0.2)' }}>
                  <Code2 size={13} style={{ color: '#fb923c' }} />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Pseudocode</h3>
                {currentStep?.codeLine !== undefined && (
                  <span className="ml-auto text-[10px] font-mono text-slate-600">
                    line {currentStep.codeLine + 1}
                  </span>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-3">
                {(ALGORITHM_CODE[selectedAlgo] ?? []).map((line, idx) => (
                  <div
                    key={idx}
                    className={`code-line ${currentStep?.codeLine === idx ? 'code-line-active' : ''}`}
                  >
                    <span className="select-none mr-4 text-slate-700 text-[10px]">{String(idx + 1).padStart(2, '0')}</span>
                    <span style={{ fontFamily: 'JetBrains Mono, monospace' }}>{line}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;