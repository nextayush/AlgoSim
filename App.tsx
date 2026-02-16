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
import GraphEditor from './components/GraphEditor';
import { 
    bubbleSort, 
    selectionSort, 
    insertionSort, 
    quickSort, 
    heapSort,
    mergeSort,
    bucketSort,
    linearSearch, 
    binarySearch,
    fibonacciSearch,
    hashSearch,
    bfs,
    dfs
} from './services/algorithms';
import { ALGORITHM_CODE } from './services/algorithmCode';
import { Code2 } from 'lucide-react';

const INITIAL_ARRAY = [45, 12, 89, 33, 27, 68, 91, 15, 70, 56, 38, 42];

const DEFAULT_GRAPH_NODES: GraphNode[] = [
  { id: 0, value: 0, x: 200, y: 50 },
  { id: 1, value: 1, x: 100, y: 150 },
  { id: 2, value: 2, x: 300, y: 150 },
  { id: 3, value: 3, x: 50, y: 250 },
  { id: 4, value: 4, x: 150, y: 250 },
  { id: 5, value: 5, x: 250, y: 250 },
  { id: 6, value: 6, x: 350, y: 250 },
];

const DEFAULT_GRAPH_EDGES: GraphEdge[] = [
  { from: 0, to: 1 },
  { from: 0, to: 2 },
  { from: 1, to: 3 },
  { from: 1, to: 4 },
  { from: 2, to: 5 },
  { from: 2, to: 6 },
];

const App: React.FC = () => {
  // --- State ---
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmName>(SortAlgorithm.BUBBLE);
  const [algoType, setAlgoType] = useState<AlgoType>(AlgoType.SORTING);
  const [array, setArray] = useState<number[]>(INITIAL_ARRAY);
  const [graphNodes, setGraphNodes] = useState<GraphNode[]>(DEFAULT_GRAPH_NODES);
  const [graphEdges, setGraphEdges] = useState<GraphEdge[]>(DEFAULT_GRAPH_EDGES);
  const [startNode, setStartNode] = useState<number>(0);
  const [steps, setSteps] = useState<VizStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(500); // ms delay (lower is faster)
  const [searchTarget, setSearchTarget] = useState<number>(68); // For searching algos

  const timerRef = useRef<number | null>(null);

  // --- Algorithm Generation ---
  const generateSteps = useCallback(() => {
    let generator: Generator<VizStep>;
    let data = [...array];
    
    // For Binary Search and Fibonacci Search, we must sort first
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
    
    if (isGraphAlgo) {
        stepsArray.push({
            array: [],
            compareIndices: [],
            swapIndices: [],
            sortedIndices: [],
            description: `Ready to start ${selectedAlgo}`,
            codeLine: 0,
        });
    } else {
        stepsArray.push({
            array: initialArray,
            compareIndices: [],
            swapIndices: [],
            sortedIndices: [],
            description: (selectedAlgo === SearchAlgorithm.BINARY || selectedAlgo === SearchAlgorithm.FIBONACCI) 
                ? `Sorted array. Target: ${searchTarget}. Press Play to search.` 
                : "Ready to start",
            codeLine: 0,
        });
    }

    for (const step of generator) {
        stepsArray.push(step);
    }
    setSteps(stepsArray);
    setCurrentStepIndex(0);
  }, [selectedAlgo, array, searchTarget, graphNodes, graphEdges, startNode]);

  // Re-generate steps when dependencies change
  useEffect(() => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    generateSteps();
  }, [selectedAlgo, array, searchTarget, graphNodes, graphEdges, startNode, generateSteps]);

  // Initialize graph when switching to graph algorithms
  useEffect(() => {
    if (algoType === AlgoType.GRAPH && graphNodes.length === 0) {
      setGraphNodes(DEFAULT_GRAPH_NODES);
      setGraphEdges(DEFAULT_GRAPH_EDGES);
      setStartNode(0);
    }
  }, [algoType, graphNodes.length]);

  // --- Playback Control ---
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


  // --- Handlers ---
  const handleSelectAlgo = (name: string, type: AlgoType) => {
    setSelectedAlgo(name as AlgorithmName);
    setAlgoType(type);
  };

  const currentStep = steps[currentStepIndex] || null;
  const displayArray = currentStep?.array ?? array;
  const maxValue = displayArray.length ? Math.max(...displayArray, 100) : 100;

  return (
    <div className="flex bg-[#0f1012] min-h-screen text-slate-200 font-sans overflow-hidden">
      <Sidebar 
        currentAlgo={selectedAlgo} 
        onSelectAlgo={handleSelectAlgo} 
        selectedType={algoType}
      />

      <main className="flex-1 p-4 md:p-8 flex flex-col gap-6 overflow-y-auto h-screen">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h1 className="text-3xl font-bold text-white tracking-tight uppercase">{selectedAlgo}</h1>
                <p className="text-slate-400 text-sm mt-1">Visualization & Analysis Dashboard</p>
            </div>
            
            <div className="flex gap-4">
                {algoType === AlgoType.SEARCHING && (
                     <div className="flex items-center gap-2 bg-[#1e2024] px-4 py-2 rounded-lg border border-slate-800">
                        <span className="text-xs font-semibold text-slate-500 uppercase">Target</span>
                        <input 
                            type="number" 
                            className="bg-transparent w-16 text-white font-mono focus:outline-none border-b border-orange-400"
                            value={searchTarget}
                            onChange={(e) => setSearchTarget(parseInt(e.target.value) || 0)}
                        />
                     </div>
                )}
            </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
            
            {/* Visualizer (Left - Large) */}
            <div className="lg:col-span-8 flex flex-col gap-6">
                <div className="bg-[#1e2024] rounded-2xl border border-slate-800 p-1 flex-1 shadow-2xl relative overflow-hidden flex flex-col min-h-[400px]">
                    <div className="absolute top-4 left-6 z-10">
                        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-1">Execution Flow</h2>
                        <p className="text-xs text-lime-400 font-mono">
                            {currentStep?.description || "Initializing..."}
                        </p>
                    </div>
                    
                    <div className="flex-1 p-6 mt-6">
                        <Visualizer step={currentStep} maxValue={maxValue} algorithm={selectedAlgo} />
                    </div>
                </div>

                <Controls 
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onReset={() => {
                        setIsPlaying(false);
                        setCurrentStepIndex(0);
                    }}
                    onStepForward={() => setCurrentStepIndex(prev => Math.min(prev + 1, steps.length - 1))}
                    onSpeedChange={setSpeed}
                    onArrayInput={setArray}
                    isPlaying={isPlaying}
                    speed={speed}
                />
            </div>

            {/* Right Column (Stats & AI) */}
            <div className="lg:col-span-4 flex flex-col gap-6">
                
                {/* Graph Editor for Graph Algorithms */}
                {algoType === AlgoType.GRAPH && (
                    <GraphEditor
                        nodes={graphNodes}
                        edges={graphEdges}
                        onNodesChange={setGraphNodes}
                        onEdgesChange={setGraphEdges}
                        startNode={startNode}
                        onStartNodeChange={setStartNode}
                    />
                )}
                
                {/* Stats Card */}
                <div className="h-64">
                    <StatsCard algorithm={selectedAlgo} />
                </div>

                 {/* Algorithm Code Card */}
                 <div className="flex-1 bg-[#1e2024] border border-slate-800 rounded-xl p-5 flex flex-col gap-4 max-h-[300px]">
                    <div className="flex items-center gap-2 text-orange-400 mb-2">
                        <Code2 size={18} />
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-white">Logic Explanation</h3>
                    </div>
                    <div className="bg-slate-900/50 rounded-lg p-4 text-xs font-mono overflow-y-auto border border-slate-800/50">
                        {(ALGORITHM_CODE[selectedAlgo] ?? []).map((line, idx) => (
                          <div
                            key={idx}
                            className={`py-0.5 px-2 -mx-2 rounded ${currentStep?.codeLine === idx ? 'bg-lime-500/20 text-lime-300 border-l-2 border-lime-400' : 'text-slate-400'}`}
                          >
                            <span className="select-none text-slate-500 w-5 inline-block">{idx + 1}</span>
                            {line}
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