import { VizStep, GraphNode, GraphEdge } from '../types';

// Helper to create a deep copy and return a step object
const createStep = (
  array: number[],
  compareIndices: number[] = [],
  swapIndices: number[] = [],
  sortedIndices: number[] = [],
  description: string = '',
  highlightIndex?: number,
  codeLine?: number,
  graph?: {
    nodes: GraphNode[];
    edges: GraphEdge[];
    visitedNodes?: number[];
    currentNodes?: number[];
    path?: number[];
  }
): VizStep => ({
  array: [...array],
  compareIndices,
  swapIndices,
  sortedIndices,
  description,
  highlightIndex,
  codeLine,
  graph: graph ? {
    nodes: graph.nodes.map(n => ({ ...n })),
    edges: graph.edges.map(e => ({ ...e })),
    visitedNodes: graph.visitedNodes ? [...graph.visitedNodes] : undefined,
    currentNodes: graph.currentNodes ? [...graph.currentNodes] : undefined,
    path: graph.path ? [...graph.path] : undefined,
  } : undefined
});

// --- Sorting Algorithms ---

export function* bubbleSort(array: number[]): Generator<VizStep> {
  let arr = [...array];
  let n = arr.length;
  let sortedIndices: number[] = [];

  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      yield createStep(arr, [j, j + 1], [], sortedIndices, `Comparing ${arr[j]} and ${arr[j + 1]}`, undefined, 2);

      if (arr[j] > arr[j + 1]) {
        yield createStep(arr, [j, j + 1], [j, j + 1], sortedIndices, `Swapping ${arr[j]} and ${arr[j + 1]}`, undefined, 3);
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        yield createStep(arr, [], [j, j + 1], sortedIndices, `Swapped`, undefined, 3);
      }
    }
    sortedIndices.push(n - i - 1);
  }
  sortedIndices.push(0);
  yield createStep(arr, [], [], sortedIndices, 'Sorting Complete', undefined, 4);
}

export function* selectionSort(array: number[]): Generator<VizStep> {
  let arr = [...array];
  let n = arr.length;
  let sortedIndices: number[] = [];

  for (let i = 0; i < n; i++) {
    let minIdx = i;
    yield createStep(arr, [i], [], sortedIndices, `Starting selection pass from index ${i}`, minIdx, 1);

    for (let j = i + 1; j < n; j++) {
      yield createStep(arr, [j, minIdx], [], sortedIndices, `Comparing ${arr[j]} with current minimum ${arr[minIdx]}`, minIdx, 3);
      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        yield createStep(arr, [j], [], sortedIndices, `Found new minimum: ${arr[minIdx]}`, minIdx, 3);
      }
    }

    if (minIdx !== i) {
      yield createStep(arr, [i, minIdx], [i, minIdx], sortedIndices, `Swapping minimum ${arr[minIdx]} to position ${i}`, minIdx, 4);
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
    }
    sortedIndices.push(i);
  }
  yield createStep(arr, [], [], sortedIndices, 'Sorting Complete', undefined, 5);
}

export function* insertionSort(array: number[]): Generator<VizStep> {
  let arr = [...array];
  let sortedIndices: number[] = []; // Insertion sort builds sorted array at start, but visualizing it differently is common. 
  // We'll mark the processed part as "sorted" conceptually.

  for (let i = 1; i < arr.length; i++) {
    let key = arr[i];
    let j = i - 1;
    
    yield createStep(arr, [i], [], Array.from({length: i}, (_, k) => k), `Selecting key ${key} at index ${i}`, i, 1);

    while (j >= 0 && arr[j] > key) {
      yield createStep(arr, [j, j + 1], [], Array.from({length: i}, (_, k) => k), `Comparing ${arr[j]} > ${key}`, i, 2);
      
      arr[j + 1] = arr[j];
      yield createStep(arr, [], [j, j + 1], Array.from({length: i}, (_, k) => k), `Moving ${arr[j]} forward`, i, 3);
      j = j - 1;
    }
    arr[j + 1] = key;
    yield createStep(arr, [], [j + 1], Array.from({length: i + 1}, (_, k) => k), `Inserted ${key} at position ${j + 1}`, undefined, 4);
  }
  
  yield createStep(arr, [], [], Array.from({length: arr.length}, (_, k) => k), 'Sorting Complete', undefined, 5);
}

export function* quickSort(array: number[]): Generator<VizStep> {
    let arr = [...array];
    yield* quickSortRecursive(arr, 0, arr.length - 1);
    yield createStep(arr, [], [], Array.from({length: arr.length}, (_, k) => k), 'Sorting Complete', undefined, 5);
}

function* quickSortRecursive(arr: number[], low: number, high: number): Generator<VizStep> {
    if (low < high) {
        // partition index
        let pi = yield* partition(arr, low, high);

        yield* quickSortRecursive(arr, low, pi - 1);
        yield* quickSortRecursive(arr, pi + 1, high);
    } else if (low === high) {
        // Single element is effectively sorted relative to itself
         yield createStep(arr, [], [], [low], `Index ${low} is sorted position`, undefined, 1);
    }
}

function* partition(arr: number[], low: number, high: number): Generator<VizStep> {
    let pivot = arr[high];
    let i = (low - 1);

    yield createStep(arr, [], [], [], `Partitioning range [${low}, ${high}] with pivot ${pivot}`, high, 2);

    for (let j = low; j < high; j++) {
        yield createStep(arr, [j, high], [], [], `Comparing ${arr[j]} with pivot ${pivot}`, high, 3);
        
        if (arr[j] < pivot) {
            i++;
            yield createStep(arr, [i, j], [i, j], [], `Swapping ${arr[i]} and ${arr[j]}`, high, 3);
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
    yield createStep(arr, [i + 1, high], [i + 1, high], [], `Placing pivot ${pivot} at correct position ${i + 1}`, high, 4);
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    
    // We assume the pivot is now in its final sorted place
    return i + 1;
}

// --- Heap Sort ---
function* heapify(arr: number[], n: number, i: number, sortedIndices: number[]): Generator<VizStep> {
  let largest = i;
  const left = 2 * i + 1;
  const right = 2 * i + 2;

  if (left < n) {
    yield createStep(arr, [left, largest], [], sortedIndices, `Comparing left child ${arr[left]} with root ${arr[largest]}`, largest, 0);
    if (arr[left] > arr[largest]) largest = left;
  }
  if (right < n) {
    yield createStep(arr, [right, largest], [], sortedIndices, `Comparing right child ${arr[right]} with max ${arr[largest]}`, largest, 0);
    if (arr[right] > arr[largest]) largest = right;
  }
  if (largest !== i) {
    yield createStep(arr, [i, largest], [i, largest], sortedIndices, `Swapping ${arr[i]} and ${arr[largest]}`, largest, 0);
    [arr[i], arr[largest]] = [arr[largest], arr[i]];
    yield* heapify(arr, n, largest, sortedIndices);
  }
}

export function* heapSort(array: number[]): Generator<VizStep> {
  const arr = [...array];
  const n = arr.length;
  let sortedIndices: number[] = [];

  // Build max heap (code line 0)
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    yield* heapify(arr, n, i, sortedIndices);
  }

  // Extract elements one by one (code lines 1–3)
  for (let i = n - 1; i > 0; i--) {
    yield createStep(arr, [0, i], [0, i], sortedIndices, `Swap root ${arr[0]} with ${arr[i]}`, 0, 2);
    [arr[0], arr[i]] = [arr[i], arr[0]];
    sortedIndices.push(i);
    yield createStep(arr, [], [], [...sortedIndices], `Heapify root`, undefined, 3);
    yield* heapify(arr, i, 0, sortedIndices);
  }
  sortedIndices.push(0);
  yield createStep(arr, [], [], Array.from({ length: n }, (_, k) => k), 'Sorting Complete', undefined, 4);
}

// --- Merge Sort ---
function* merge(
  arr: number[],
  lo: number,
  mid: number,
  hi: number,
  sortedIndices: number[]
): Generator<VizStep> {
  const left = arr.slice(lo, mid + 1);
  const right = arr.slice(mid + 1, hi + 1);
  let i = 0,
    j = 0,
    k = lo;

  while (i < left.length && j < right.length) {
    const leftIdx = lo + i;
    const rightIdx = mid + 1 + j;
    yield createStep(
      arr,
      [leftIdx, rightIdx],
      [],
      sortedIndices,
      `Comparing ${left[i]} and ${right[j]} in merge`,
      undefined,
      2
    );
    if (left[i] <= right[j]) {
      arr[k] = left[i];
      yield createStep(arr, [], [k], sortedIndices, `Placing ${left[i]} at index ${k}`, undefined, 3);
      i++;
    } else {
      arr[k] = right[j];
      yield createStep(arr, [], [k], sortedIndices, `Placing ${right[j]} at index ${k}`, undefined, 3);
      j++;
    }
    k++;
  }
  while (i < left.length) {
    arr[k] = left[i];
    yield createStep(arr, [], [k], sortedIndices, `Copying ${left[i]} to index ${k}`, undefined, 4);
    i++;
    k++;
  }
  while (j < right.length) {
    arr[k] = right[j];
    yield createStep(arr, [], [k], sortedIndices, `Copying ${right[j]} to index ${k}`, undefined, 4);
    j++;
    k++;
  }
  const mergedSorted = Array.from({ length: hi - lo + 1 }, (_, idx) => lo + idx);
  yield createStep(arr, [], [], [...sortedIndices, ...mergedSorted], `Merged [${lo}, ${hi}]`, undefined, 5);
}

function* mergeSortRecursive(
  arr: number[],
  lo: number,
  hi: number,
  sortedIndices: number[]
): Generator<VizStep> {
  if (lo >= hi) {
    if (lo === hi) {
      yield createStep(arr, [], [], [...sortedIndices, lo], `Single element at ${lo}`, undefined, 1);
    }
    return;
  }
  const mid = Math.floor((lo + hi) / 2);
  yield createStep(arr, [], [], sortedIndices, `Split [${lo}, ${hi}] at mid ${mid}`, undefined, 0);
  yield* mergeSortRecursive(arr, lo, mid, sortedIndices);
  yield* mergeSortRecursive(arr, mid + 1, hi, sortedIndices);
  yield* merge(arr, lo, mid, hi, sortedIndices);
}

export function* mergeSort(array: number[]): Generator<VizStep> {
  const arr = [...array];
  yield* mergeSortRecursive(arr, 0, arr.length - 1, []);
  yield createStep(arr, [], [], Array.from({ length: arr.length }, (_, k) => k), 'Sorting Complete', undefined, 6);
}

// --- Bucket Sort ---
const BUCKET_COUNT = 5;

export function* bucketSort(array: number[]): Generator<VizStep> {
  const arr = [...array];
  const n = arr.length;
  if (n === 0) {
    yield createStep([], [], [], [], 'Empty array', undefined, 0);
    return;
  }
  const minVal = Math.min(...arr);
  const maxVal = Math.max(...arr);
  const range = maxVal - minVal || 1;
  const buckets: number[][] = Array.from({ length: BUCKET_COUNT }, () => []);

  yield createStep(arr, [], [], [], `Distributing into ${BUCKET_COUNT} buckets`, undefined, 0);
  for (let i = 0; i < n; i++) {
    const bucketIdx = Math.min(Math.floor(((arr[i] - minVal) / range) * BUCKET_COUNT), BUCKET_COUNT - 1);
    buckets[bucketIdx].push(arr[i]);
    yield createStep(arr, [i], [], [], `Placing ${arr[i]} in bucket ${bucketIdx}`, i, 1);
  }

  const concatenated = buckets.flat();
  for (let i = 0; i < n; i++) arr[i] = concatenated[i];
  yield createStep(arr, [], [], [], 'Buckets concatenated; sorting each bucket', undefined, 2);

  let sortedCount = 0;
  for (let b = 0; b < BUCKET_COUNT; b++) {
    const start = sortedCount;
    const len = buckets[b].length;
    if (len === 0) continue;
    yield createStep(arr, [], [], Array.from({ length: start }, (_, k) => k), `Sorting bucket ${b} [${start}, ${start + len - 1}]`, undefined, 3);
    for (let i = start + 1; i < start + len; i++) {
      const key = arr[i];
      let j = i - 1;
      yield createStep(arr, [i], [], Array.from({ length: start }, (_, k) => k), `Insertion: key ${key} at ${i}`, i, 3);
      while (j >= start && arr[j] > key) {
        yield createStep(arr, [j, j + 1], [], Array.from({ length: start }, (_, k) => k), `Comparing ${arr[j]} > ${key}`, i, 4);
        arr[j + 1] = arr[j];
        yield createStep(arr, [], [j, j + 1], Array.from({ length: start }, (_, k) => k), `Shift ${arr[j]} right`, i, 4);
        j--;
      }
      arr[j + 1] = key;
      yield createStep(arr, [], [j + 1], Array.from({ length: i - start + 1 }, (_, k) => start + k), `Inserted ${key} at ${j + 1}`, undefined, 5);
    }
    sortedCount += len;
  }
  yield createStep(arr, [], [], Array.from({ length: n }, (_, k) => k), 'Sorting Complete', undefined, 6);
}

// --- Searching Algorithms ---

export function* linearSearch(array: number[], target: number): Generator<VizStep> {
  let arr = [...array];
  for (let i = 0; i < arr.length; i++) {
    yield createStep(arr, [i], [], [], `Checking index ${i}: Is ${arr[i]} == ${target}?`, i, 1);
    if (arr[i] === target) {
      yield createStep(arr, [], [], [i], `Found ${target} at index ${i}!`, i, 2);
      return;
    }
  }
  yield createStep(arr, [], [], [], `Target ${target} not found.`, undefined, 3);
}

export function* binarySearch(array: number[], target: number): Generator<VizStep> {
  const arr = [...array].sort((a, b) => a - b); // Must be sorted

  if (arr.length === 0) {
    yield createStep([], [], [], [], `Empty array — cannot search.`, undefined, 5);
    return;
  }

  let leftIdx = 0;
  let rightIdx = arr.length - 1;

  while (leftIdx <= rightIdx) {
    const mid = Math.floor((leftIdx + rightIdx) / 2);
    yield createStep(arr, [leftIdx, rightIdx], [], [], `Range: [${leftIdx}, ${rightIdx}], Mid: ${mid}`, mid, 1);
    
    yield createStep(arr, [mid], [], [], `Checking Mid ${arr[mid]} vs Target ${target}`, mid, 2);

    if (arr[mid] === target) {
      yield createStep(arr, [], [], [mid], `Found ${target} at index ${mid}!`, mid, 3);
      return;
    }

    if (arr[mid] < target) {
      yield createStep(arr, [], [], [], `Target is larger, moving Right`, mid, 4);
      leftIdx = mid + 1;
    } else {
      yield createStep(arr, [], [], [], `Target is smaller, moving Left`, mid, 5);
      rightIdx = mid - 1;
    }
  }
  yield createStep(arr, [], [], [], `Target ${target} not found.`, undefined, 5);
}

// --- Fibonacci Search ---
function getFibonacciNumbers(n: number): number[] {
  const fib = [0, 1];
  while (fib[fib.length - 1] < n) {
    fib.push(fib[fib.length - 1] + fib[fib.length - 2]);
  }
  return fib;
}

export function* fibonacciSearch(array: number[], target: number): Generator<VizStep> {
  const arr = [...array].sort((a, b) => a - b); // Must be sorted
  
  if (arr.length === 0) {
    yield createStep([], [], [], [], `Empty array — cannot search.`, undefined, 0);
    return;
  }

  const fib = getFibonacciNumbers(arr.length);
  let fibM = fib.length - 1; // Index of largest Fibonacci number <= n
  let offset = -1;

  yield createStep(arr, [], [], [], `Fibonacci sequence: ${fib.slice(0, fibM + 1).join(', ')}`, undefined, 1);

  while (fibM > 1) {
    const i = Math.min(offset + fib[fibM - 2], arr.length - 1);
    
    yield createStep(arr, [i], [], [], `Comparing arr[${i}] = ${arr[i]} with target ${target}`, i, 2);

    if (arr[i] < target) {
      fibM = fibM - 1;
      offset = i;
      yield createStep(arr, [], [], [], `Target is larger, move right (fibM=${fibM}, offset=${offset})`, i, 3);
    } else if (arr[i] > target) {
      fibM = fibM - 2;
      yield createStep(arr, [], [], [], `Target is smaller, move left (fibM=${fibM})`, i, 4);
    } else {
      yield createStep(arr, [], [], [i], `Found ${target} at index ${i}!`, i, 5);
      return;
    }
  }

  if (fibM === 1 && arr[offset + 1] === target) {
    yield createStep(arr, [], [], [offset + 1], `Found ${target} at index ${offset + 1}!`, offset + 1, 6);
    return;
  }

  yield createStep(arr, [], [], [], `Target ${target} not found.`, undefined, 7);
}

// --- Hash Search ---
function hashFunction(value: number, tableSize: number): number {
  return value % tableSize;
}

export function* hashSearch(array: number[], target: number): Generator<VizStep> {
  const arr = [...array];
  const tableSize = Math.max(11, Math.ceil(arr.length * 1.3)); // Use prime number for better distribution
  const hashTable: (number | null)[] = new Array(tableSize).fill(null);
  const originalIndices: (number | null)[] = new Array(tableSize).fill(null);

  yield createStep(arr, [], [], [], `Creating hash table of size ${tableSize}`, undefined, 0);

  // Insert elements into hash table (linear probing for collisions)
  for (let i = 0; i < arr.length; i++) {
    let hash = hashFunction(arr[i], tableSize);
    let probeCount = 0;
    
    while (hashTable[hash] !== null && probeCount < tableSize) {
      yield createStep(arr, [i], [], [], `Collision at index ${hash}, probing...`, i, 1);
      hash = (hash + 1) % tableSize;
      probeCount++;
    }
    
    if (probeCount < tableSize) {
      hashTable[hash] = arr[i];
      originalIndices[hash] = i;
      yield createStep(arr, [i], [], [], `Inserted ${arr[i]} at hash index ${hash}`, i, 2);
    }
  }

  // Search for target
  let hash = hashFunction(target, tableSize);
  let probeCount = 0;
  
  yield createStep(arr, [], [], [], `Searching for ${target}, hash = ${hash}`, undefined, 3);

  while (probeCount < tableSize) {
    if (hashTable[hash] === null) {
      yield createStep(arr, [], [], [], `Empty slot at ${hash}, target not found`, undefined, 4);
      break;
    }
    
    const originalIdx = originalIndices[hash];
    yield createStep(arr, [originalIdx!], [], [], `Checking hash[${hash}] = ${hashTable[hash]} vs target ${target}`, originalIdx!, 4);
    
    if (hashTable[hash] === target) {
      yield createStep(arr, [], [], [originalIdx!], `Found ${target} at original index ${originalIdx}!`, originalIdx!, 5);
      return;
    }
    
    hash = (hash + 1) % tableSize;
    probeCount++;
    yield createStep(arr, [], [], [], `Probing next slot (hash=${hash})`, undefined, 4);
  }

  yield createStep(arr, [], [], [], `Target ${target} not found in hash table.`, undefined, 6);
}

// --- Graph Algorithms ---

export function* bfs(startNode: number = 0, nodes: GraphNode[] = [], edges: GraphEdge[] = []): Generator<VizStep> {
  if (nodes.length === 0) {
    yield createStep([], [], [], [], `No nodes in graph. Please add nodes first.`, undefined, 0);
    return;
  }
  
  if (!nodes.some(n => n.id === startNode)) {
    yield createStep([], [], [], [], `Start node ${startNode} not found in graph.`, undefined, 0);
    return;
  }
  const visited: number[] = [];
  const queue: number[] = [startNode];
  const adjacencyList: Map<number, number[]> = new Map();
  
  // Build adjacency list
  nodes.forEach(n => adjacencyList.set(n.id, []));
  edges.forEach(e => {
    adjacencyList.get(e.from)!.push(e.to);
    adjacencyList.get(e.to)!.push(e.from); // Undirected graph
  });

  yield createStep([], [], [], [], `Starting BFS from node ${startNode}`, undefined, 0, {
    nodes,
    edges,
    visitedNodes: [],
    currentNodes: [startNode],
    path: [startNode],
  });

  while (queue.length > 0) {
    const current = queue.shift()!;
    
    if (visited.includes(current)) continue;
    
    visited.push(current);
    
    yield createStep([], [], [], [], `Visiting node ${current}`, undefined, 1, {
      nodes,
      edges,
      visitedNodes: [...visited],
      currentNodes: [current],
      path: [...visited],
    });

    const neighbors = adjacencyList.get(current) || [];
    const unvisitedNeighbors = neighbors.filter(n => !visited.includes(n) && !queue.includes(n));
    
    for (const neighbor of unvisitedNeighbors) {
      queue.push(neighbor);
      yield createStep([], [], [], [], `Adding neighbor ${neighbor} to queue`, undefined, 2, {
        nodes,
        edges,
        visitedNodes: [...visited],
        currentNodes: [neighbor, ...queue],
        path: [...visited],
      });
    }

    yield createStep([], [], [], [], `Queue: [${queue.join(', ')}]`, undefined, 3, {
      nodes,
      edges,
      visitedNodes: [...visited],
      currentNodes: queue.length > 0 ? [queue[0]] : [],
      path: [...visited],
    });
  }

  yield createStep([], [], [], [], `BFS Complete. Visited: [${visited.join(', ')}]`, undefined, 4, {
    nodes,
    edges,
    visitedNodes: visited,
    currentNodes: [],
    path: visited,
  });
}

export function* dfs(startNode: number = 0, nodes: GraphNode[] = [], edges: GraphEdge[] = []): Generator<VizStep> {
  if (nodes.length === 0) {
    yield createStep([], [], [], [], `No nodes in graph. Please add nodes first.`, undefined, 0);
    return;
  }
  
  if (!nodes.some(n => n.id === startNode)) {
    yield createStep([], [], [], [], `Start node ${startNode} not found in graph.`, undefined, 0);
    return;
  }
  const visited: number[] = [];
  const stack: number[] = [startNode];
  const adjacencyList: Map<number, number[]> = new Map();
  
  // Build adjacency list
  nodes.forEach(n => adjacencyList.set(n.id, []));
  edges.forEach(e => {
    adjacencyList.get(e.from)!.push(e.to);
    adjacencyList.get(e.to)!.push(e.from); // Undirected graph
  });

  yield createStep([], [], [], [], `Starting DFS from node ${startNode}`, undefined, 0, {
    nodes,
    edges,
    visitedNodes: [],
    currentNodes: [startNode],
    path: [startNode],
  });

  while (stack.length > 0) {
    const current = stack.pop()!;
    
    if (visited.includes(current)) continue;
    
    visited.push(current);
    
    yield createStep([], [], [], [], `Visiting node ${current}`, undefined, 1, {
      nodes,
      edges,
      visitedNodes: [...visited],
      currentNodes: [current],
      path: [...visited],
    });

    const neighbors = adjacencyList.get(current) || [];
    const unvisitedNeighbors = neighbors.filter(n => !visited.includes(n));
    
    // Push neighbors in reverse order to maintain left-to-right traversal
    for (let i = unvisitedNeighbors.length - 1; i >= 0; i--) {
      const neighbor = unvisitedNeighbors[i];
      stack.push(neighbor);
      yield createStep([], [], [], [], `Pushing neighbor ${neighbor} to stack`, undefined, 2, {
        nodes,
        edges,
        visitedNodes: [...visited],
        currentNodes: [neighbor, ...stack],
        path: [...visited],
      });
    }

    yield createStep([], [], [], [], `Stack: [${stack.join(', ')}]`, undefined, 3, {
      nodes,
      edges,
      visitedNodes: [...visited],
      currentNodes: stack.length > 0 ? [stack[stack.length - 1]] : [],
      path: [...visited],
    });
  }

  yield createStep([], [], [], [], `DFS Complete. Visited: [${visited.join(', ')}]`, undefined, 4, {
    nodes,
    edges,
    visitedNodes: visited,
    currentNodes: [],
    path: visited,
  });
}
