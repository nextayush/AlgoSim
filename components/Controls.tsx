import React, { useState } from 'react';
import { Play, Pause, RotateCcw, FastForward, Settings2 } from 'lucide-react';

interface ControlsProps {
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepForward: () => void;
  onSpeedChange: (speed: number) => void;
  onArrayInput: (arr: number[]) => void;
  isPlaying: boolean;
  speed: number;
}

const Controls: React.FC<ControlsProps> = ({
  onPlay,
  onPause,
  onReset,
  onStepForward,
  onSpeedChange,
  onArrayInput,
  isPlaying,
  speed,
}) => {
  const [inputStr, setInputStr] = useState("50, 20, 90, 10, 30, 70, 40, 80, 60");
  const [showSettings, setShowSettings] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputStr(e.target.value);
  };

  const applyInput = () => {
    const arr = inputStr.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    if (arr.length > 0) {
        onArrayInput(arr);
        setShowSettings(false);
    }
  };

  const generateRandom = () => {
      const arr = Array.from({length: 20}, () => Math.floor(Math.random() * 100) + 5);
      setInputStr(arr.join(', '));
      onArrayInput(arr);
  };

  return (
    <div className="bg-[#1e2024] p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
      
      <div className="flex items-center gap-3">
         <button 
           onClick={isPlaying ? onPause : onPlay}
           className="w-12 h-12 rounded-full bg-white text-black hover:bg-slate-200 flex items-center justify-center transition-colors shadow-lg shadow-white/10"
         >
           {isPlaying ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" className="ml-1" />}
         </button>
         
         <button onClick={onReset} className="p-3 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
            <RotateCcw size={18} />
         </button>
         
         <button onClick={onStepForward} disabled={isPlaying} className="p-3 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors disabled:opacity-50">
            <FastForward size={18} />
         </button>
      </div>

      <div className="flex-1 flex items-center gap-4 w-full md:w-auto">
        <div className="flex-1 bg-slate-900 h-2 rounded-full overflow-hidden relative group cursor-pointer">
            <div 
                className="absolute top-0 left-0 h-full bg-lime-400" 
                style={{ width: `${(1050 - speed) / 10}%` }}
            ></div>
            <input 
                type="range" 
                min="50" 
                max="1000" 
                step="50"
                value={1050 - speed} // Invert so right is faster
                onChange={(e) => onSpeedChange(1050 - parseInt(e.target.value))}
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
            />
        </div>
        <span className="text-xs font-mono text-slate-400 whitespace-nowrap">Speed: {Math.round((1050 - speed)/10)}%</span>
      </div>

      <div className="relative">
        <button 
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg text-sm text-white hover:bg-slate-700"
        >
            <Settings2 size={16} />
            <span>Data</span>
        </button>

        {showSettings && (
            <div className="absolute bottom-full right-0 mb-2 w-80 bg-slate-800 rounded-xl p-4 shadow-2xl border border-slate-700 z-50">
                <h4 className="text-sm font-semibold text-white mb-2">Array Input</h4>
                <input 
                    type="text" 
                    value={inputStr} 
                    onChange={handleInputChange}
                    className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-lime-400 mb-2"
                />
                <div className="flex gap-2">
                    <button onClick={applyInput} className="flex-1 bg-lime-400 text-black py-1.5 rounded text-xs font-bold hover:bg-lime-300">
                        Apply
                    </button>
                    <button onClick={generateRandom} className="flex-1 bg-slate-700 text-white py-1.5 rounded text-xs font-medium hover:bg-slate-600">
                        Random
                    </button>
                </div>
            </div>
        )}
      </div>

    </div>
  );
};

export default Controls;
