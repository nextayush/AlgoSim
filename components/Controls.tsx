import React, { useState } from 'react';
import { Play, Pause, RotateCcw, ChevronRight, Shuffle, Settings2, Check, X } from 'lucide-react';

interface ControlsProps {
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepForward: () => void;
  onSpeedChange: (speed: number) => void;
  onArrayInput: (arr: number[]) => void;
  isPlaying: boolean;
  speed: number;
  currentStep: number;
  totalSteps: number;
}

const SPEED_PRESETS = [
  { label: '0.25×', value: 1000 },
  { label: '0.5×', value: 700 },
  { label: '1×', value: 500 },
  { label: '2×', value: 250 },
  { label: '4×', value: 100 },
];

const Controls: React.FC<ControlsProps> = ({
  onPlay, onPause, onReset, onStepForward,
  onSpeedChange, onArrayInput,
  isPlaying, speed, currentStep, totalSteps,
}) => {
  const [inputStr, setInputStr] = useState("50, 20, 90, 10, 30, 70, 40, 80, 60");
  const [showData, setShowData] = useState(false);
  const [inputError, setInputError] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputStr(e.target.value);
    setInputError(false);
  };

  const applyInput = () => {
    const arr = inputStr.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
    if (arr.length >= 2) {
      onArrayInput(arr);
      setShowData(false);
      setInputError(false);
    } else {
      setInputError(true);
    }
  };

  const generateRandom = (size: number = 16) => {
    const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 95) + 5);
    setInputStr(arr.join(', '));
    onArrayInput(arr);
    setInputError(false);
  };

  const progressPct = totalSteps > 1 ? ((currentStep) / (totalSteps - 1)) * 100 : 0;

  // Find active speed preset
  const activePreset = SPEED_PRESETS.find(p => p.value === speed);

  return (
    <div
      className="rounded-2xl p-4 relative"
      style={{
        background: 'rgba(12, 14, 20, 0.9)',
        border: '1px solid rgba(255,255,255,0.07)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* Progress Bar (top) */}
      <div className="progress-bar mb-4">
        <div
          className="progress-fill"
          style={{
            width: `${progressPct}%`,
            background: isPlaying
              ? 'linear-gradient(90deg, #4ade80, #a3e635)'
              : 'linear-gradient(90deg, #4ade80, #a3e635)',
          }}
        />
      </div>

      <div className="flex items-center gap-3 flex-wrap">

        {/* Play/Pause */}
        <button
          id="play-pause-btn"
          onClick={isPlaying ? onPause : onPlay}
          className="ctrl-btn play-btn flex-shrink-0"
          title={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying
            ? <Pause size={20} fill="#0a0c10" />
            : <Play size={20} fill="#0a0c10" className="ml-0.5" />
          }
        </button>

        {/* Reset */}
        <button
          id="reset-btn"
          onClick={onReset}
          className="ctrl-btn flex-shrink-0"
          style={{ width: 40, height: 40 }}
          title="Reset"
        >
          <RotateCcw size={16} className="text-slate-400" />
        </button>

        {/* Step Forward */}
        <button
          id="step-btn"
          onClick={onStepForward}
          disabled={isPlaying}
          className="ctrl-btn flex-shrink-0"
          style={{ width: 40, height: 40, opacity: isPlaying ? 0.4 : 1 }}
          title="Step Forward"
        >
          <ChevronRight size={16} className="text-slate-400" />
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-white/10 flex-shrink-0" />

        {/* Speed Presets */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {SPEED_PRESETS.map(p => (
            <button
              key={p.label}
              onClick={() => onSpeedChange(p.value)}
              className={`text-[11px] px-2.5 py-1.5 rounded-lg font-semibold transition-all ${
                speed === p.value
                  ? 'text-black'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
              style={
                speed === p.value
                  ? { background: 'linear-gradient(135deg, #a3e635, #4ade80)', border: 'none' }
                  : { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }
              }
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Step counter */}
        <div className="step-counter flex-shrink-0">
          Step <span>{currentStep}</span> / {totalSteps > 0 ? totalSteps - 1 : 0}
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-white/10 flex-shrink-0" />

        {/* Data Button */}
        <div className="relative flex-shrink-0">
          <button
            id="data-btn"
            onClick={() => setShowData(!showData)}
            className="ctrl-btn flex items-center gap-2 px-3"
            style={{ height: 40 }}
          >
            <Settings2 size={14} className="text-slate-400" />
            <span className="text-xs text-slate-400 font-medium">Data</span>
          </button>

          {/* Data Popup */}
          {showData && (
            <div
              className="absolute bottom-full right-0 mb-2 rounded-xl shadow-2xl overflow-hidden animate-slide-up"
              style={{
                width: '300px',
                background: 'rgba(10, 12, 18, 0.98)',
                border: '1px solid rgba(255,255,255,0.1)',
                backdropFilter: 'blur(24px)',
              }}
            >
              <div className="p-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-bold text-white">Array Input</h4>
                  <button onClick={() => setShowData(false)} className="text-slate-500 hover:text-white transition-colors">
                    <X size={14} />
                  </button>
                </div>
                <input
                  type="text"
                  value={inputStr}
                  onChange={handleInputChange}
                  onKeyDown={e => e.key === 'Enter' && applyInput()}
                  placeholder="e.g. 45, 12, 89, 33, 27"
                  className={`w-full rounded-lg px-3 py-2 text-xs font-mono text-slate-200 focus:outline-none transition-all ${
                    inputError
                      ? 'border-red-500/60'
                      : 'border-slate-700/60 focus:border-lime-400/60'
                  }`}
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: `1px solid ${inputError ? 'rgba(239,68,68,0.5)' : 'rgba(255,255,255,0.08)'}`,
                  }}
                />
                {inputError && (
                  <p className="text-red-400 text-[10px] mt-1">Enter at least 2 comma-separated numbers</p>
                )}
              </div>

              <div className="p-3 flex flex-col gap-2">
                <button
                  onClick={applyInput}
                  className="flex items-center justify-center gap-2 w-full py-2 rounded-lg text-xs font-bold transition-all"
                  style={{ background: 'linear-gradient(135deg, #a3e635, #4ade80)', color: '#0a0c10' }}
                >
                  <Check size={13} /> Apply Array
                </button>
                <div className="grid grid-cols-3 gap-1.5">
                  {[8, 12, 20].map(n => (
                    <button
                      key={n}
                      onClick={() => generateRandom(n)}
                      className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        color: '#94a3b8',
                      }}
                    >
                      <Shuffle size={11} /> n={n}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Controls;
