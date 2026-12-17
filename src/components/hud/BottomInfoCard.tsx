import React, { useState } from 'react';
import {
  Zap,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Cpu,
} from 'lucide-react';
import {
  SCENARIO_PRESETS,
  SECTOR_ORDER,
  WALKTHROUGH_STAGES,
} from '../../simulation/presets';
import {
  ControlMode,
  PresetId,
  ScaleMode,
  SectorId,
  SimulationState,
  WalkthroughStageId,
} from '../../simulation/types';

interface BottomInfoCardProps {
  sim: SimulationState;
  isDark: boolean;
  activeStage: WalkthroughStageId;
  onChangeControlMode: (mode: ControlMode) => void;
  onChangeScaleMode: (scale: ScaleMode) => void;
  onSelectPreset: (preset: PresetId) => void;
  onChangeSectorLoad: (sector: SectorId, load: number) => void;
}

const PRESET_ORDER: PresetId[] = [
  'balanced',
  'sector_b_burst',
  'sector_cd_shift',
  'forecast_fault',
];

export const BottomInfoCard: React.FC<BottomInfoCardProps> = ({
  sim,
  isDark,
  activeStage,
  onChangeControlMode,
  onChangeScaleMode,
  onSelectPreset,
  onChangeSectorLoad,
}) => {
  const [expanded, setExpanded] = useState(true);
  const stage =
    WALKTHROUGH_STAGES.find((s) => s.id === activeStage) ?? WALKTHROUGH_STAGES[0];

  const loadDisplay =
    sim.scaleMode === 'rack'
      ? `${sim.totalLoadKw.toFixed(1)} kW`
      : `${sim.totalLoadKw.toFixed(1)} W`;

  return (
    <div
      className={`pointer-events-auto w-full max-w-[430px] rounded-2xl border p-3.5 shadow-2xl backdrop-blur-xl transition-colors ${
        isDark
          ? 'border-slate-700/80 bg-[#0f141b]/88 text-slate-100'
          : 'border-slate-300/90 bg-white/90 text-slate-900'
      }`}
    >
      {/* Stage Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-400">
              STAGE {stage.id}/6
            </span>
            <h2 className="text-xs font-semibold tracking-tight sm:text-sm">
              {stage.title}
            </h2>
          </div>
          <p
            className={`mt-1 line-clamp-2 text-[11px] leading-relaxed ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {stage.description}
          </p>
        </div>

        <button
          onClick={() => setExpanded((v) => !v)}
          className={`flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
            isDark
              ? 'border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white'
              : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <SlidersHorizontal className="h-3 w-3" />
          <span>Controls</span>
          {expanded ? (
            <ChevronDown className="h-3 w-3" />
          ) : (
            <ChevronUp className="h-3 w-3" />
          )}
        </button>
      </div>

      {/* 4 Live Monospace Readouts */}
      <div
        className={`mt-2.5 grid grid-cols-4 gap-2 rounded-xl border px-2.5 py-2 ${
          isDark
            ? 'border-slate-800 bg-slate-900/75'
            : 'border-slate-200 bg-slate-50/90'
        }`}
      >
        <div>
          <div className="text-[10px] text-slate-400">Max Die Tj</div>
          <div className="font-mono text-xs font-bold text-amber-400">
            {sim.maxDieTemp.toFixed(1)} °C
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">Supply Ts</div>
          <div className="font-mono text-xs font-bold text-sky-400">
            {sim.supplyTemp.toFixed(1)} °C
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">Total Flow</div>
          <div className="font-mono text-xs font-bold">
            {sim.totalFlow.toFixed(2)} kg/s
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">Total Load</div>
          <div className="font-mono text-xs font-bold">{loadDisplay}</div>
        </div>
      </div>

      {/* Quick Control Mode + Sector B Burst Row */}
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
        <div
          className={`flex rounded-lg border p-0.5 ${
            isDark
              ? 'border-slate-700/80 bg-slate-900/80'
              : 'border-slate-300 bg-slate-100'
          }`}
        >
          <button
            onClick={() => onChangeControlMode('fixed')}
            className={`rounded-md px-2 py-1 text-[11px] font-medium transition-all ${
              sim.controlMode === 'fixed'
                ? 'bg-slate-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Fixed Flow
          </button>
          <button
            onClick={() => onChangeControlMode('intelligent')}
            className={`rounded-md px-2 py-1 text-[11px] font-medium transition-all ${
              sim.controlMode === 'intelligent'
                ? 'bg-sky-500 text-slate-950 font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Intelligent Routing
          </button>
        </div>

        <button
          onClick={() => onSelectPreset('sector_b_burst')}
          className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all ${
            sim.activePreset === 'sector_b_burst' && !sim.manualOverride
              ? 'border-amber-400/70 bg-amber-500/20 text-amber-300'
              : isDark
                ? 'border-slate-700 bg-slate-800/80 text-amber-300 hover:border-amber-500/50'
                : 'border-amber-400/50 bg-amber-50 text-amber-700 hover:bg-amber-100'
          }`}
        >
          <Zap className="h-3 w-3" />
          <span>Sector B AI Burst</span>
        </button>
      </div>

      {/* Expandable Traffic Load Sliders & Presets */}
      {expanded && (
        <div
          className={`mt-2.5 space-y-2.5 border-t pt-2.5 ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          {/* Presets & Scale Switch */}
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap gap-1">
              {PRESET_ORDER.map((pid) => {
                const p = SCENARIO_PRESETS[pid];
                const active = sim.activePreset === pid && !sim.manualOverride;
                return (
                  <button
                    key={pid}
                    onClick={() => onSelectPreset(pid)}
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors ${
                      active
                        ? 'border-sky-400/60 bg-sky-500/20 text-sky-300'
                        : isDark
                          ? 'border-slate-700/80 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                          : 'border-slate-300 bg-slate-100 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {p.shortName}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() =>
                onChangeScaleMode(sim.scaleMode === 'rack' ? 'bench' : 'rack')
              }
              title="Toggle 40 kW Rack / 40 W Bench Scale"
              className={`flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[10px] ${
                isDark
                  ? 'border-slate-700 bg-slate-900/70 text-slate-400 hover:text-slate-200'
                  : 'border-slate-300 bg-slate-100 text-slate-600'
              }`}
            >
              <Cpu className="h-2.5 w-2.5" />
              <span>{sim.scaleMode === 'rack' ? '40 kW' : '40 W'}</span>
            </button>
          </div>

          {/* Sector A-D Traffic Heat Sliders */}
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            {SECTOR_ORDER.map((id) => {
              const s = sim.sectors[id];
              return (
                <div key={id} className="space-y-0.5">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="font-semibold text-slate-300">
                      {s.label}
                    </span>
                    <span className="text-slate-400">
                      <span
                        className={
                          s.trafficLoad >= 80
                            ? 'text-amber-400 font-semibold'
                            : 'text-sky-400'
                        }
                      >
                        {Math.round(s.trafficLoad)}%
                      </span>{' '}
                      · V:{Math.round(s.valveOpening)}% · {s.dieTemp.toFixed(0)}°C
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={1}
                    value={Math.round(s.trafficLoad)}
                    onChange={(e) =>
                      onChangeSectorLoad(id, Number(e.target.value))
                    }
                    className="cad-slider w-full"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
