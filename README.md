<div align="center">

# ⚙️ AlgoSim — Algorithm Simulator & Visualizer

**An interactive, real-time algorithm visualization dashboard built with React 19, TypeScript, and Vite.**

Explore **13 algorithms** across Sorting, Searching, and Graph Traversal — with step-by-step animation, live pseudocode highlighting, complexity analysis charts, an interactive graph editor, and optional AI-powered explanations via Google Gemini.

[![MIT License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?logo=vite&logoColor=white)](https://vite.dev)

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Supported Algorithms](#-supported-algorithms)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Usage Guide](#-usage-guide)
- [Architecture](#-architecture)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🔭 Overview

**AlgoSim** is an educational tool designed to help students and developers understand how algorithms work under the hood. Rather than reading static textbook descriptions, users can **watch algorithms execute in real time**, observing each comparison, swap, traversal step, and state change as it happens.

The application provides three categories of algorithm visualizations:

| Category   | Algorithms                                                                        | Visualization       |
|------------|-----------------------------------------------------------------------------------|----------------------|
| Sorting    | Bubble, Selection, Insertion, Quick, Heap, Merge, Bucket                          | Bar chart & Heap tree|
| Searching  | Linear, Binary, Fibonacci, Hash                                                  | Bar chart            |
| Graph      | Breadth-First Search (BFS), Depth-First Search (DFS)                              | Interactive node graph|

Each algorithm is implemented as a **JavaScript generator function**, yielding detailed step objects that drive the visualization — making the execution fully replayable, pausable, and steppable.

---

## ✨ Features

### 🎞️ Step-by-Step Animation
- **Play / Pause / Reset** controls for automatic playback.
- **Step Forward** button to manually advance one step at a time.
- **Adjustable Speed** slider (50 ms – 1000 ms delay) to slow down or speed up the animation.

### 📊 Multiple Visualization Modes
- **Bar Chart View** — Sorting and searching algorithms rendered as animated bar charts with color-coded states:
  - 🟠 **Orange** — Elements being compared
  - 🔴 **Red** — Elements being swapped
  - 🟢 **Lime** — Elements in their final sorted position
  - 🔵 **Blue** — Highlighted element (e.g., pivot, search target)
- **Heap Tree View** — Heap Sort visualized as a binary tree with node-level animations for compare, swap, and sorted states.
- **Graph View** — BFS and DFS visualized on an interactive node-edge graph with visited/current/unvisited color coding.

### 📝 Live Pseudocode Highlighting
Each algorithm step is linked to a specific line of pseudocode. As the visualization plays, the corresponding pseudocode line is highlighted in real time, bridging the gap between the visual representation and the underlying logic.

### 📈 Complexity Analysis Panel
A dedicated **StatsCard** component renders an interactive line chart (powered by **Recharts**) showing the theoretical growth curve of the selected algorithm's time complexity — from O(log n) to O(n²).

### 🗺️ Interactive Graph Editor
For graph algorithms (BFS / DFS), users can:
- **Add Nodes** — Click anywhere on the canvas to place a new node.
- **Connect Nodes** — Select two nodes to create an undirected edge.
- **Delete Nodes/Edges** — Remove individual nodes or edges.
- **Drag & Reposition** — Click and drag nodes to rearrange the graph layout.
- **Select Start Node** — Choose which node to start the traversal from.
- **Generate Sample Graph** — One-click to load a pre-built 7-node binary tree graph.
- **Clear Graph** — Reset the canvas entirely.

### 🔧 Custom Data Input
- Enter a **custom comma-separated array** for sorting and searching algorithms.
- **Generate Random Arrays** — One-click to populate with 20 random values (5–104).
- **Set Search Target** — Specify the target value for searching algorithms.

### 🎨 Modern Dark UI
- Deep dark dashboard theme (`#0f1012`) with the **Inter** typeface.
- Smooth CSS transitions and custom keyframe animations for heap operations.
- Custom styled scrollbars for a native dashboard feel.
- Responsive layout with sidebar navigation that collapses to icons on mobile.

---

## 🧮 Supported Algorithms

### Sorting Algorithms (7)

| Algorithm      | Best Case  | Average Case | Worst Case | Space   |
|----------------|------------|--------------|------------|---------|
| Bubble Sort    | O(n)       | O(n²)        | O(n²)      | O(1)    |
| Selection Sort | O(n²)      | O(n²)        | O(n²)      | O(1)    |
| Insertion Sort | O(n)       | O(n²)        | O(n²)      | O(1)    |
| Quick Sort     | O(n log n) | O(n log n)   | O(n²)      | O(log n)|
| Heap Sort      | O(n log n) | O(n log n)   | O(n log n) | O(1)    |
| Merge Sort     | O(n log n) | O(n log n)   | O(n log n) | O(n)    |
| Bucket Sort    | O(n + k)   | O(n + k)     | O(n²)      | O(n + k)|

### Searching Algorithms (4)

| Algorithm        | Best Case | Average Case | Worst Case | Space |
|------------------|-----------|--------------|------------|-------|
| Linear Search    | O(1)      | O(n)         | O(n)       | O(1)  |
| Binary Search    | O(1)      | O(log n)     | O(log n)   | O(1)  |
| Fibonacci Search | O(1)      | O(log n)     | O(log n)   | O(1)  |
| Hash Search      | O(1)      | O(1)         | O(n)       | O(n)  |

### Graph Algorithms (2)

| Algorithm              | Time Complexity | Space Complexity |
|------------------------|-----------------|------------------|
| Breadth-First Search   | O(V + E)        | O(V)             |
| Depth-First Search     | O(V + E)        | O(V)             |

> Binary Search and Fibonacci Search automatically sort the input array before execution.

---

## 🛠️ Tech Stack

| Technology                                                                 | Purpose                                      |
|---------------------------------------------------------------------------|----------------------------------------------|
| [React 19](https://react.dev)                                             | Component-based UI framework                 |
| [TypeScript 5.8](https://www.typescriptlang.org)                          | Static typing and type safety                |
| [Vite 6.2](https://vite.dev)                                              | Lightning-fast dev server and build tool      |
| [Recharts 3.7](https://recharts.org)                                      | Responsive complexity analysis charts         |
| [Lucide React](https://lucide.dev)                                        | Beautiful, consistent SVG icons               |
| [Google Gemini AI](https://ai.google.dev) (`@google/genai`)               | Optional AI-powered algorithm explanations    |
| [Tailwind CSS](https://tailwindcss.com) (via CDN)                         | Utility-first CSS styling                     |
| [Inter Font](https://fonts.google.com/specimen/Inter)                     | Modern, clean typography                      |

---

## 📁 Project Structure

```
AlgoSim/
├── index.html              # Entry HTML with Tailwind CDN, fonts, and custom animations
├── index.tsx               # React DOM root mount point
├── App.tsx                 # Main application — state management, layout, algorithm orchestration
├── types.ts                # TypeScript enums and interfaces (AlgoType, VizStep, GraphNode, etc.)
├── vite.config.ts          # Vite configuration with Gemini API key injection
├── tsconfig.json           # TypeScript compiler options
├── package.json            # Dependencies and scripts
├── LICENSE                 # MIT License
│
├── components/
│   ├── Sidebar.tsx         # Left navigation panel with algorithm categories
│   ├── Visualizer.tsx      # Multi-mode visualizer (BarView, HeapView, GraphView)
│   ├── Controls.tsx        # Playback controls, speed slider, and data input panel
│   ├── StatsCard.tsx       # Complexity chart and algorithm info card
│   └── GraphEditor.tsx     # Interactive graph construction canvas (add/connect/delete/drag)
│
├── services/
│   ├── algorithms.ts       # All 13 algorithm implementations as generator functions
│   ├── algorithmCode.ts    # Pseudocode strings mapped to each algorithm for display
│   └── geminiService.ts    # Google Gemini AI integration for code explanations
│
└── .env.local              # Environment variables (GEMINI_API_KEY)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x (or yarn/pnpm)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/nextayush/AlgoSim.git
   cd AlgoSim
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   The app will be available at **http://localhost:3000**.

### Build for Production

```bash
npm run build
```

The production-ready output will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

---

## 📖 Usage Guide

### Sorting Algorithms
1. Select any sorting algorithm from the **Sidebar** (left panel).
2. Click the **▶ Play** button to start the animation, or use **⏩ Step Forward** to advance one step at a time.
3. Watch the bar chart animate with color-coded comparisons and swaps.
4. Observe the **pseudocode panel** (bottom-right) highlighting the current line of execution.
5. View the **complexity chart** (top-right) showing the algorithm's theoretical growth curve.
6. Use the **Data** button to enter a custom array or generate random data.

### Searching Algorithms
1. Select a searching algorithm from the **Sidebar**.
2. Enter a **target value** in the target input field (top-right of the main area).
3. Play the animation to watch the search process step by step.
4. Binary Search and Fibonacci Search will **automatically sort** the array before searching.

### Graph Algorithms (BFS / DFS)
1. Select **BFS** or **DFS** from the **Graph** section in the Sidebar.
2. Use the **Graph Editor** panel (right side) to build your graph:
   - Switch to **Add Node** mode and click the canvas to place nodes.
   - Switch to **Connect** mode and click two nodes to create an edge.
   - Switch to **Delete** mode to remove nodes or edges.
   - Drag nodes in **Add Node** mode to reposition them.
3. Select the **Start Node** from the dropdown.
4. Click **▶ Play** to watch the traversal animation.

### Playback Controls
| Control       | Action                                    |
|---------------|-------------------------------------------|
| ▶ Play        | Start automatic step-by-step playback     |
| ⏸ Pause       | Pause the animation                       |
| ↺ Reset       | Return to the first step                  |
| ⏩ Step Forward| Advance exactly one step                  |
| Speed Slider  | Adjust animation speed (50 ms – 1000 ms)  |
| Data Button   | Open custom array input / random generator |

---

## 🏗️ Architecture

### Generator-Based Step Engine

The core innovation of AlgoSim is its use of **JavaScript generator functions** (`function*`) for every algorithm. Each generator yields a `VizStep` object containing:

```typescript
interface VizStep {
  array: number[];           // Current state of the array
  compareIndices: number[];  // Indices being compared (orange)
  swapIndices: number[];     // Indices being swapped (red)
  sortedIndices: number[];   // Finalized indices (green)
  highlightIndex?: number;   // Special highlight (e.g., pivot)
  description: string;       // Human-readable step description
  codeLine?: number;         // Pseudocode line to highlight
  graph?: {                  // Graph-specific state (BFS/DFS)
    nodes: GraphNode[];
    edges: GraphEdge[];
    visitedNodes?: number[];
    currentNodes?: number[];
    path?: number[];
  };
}
```

This approach decouples algorithm logic from rendering:
- All steps are pre-computed and stored in an array.
- Playback is simply iterating through this array at a configurable interval.
- The visualizer reads the current step and renders accordingly.

### Component Data Flow

```
App.tsx (State Owner)
├── Sidebar ← (selectedAlgo, algoType)
├── Visualizer ← (currentStep, maxValue, algorithm)
├── Controls ← (isPlaying, speed, onPlay, onPause, onReset, onStepForward, onArrayInput)
├── StatsCard ← (algorithm)
└── GraphEditor ← (nodes, edges, startNode, onChange handlers)
```

All state is managed in `App.tsx` using React hooks (`useState`, `useEffect`, `useRef`, `useCallback`). Components are pure presentational — they receive data via props and emit events through callbacks.

---

## 🤝 Contributing

Contributions are welcome! Here are some ideas:

- **Add new algorithms** — e.g., Radix Sort, Shell Sort, Dijkstra's, A*, etc.
- **Enhance visualizations** — e.g., add array value labels, step counter overlay, undo/redo.
- **Improve responsiveness** — Better mobile layout and touch interactions.
- **Add tests** — Unit tests for algorithm correctness, component tests.
- **Dark/Light theme toggle** — Support multiple color themes.

### Steps to Contribute

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

```
MIT License © 2026 Ayush Gupta
```

---

<div align="center">

**Built with ❤️ for learning algorithms visually.**

</div>
