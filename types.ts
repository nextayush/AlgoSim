export enum AlgoType {
  SORTING = 'SORTING',
  SEARCHING = 'SEARCHING',
  GRAPH = 'GRAPH',
}

export enum SortAlgorithm {
  BUBBLE = 'Bubble Sort',
  SELECTION = 'Selection Sort',
  INSERTION = 'Insertion Sort',
  QUICK = 'Quick Sort',
  HEAP = 'Heap Sort',
  MERGE = 'Merge Sort',
  BUCKET = 'Bucket Sort',
}

export enum SearchAlgorithm {
  LINEAR = 'Linear Search',
  BINARY = 'Binary Search',
  FIBONACCI = 'Fibonacci Search',
  HASHING = 'Hash Search',
}

export enum GraphAlgorithm {
  BFS = 'Breadth-First Search',
  DFS = 'Depth-First Search',
}

export type AlgorithmName = SortAlgorithm | SearchAlgorithm | GraphAlgorithm;

// Graph node representation
export interface GraphNode {
  id: number;
  value: number;
  x?: number; // Position for visualization
  y?: number;
}

// Graph edge representation
export interface GraphEdge {
  from: number;
  to: number;
}

// Represents the state of the array at a specific step
export interface VizStep {
  array: number[];
  compareIndices: number[]; // Indices currently being compared (often yellow)
  swapIndices: number[]; // Indices currently being swapped (often red/green)
  sortedIndices: number[]; // Indices that are finalized (green)
  highlightIndex?: number; // Specific index to highlight (e.g. pivot or search target)
  description: string;
  codeLine?: number; // Line index in algorithm source for highlighting
  // Graph-specific fields
  graph?: {
    nodes: GraphNode[];
    edges: GraphEdge[];
    visitedNodes?: number[]; // Node IDs that have been visited
    currentNodes?: number[]; // Node IDs currently being processed (e.g., queue front for BFS)
    path?: number[]; // Path from start to current node
  };
}

export interface ComplexityData {
  name: string;
  best: string;
  average: string;
  worst: string;
  space: string;
}
