import React, { useMemo } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, Tooltip, CartesianGrid } from 'recharts';
import { AlgorithmName, SortAlgorithm, SearchAlgorithm, GraphAlgorithm } from '../types';
import { TrendingUp } from 'lucide-react';

interface StatsCardProps {
  algorithm: AlgorithmName;
}

const complexityDetails: Record<string, { best: string; average: string; worst: string; space: string }> = {
  [SortAlgorithm.BUBBLE]:    { best: 'O(n)',       average: 'O(n²)',      worst: 'O(n²)',      space: 'O(1)' },
  [SortAlgorithm.SELECTION]: { best: 'O(n²)',      average: 'O(n²)',      worst: 'O(n²)',      space: 'O(1)' },
  [SortAlgorithm.INSERTION]: { best: 'O(n)',       average: 'O(n²)',      worst: 'O(n²)',      space: 'O(1)' },
  [SortAlgorithm.QUICK]:     { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n²)',      space: 'O(log n)' },
  [SortAlgorithm.HEAP]:      { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(1)' },
  [SortAlgorithm.MERGE]:     { best: 'O(n log n)', average: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
  [SortAlgorithm.BUCKET]:    { best: 'O(n+k)',     average: 'O(n+k)',     worst: 'O(n²)',      space: 'O(n+k)' },
  [SearchAlgorithm.LINEAR]:  { best: 'O(1)',       average: 'O(n)',       worst: 'O(n)',       space: 'O(1)' },
  [SearchAlgorithm.BINARY]:  { best: 'O(1)',       average: 'O(log n)',   worst: 'O(log n)',   space: 'O(1)' },
  [SearchAlgorithm.FIBONACCI]:{ best: 'O(1)',      average: 'O(log n)',   worst: 'O(log n)',   space: 'O(1)' },
  [SearchAlgorithm.HASHING]: { best: 'O(1)',       average: 'O(1)',       worst: 'O(n)',       space: 'O(n)' },
  [GraphAlgorithm.BFS]:      { best: 'O(V+E)',     average: 'O(V+E)',     worst: 'O(V+E)',     space: 'O(V)' },
  [GraphAlgorithm.DFS]:      { best: 'O(V+E)',     average: 'O(V+E)',     worst: 'O(V+E)',     space: 'O(V)' },
};

const getComplexityColor = (val: string) => {
  if (val.includes('1)')) return '#4ade80';
  if (val.includes('log n)') && !val.includes('n log')) return '#a3e635';
  if (val.includes('n log')) return '#fbbf24';
  if (val.includes('n)') || val.includes('n+')) return '#fb923c';
  if (val.includes('n²')) return '#f87171';
  return '#94a3b8';
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="px-3 py-2 rounded-lg text-xs"
        style={{ background: 'rgba(10,12,18,0.95)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: 'JetBrains Mono, monospace' }}>
        <p className="text-slate-400 mb-1">n = {label}</p>
        <p style={{ color: '#a3e635' }}>ops ≈ {payload[0].value}</p>
      </div>
    );
  }
  return null;
};

const StatsCard: React.FC<StatsCardProps> = ({ algorithm }) => {
  const details = complexityDetails[algorithm] ?? { best: '-', average: '-', worst: '-', space: '-' };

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
      else if (isVPlusE) val = n + n;
      points.push({ n: n * 10, ops: Math.round(val * 10) / 10 });
    }
    return points;
  }, [algorithm]);

  const gradientId = `chart-gradient-${algorithm.replace(/\s+/g, '-')}`;

  return (
    <div
      className="border rounded-xl flex flex-col h-full overflow-hidden"
      style={{ background: 'rgba(12, 14, 20, 0.9)', borderColor: 'rgba(255,255,255,0.07)' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-4 pt-4 pb-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center"
          style={{ background: 'rgba(163,230,53,0.12)', border: '1px solid rgba(163,230,53,0.2)' }}>
          <TrendingUp size={13} style={{ color: '#a3e635' }} />
        </div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Complexity Growth</h3>
      </div>

      {/* Complexity Table */}
      <div className="grid grid-cols-4 divide-x px-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', divideColor: 'rgba(255,255,255,0.05)' }}>
        {[
          { label: 'Best', value: details.best },
          { label: 'Avg', value: details.average },
          { label: 'Worst', value: details.worst },
          { label: 'Space', value: details.space },
        ].map(({ label, value }) => (
          <div key={label} className="flex flex-col items-center py-2.5 px-1" style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}>
            <span className="text-[9px] uppercase tracking-wider text-slate-600 mb-1">{label}</span>
            <span className="text-[11px] font-bold font-mono leading-tight text-center" style={{ color: getComplexityColor(value) }}>{value}</span>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="flex-1 w-full min-h-0 px-2 pt-2 pb-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a3e635" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#a3e635" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
            <XAxis
              dataKey="n"
              stroke="rgba(255,255,255,0.15)"
              fontSize={9}
              tickLine={false}
              axisLine={false}
              fontFamily="JetBrains Mono"
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="ops"
              stroke="#a3e635"
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4, fill: '#a3e635', stroke: '#0a0c10', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <p className="text-[9px] text-slate-600 text-center pb-2">n (input size) → operations</p>
    </div>
  );
};

export default StatsCard;