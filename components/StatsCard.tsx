import React, { useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, Tooltip, CartesianGrid } from 'recharts';
import { AlgorithmName, SortAlgorithm, SearchAlgorithm, GraphAlgorithm } from '../types';

interface StatsCardProps {
  algorithm: AlgorithmName;
}

const StatsCard: React.FC<StatsCardProps> = ({ algorithm }) => {
  
  // Dummy data generation based on algo complexity
  const data = useMemo(() => {
    const points = [];
    const isN2 = [SortAlgorithm.BUBBLE, SortAlgorithm.SELECTION, SortAlgorithm.INSERTION].includes(algorithm as any);
    const isNLogN = [SortAlgorithm.QUICK, SortAlgorithm.HEAP, SortAlgorithm.MERGE].includes(algorithm as any);
    const isNPlusK = [SortAlgorithm.BUCKET].includes(algorithm as any);
    const isLogN = [SearchAlgorithm.BINARY, SearchAlgorithm.FIBONACCI].includes(algorithm as any);
    const isN = [SearchAlgorithm.LINEAR, SearchAlgorithm.HASHING].includes(algorithm as any);
    const isVPlusE = [GraphAlgorithm.BFS, GraphAlgorithm.DFS].includes(algorithm as any);

    for (let n = 1; n <= 10; n++) {
        let val = 0;
        if (isN2) val = n * n;
        else if (isNLogN) val = n * Math.log2(n);
        else if (isNPlusK) val = n + 10;
        else if (isLogN) val = Math.log2(n);
        else if (isN) val = n;
        else if (isVPlusE) val = n + n; // V + E approximation
        
        points.push({ n: n * 10, operations: Math.round(val) });
    }
    return points;
  }, [algorithm]);

  const getComplexityLabel = () => {
    switch (algorithm) {
        case SortAlgorithm.BUBBLE: return "O(n²)";
        case SortAlgorithm.SELECTION: return "O(n²)";
        case SortAlgorithm.INSERTION: return "O(n²)";
        case SortAlgorithm.QUICK: return "O(n log n)";
        case SortAlgorithm.HEAP: return "O(n log n)";
        case SortAlgorithm.MERGE: return "O(n log n)";
        case SortAlgorithm.BUCKET: return "O(n + k)";
        case SearchAlgorithm.LINEAR: return "O(n)";
        case SearchAlgorithm.BINARY: return "O(log n)";
        case SearchAlgorithm.FIBONACCI: return "O(log n)";
        case SearchAlgorithm.HASHING: return "O(1) avg";
        case GraphAlgorithm.BFS: return "O(V + E)";
        case GraphAlgorithm.DFS: return "O(V + E)";
        default: return "Unknown";
    }
  };

  return (
    <div className="bg-[#1e2024] border border-slate-800 rounded-xl p-5 flex flex-col h-full">
      <div className="flex justify-between items-start mb-4">
        <div>
            <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Complexity</h3>
            <div className="text-2xl font-bold text-white mt-1">{getComplexityLabel()}</div>
        </div>
        <div className="text-right">
             <h3 className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Algorithm</h3>
             <div className="text-sm font-medium text-lime-400 mt-1">{algorithm}</div>
        </div>
      </div>

      <div className="flex-1 w-full min-h-[150px]">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="n" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }} 
                    itemStyle={{ color: '#a3e635' }}
                />
                <Line 
                    type="monotone" 
                    dataKey="operations" 
                    stroke="#a3e635" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: '#1e293b', strokeWidth: 2 }} 
                    activeDot={{ r: 6, fill: '#a3e635' }}
                />
            </LineChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-slate-500 mt-2 text-center">Input Size (N) vs Operations</p>
    </div>
  );
};

export default StatsCard;