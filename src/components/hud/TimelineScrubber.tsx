import React from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { SimulationState } from '../../simulation/types';

interface TimelineScrubberProps {
  sim: SimulationState;
  isDark: boolean;
  onTogglePlay: () => void;
  onScrub: (progress: number) => void;
  onReset: () => void;
}

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  sim,
  isDark,
  onTogglePlay,
  onScrub,
  onReset,
}) => {
  const mins = Math.floor(sim.elapsedTime / 60);
  const secs = (sim.elapsedTime % 60).toFixed(1).padStart(4, '0');

  return (
    <div
      className={`pointer-events-auto flex items-center gap-2.5 rounded-full border px-3 py-1.5 shadow-xl backdrop-blur-xl ${
        isDark
          ? 'border-slate-700/80 bg-[#0f141b]/88 text-slate-200'
          : 'border-slate-300/90 bg-white/88 text-slate-800'
      }`}
    >
      <button
        onClick={onTogglePlay}
        title={sim.isPlaying ? 'Pause Simulation' : 'Resume Simulation'}
        className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500 text-slate-950 transition-transform hover:scale-105"
      >
        {sim.isPlaying ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
        )}
      </button>

      <input
        type="range"
        min={0}
        max={1}
        step={0.005}
        value={sim.timelineProgress}
        onChange={(e) => onScrub(Number(e.target.value))}
        className="cad-slider w-28 sm:w-36"
      />

      <span className="min-w-[54px] text-right font-mono text-[11px] font-medium text-slate-400">
        {String(mins).padStart(2, '0')}:{secs}
      </span>

      <button
        onClick={onReset}
        title="Reset Simulation"
        className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
          isDark
            ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
            : 'text-slate-500 hover:bg-slate-200 hover:text-slate-900'
        }`}
      >
        <RotateCcw className="h-3 w-3" />
      </button>
    </div>
  );
};
