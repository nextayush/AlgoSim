import React from 'react';
import { SortAlgorithm, SearchAlgorithm, GraphAlgorithm, AlgoType } from '../types';
import { Search, ListFilter, Network } from 'lucide-react';

interface SidebarProps {
  currentAlgo: string;
  onSelectAlgo: (algo: string, type: AlgoType) => void;
  selectedType: AlgoType;
}

const Sidebar: React.FC<SidebarProps> = ({ currentAlgo, onSelectAlgo, selectedType }) => {
  
  const sortAlgos = Object.values(SortAlgorithm);
  const searchAlgos = Object.values(SearchAlgorithm);
  const graphAlgos = Object.values(GraphAlgorithm);

  return (
    <div className="w-20 md:w-64 flex-shrink-0 bg-[#0f1012] border-r border-slate-800 flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center justify-center md:justify-start gap-3">
        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-black font-bold text-lg">N</div>
        <span className="text-xl font-bold tracking-tight hidden md:block">AlgoSim</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-8">
        
        {/* Section: Sorting */}
        <div>
           <h3 className="text-xs uppercase text-slate-500 font-semibold mb-3 px-2 hidden md:block">Sorting</h3>
           <div className="space-y-1">
             {sortAlgos.map((algo) => (
               <button
                 key={algo}
                 onClick={() => onSelectAlgo(algo, AlgoType.SORTING)}
                 className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                   ${currentAlgo === algo 
                     ? 'bg-lime-400 text-black shadow-lg shadow-lime-400/20' 
                     : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
               >
                 <ListFilter size={18} />
                 <span className="hidden md:block">{algo}</span>
               </button>
             ))}
           </div>
        </div>

        {/* Section: Searching */}
        <div>
           <h3 className="text-xs uppercase text-slate-500 font-semibold mb-3 px-2 hidden md:block">Searching</h3>
           <div className="space-y-1">
             {searchAlgos.map((algo) => (
               <button
                 key={algo}
                 onClick={() => onSelectAlgo(algo, AlgoType.SEARCHING)}
                 className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                   ${currentAlgo === algo 
                     ? 'bg-orange-400 text-black shadow-lg shadow-orange-400/20' 
                     : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
               >
                 <Search size={18} />
                 <span className="hidden md:block">{algo}</span>
               </button>
             ))}
           </div>
        </div>

        {/* Section: Graph */}
        <div>
           <h3 className="text-xs uppercase text-slate-500 font-semibold mb-3 px-2 hidden md:block">Graph</h3>
           <div className="space-y-1">
             {graphAlgos.map((algo) => (
               <button
                 key={algo}
                 onClick={() => onSelectAlgo(algo, AlgoType.GRAPH)}
                 className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all
                   ${currentAlgo === algo 
                     ? 'bg-blue-400 text-black shadow-lg shadow-blue-400/20' 
                     : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
               >
                 <Network size={18} />
                 <span className="hidden md:block">{algo}</span>
               </button>
             ))}
           </div>
        </div>

      </div>
    </div>
  );
};

export default Sidebar;
