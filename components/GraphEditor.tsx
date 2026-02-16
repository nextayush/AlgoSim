import React, { useState, useRef, useEffect } from 'react';
import { GraphNode, GraphEdge } from '../types';
import { Plus, Trash2, Network } from 'lucide-react';

interface GraphEditorProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodesChange: (nodes: GraphNode[]) => void;
  onEdgesChange: (edges: GraphEdge[]) => void;
  startNode: number;
  onStartNodeChange: (nodeId: number) => void;
}

const GraphEditor: React.FC<GraphEditorProps> = ({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  startNode,
  onStartNodeChange,
}) => {
  const [mode, setMode] = useState<'add' | 'connect' | 'delete'>('add');
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [draggingNode, setDraggingNode] = useState<number | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const NODE_R = 20;

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if clicking on existing node
    const clickedNode = nodes.find(n => {
      const dx = (n.x || 0) - x;
      const dy = (n.y || 0) - y;
      return Math.sqrt(dx * dx + dy * dy) < NODE_R;
    });

    if (mode === 'add' && !clickedNode) {
      const newNodeId = nodes.length > 0 ? Math.max(...nodes.map(n => n.id)) + 1 : 0;
      const newNode: GraphNode = {
        id: newNodeId,
        value: newNodeId,
        x,
        y,
      };
      onNodesChange([...nodes, newNode]);
    } else if (mode === 'connect' && clickedNode) {
      if (selectedNode === null) {
        setSelectedNode(clickedNode.id);
      } else if (selectedNode !== clickedNode.id) {
        // Check if edge already exists
        const edgeExists = edges.some(
          e => (e.from === selectedNode && e.to === clickedNode.id) ||
               (e.from === clickedNode.id && e.to === selectedNode)
        );
        if (!edgeExists) {
          onEdgesChange([...edges, { from: selectedNode, to: clickedNode.id }]);
        }
        setSelectedNode(null);
      }
    } else if (mode === 'delete' && clickedNode) {
      // Remove node and all connected edges
      onEdgesChange(edges.filter(e => e.from !== clickedNode.id && e.to !== clickedNode.id));
      onNodesChange(nodes.filter(n => n.id !== clickedNode.id));
      if (startNode === clickedNode.id && nodes.length > 1) {
        onStartNodeChange(nodes.find(n => n.id !== clickedNode.id)!.id);
      }
    }
  };

  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: number) => {
    if (mode === 'delete' || mode === 'connect') return;
    e.stopPropagation();
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    setDraggingNode(nodeId);
    setDragOffset({
      x: e.clientX - (node.x || 0),
      y: e.clientY - (node.y || 0),
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (draggingNode !== null) {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (rect) {
          const newX = e.clientX - rect.left;
          const newY = e.clientY - rect.top;
          onNodesChange(
            nodes.map(n =>
              n.id === draggingNode
                ? { ...n, x: newX, y: newY }
                : n
            )
          );
        }
      }
    };

    const handleMouseUp = () => {
      setDraggingNode(null);
    };

    if (draggingNode !== null) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingNode, nodes, onNodesChange]);

  const handleEdgeClick = (e: React.MouseEvent, edge: GraphEdge) => {
    if (mode === 'delete') {
      e.stopPropagation();
      onEdgesChange(edges.filter(e => e !== edge));
    }
  };

  const clearGraph = () => {
    onNodesChange([]);
    onEdgesChange([]);
    onStartNodeChange(0);
  };

  const generateSampleGraph = () => {
    const sampleNodes: GraphNode[] = [
      { id: 0, value: 0, x: 200, y: 50 },
      { id: 1, value: 1, x: 100, y: 150 },
      { id: 2, value: 2, x: 300, y: 150 },
      { id: 3, value: 3, x: 50, y: 250 },
      { id: 4, value: 4, x: 150, y: 250 },
      { id: 5, value: 5, x: 250, y: 250 },
      { id: 6, value: 6, x: 350, y: 250 },
    ];
    const sampleEdges: GraphEdge[] = [
      { from: 0, to: 1 },
      { from: 0, to: 2 },
      { from: 1, to: 3 },
      { from: 1, to: 4 },
      { from: 2, to: 5 },
      { from: 2, to: 6 },
    ];
    onNodesChange(sampleNodes);
    onEdgesChange(sampleEdges);
    onStartNodeChange(0);
  };

  return (
    <div className="bg-slate-800 rounded-xl p-4 shadow-2xl border border-slate-700">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-white flex items-center gap-2">
          <Network size={16} />
          Graph Editor
        </h4>
        <div className="flex gap-2">
          <button
            onClick={generateSampleGraph}
            className="px-3 py-1 bg-slate-700 text-white text-xs rounded hover:bg-slate-600"
          >
            Sample
          </button>
          <button
            onClick={clearGraph}
            className="px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex gap-2 mb-4">
        <button
          onClick={() => { setMode('add'); setSelectedNode(null); }}
          className={`flex-1 px-3 py-2 rounded text-xs font-medium transition-colors ${
            mode === 'add' ? 'bg-lime-400 text-black' : 'bg-slate-700 text-white hover:bg-slate-600'
          }`}
        >
          <Plus size={14} className="inline mr-1" />
          Add Node
        </button>
        <button
          onClick={() => { setMode('connect'); setSelectedNode(null); }}
          className={`flex-1 px-3 py-2 rounded text-xs font-medium transition-colors ${
            mode === 'connect' ? 'bg-blue-400 text-black' : 'bg-slate-700 text-white hover:bg-slate-600'
          }`}
        >
          Connect
        </button>
        <button
          onClick={() => { setMode('delete'); setSelectedNode(null); }}
          className={`flex-1 px-3 py-2 rounded text-xs font-medium transition-colors ${
            mode === 'delete' ? 'bg-red-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'
          }`}
        >
          <Trash2 size={14} className="inline mr-1" />
          Delete
        </button>
      </div>

      {/* Start Node Selector */}
      {nodes.length > 0 && (
        <div className="mb-4">
          <label className="text-xs text-slate-400 mb-1 block">Start Node:</label>
          <select
            value={startNode}
            onChange={(e) => onStartNodeChange(parseInt(e.target.value))}
            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white focus:outline-none focus:border-lime-400"
          >
            {nodes.map(n => (
              <option key={n.id} value={n.id}>Node {n.value}</option>
            ))}
          </select>
        </div>
      )}

      {/* Canvas */}
      <div
        ref={canvasRef}
        className="relative bg-slate-900 rounded-lg border border-slate-700"
        style={{ width: '100%', height: '300px', cursor: mode === 'add' ? 'crosshair' : 'pointer' }}
        onClick={handleCanvasClick}
      >
        {/* Edges */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          {edges.map((edge, idx) => {
            const fromNode = nodes.find(n => n.id === edge.from);
            const toNode = nodes.find(n => n.id === edge.to);
            if (!fromNode || !toNode) return null;
            return (
              <line
                key={idx}
                x1={fromNode.x || 0}
                y1={fromNode.y || 0}
                x2={toNode.x || 0}
                y2={toNode.y || 0}
                stroke="#475569"
                strokeWidth="2"
                strokeLinecap="round"
                className="pointer-events-auto cursor-pointer"
                onClick={(e) => handleEdgeClick(e, edge)}
              />
            );
          })}
        </svg>

        {/* Nodes */}
        {nodes.map((node) => {
          const isSelected = selectedNode === node.id;
          const isStart = startNode === node.id;
          return (
            <div
              key={node.id}
              className={`absolute flex items-center justify-center rounded-full border-2 font-semibold text-sm cursor-move transition-all ${
                isStart
                  ? 'bg-blue-500 text-white border-blue-400 ring-2 ring-blue-300'
                  : isSelected
                  ? 'bg-orange-400 text-black border-orange-300'
                  : 'bg-slate-600 text-slate-200 border-slate-500'
              }`}
              style={{
                width: NODE_R * 2,
                height: NODE_R * 2,
                left: (node.x || 0) - NODE_R,
                top: (node.y || 0) - NODE_R,
              }}
              onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
              title={`Node ${node.value}${isStart ? ' (Start)' : ''}`}
            >
              {node.value}
            </div>
          );
        })}

        {nodes.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center text-slate-500 text-sm">
            Click to add nodes
          </div>
        )}
      </div>

      <div className="mt-3 text-xs text-slate-500">
        <div>Nodes: {nodes.length} | Edges: {edges.length}</div>
        {mode === 'connect' && selectedNode !== null && (
          <div className="text-orange-400 mt-1">Selected: Node {selectedNode}</div>
        )}
      </div>
    </div>
  );
};

export default GraphEditor;
