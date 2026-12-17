import React from 'react';
import {
  Activity,
  BarChart3,
  GitBranch,
  ShieldAlert,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { SCENARIO_PRESETS, SECTOR_ORDER } from '../../simulation/presets';
import {
  ControlMode,
  HistorySample,
  NavTabId,
  PresetId,
  SectorId,
  SimulationState,
} from '../../simulation/types';

interface AnalyticsOverlayProps {
  sim: SimulationState;
  activeTab: Exclude<NavTabId, 'rack'>;
  isDark: boolean;
  onClose: () => void;
  onChangeControlMode: (mode: ControlMode) => void;
  onSelectPreset: (preset: PresetId) => void;
  onChangeSectorLoad: (sector: SectorId, load: number) => void;
}

function buildPolyline(
  samples: HistorySample[],
  accessor: (s: HistorySample) => number,
  minVal: number,
  maxVal: number,
  width: number,
  height: number
): string {
  if (samples.length < 2) return '';
  const span = Math.max(1, maxVal - minVal);
  return samples
    .map((sample, idx) => {
      const x = (idx / (samples.length - 1)) * width;
      const norm = Math.max(0, Math.min(1, (accessor(sample) - minVal) / span));
      const y = height - norm * height;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export const AnalyticsOverlay: React.FC<AnalyticsOverlayProps> = ({
  sim,
  activeTab,
  isDark,
  onClose,
  onChangeControlMode,
  onSelectPreset,
  onChangeSectorLoad,
}) => {
  const panelBg = isDark
    ? 'border-slate-700/80 bg-[#0f141b]/88 text-slate-100'
    : 'border-slate-300/90 bg-white/90 text-slate-900';

  const cardBg = isDark
    ? 'border-slate-800 bg-slate-900/70'
    : 'border-slate-200 bg-slate-50/90';

  const samples = sim.history;
  const chartW = 640;
  const chartH = 190;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-14 bottom-14 z-20 flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <div
        className={`pointer-events-auto w-full max-w-5xl rounded-2xl border p-5 shadow-2xl backdrop-blur-2xl ${panelBg}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-700/40 pb-3.5">
          <div className="flex items-center gap-2.5">
            {activeTab === 'thermal' && <Activity className="h-4 w-4 text-sky-400" />}
            {activeTab === 'routing' && <GitBranch className="h-4 w-4 text-cyan-400" />}
            {activeTab === 'benchmark' && <BarChart3 className="h-4 w-4 text-emerald-400" />}
            <h2 className="text-sm font-semibold tracking-tight sm:text-base">
              {activeTab === 'thermal' && 'Thermal & Hydraulic Telemetry'}
              {activeTab === 'routing' && 'Intelligent Sector Flow Routing & Gate'}
              {activeTab === 'benchmark' && 'Control Mode Benchmark: Intelligent vs Fixed Flow'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
              isDark
                ? 'border-slate-700 bg-slate-800/80 text-slate-300 hover:text-white'
                : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <X className="h-3.5 w-3.5" />
            <span>Back to 3D Rack</span>
          </button>
        </div>

        {/* ==================== TAB 1: THERMAL & FLOW ==================== */}
        {activeTab === 'thermal' && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* Time-Series SVG Chart */}
              <div className={`rounded-xl border p-4 lg:col-span-2 ${cardBg}`}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Die Tj vs Fixed Baseline & Supply Ts (°C)
                  </span>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="flex items-center gap-1 text-sky-400">
                      <span className="h-2 w-2 rounded-full bg-sky-400" />
                      Active Max Tj ({sim.maxDieTemp.toFixed(1)}°C)
                    </span>
                    <span className="flex items-center gap-1 text-amber-400">
                      <span className="h-2 w-2 rounded-full bg-amber-400" />
                      Fixed Baseline ({sim.fixedMaxDieTemp.toFixed(1)}°C)
                    </span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      Supply Ts ({sim.supplyTemp.toFixed(1)}°C)
                    </span>
                  </div>
                </div>
                <svg
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="h-48 w-full overflow-visible"
                >
                  {[35, 50, 65, 80].map((temp) => {
                    const y = chartH - ((temp - 30) / 55) * chartH;
                    return (
                      <g key={temp}>
                        <line
                          x1={0}
                          y1={y}
                          x2={chartW}
                          y2={y}
                          stroke="rgba(148,163,184,0.16)"
                          strokeDasharray="4 4"
                        />
                        <text
                          x={4}
                          y={y - 4}
                          fill="#64748b"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {temp}°C
                        </text>
                      </g>
                    );
                  })}
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    points={buildPolyline(
                      samples,
                      (s) => s.fixedMaxDieTemp,
                      30,
                      85,
                      chartW,
                      chartH
                    )}
                  />
                  <polyline
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="2.5"
                    points={buildPolyline(
                      samples,
                      (s) => s.maxDieTemp,
                      30,
                      85,
                      chartW,
                      chartH
                    )}
                  />
                  <polyline
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2"
                    points={buildPolyline(
                      samples,
                      (s) => s.supplyTemp,
                      30,
                      85,
                      chartW,
                      chartH
                    )}
                  />
                </svg>
              </div>

              {/* CDU & Plant Hydraulics */}
              <div className={`flex flex-col justify-between rounded-xl border p-4 ${cardBg}`}>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    CDU & Heat-Rejection Loop
                  </span>
                  <div className="mt-3 space-y-3">
                    <div>
                      <div className="flex justify-between font-mono text-xs">
                        <span>VFD CDU Pump Speed</span>
                        <span className="text-sky-400 font-semibold">
                          {sim.pumpSpeedPct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-sky-400 transition-all"
                          style={{ width: `${sim.pumpSpeedPct}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between font-mono text-xs">
                        <span>Dry Cooler Dual Fans</span>
                        <span className="text-cyan-400 font-semibold">
                          {sim.fanSpeedPct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-cyan-400 transition-all"
                          style={{ width: `${sim.fanSpeedPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 font-mono text-xs">
                      <div className="rounded-lg border border-slate-700/50 p-2">
                        <div className="text-[10px] text-slate-400">Return Avg Tr</div>
                        <div className="text-sm font-bold text-amber-400">
                          {sim.returnTempAvg.toFixed(1)} °C
                        </div>
                      </div>
                      <div className="rounded-lg border border-slate-700/50 p-2">
                        <div className="text-[10px] text-slate-400">Loop ΔT</div>
                        <div className="text-sm font-bold">
                          {(sim.returnTempAvg - sim.supplyTemp).toFixed(1)} °C
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-3 font-mono text-[11px] text-slate-400">
                  316L Plate HX · Ambient {sim.ambientTemp.toFixed(1)} °C
                </div>
              </div>
            </div>

            {/* Per-Sector Telemetry Matrix */}
            <div className={`overflow-x-auto rounded-xl border p-4 ${cardBg}`}>
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-slate-700/50 text-[11px] text-slate-400">
                    <th className="pb-2">Sector</th>
                    <th className="pb-2">Traffic Load</th>
                    <th className="pb-2">Die Tj</th>
                    <th className="pb-2">Cold Plate Tc</th>
                    <th className="pb-2">Return Tr</th>
                    <th className="pb-2">Valve Aperture</th>
                    <th className="pb-2">Flow Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {SECTOR_ORDER.map((id) => {
                    const s = sim.sectors[id];
                    return (
                      <tr key={id}>
                        <td className="py-2 font-semibold">{s.label}</td>
                        <td className="py-2 text-amber-300">
                          {s.effectiveLoad.toFixed(0)}%
                        </td>
                        <td className="py-2 font-bold">
                          {s.dieTemp.toFixed(1)} °C
                        </td>
                        <td className="py-2 text-slate-300">
                          {s.coldPlateTemp.toFixed(1)} °C
                        </td>
                        <td className="py-2 text-orange-300">
                          {s.returnTemp.toFixed(1)} °C
                        </td>
                        <td className="py-2 text-sky-400">
                          {s.valveOpening.toFixed(0)}%
                        </td>
                        <td className="py-2">
                          {s.allocatedFlow.toFixed(3)} kg/s (
                          {(s.flowShare * 100).toFixed(0)}%)
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: SECTOR ROUTING ==================== */}
        {activeTab === 'routing' && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {/* Proportional Valve Allocation Cards */}
              <div className={`space-y-3 rounded-xl border p-4 lg:col-span-2 ${cardBg}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Real-Time 3-Way Valve Allocation (Min Floor 15%)
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => onChangeControlMode('fixed')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                        sim.controlMode === 'fixed'
                          ? 'bg-slate-600 text-white'
                          : 'bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      Fixed 25%
                    </button>
                    <button
                      onClick={() => onChangeControlMode('intelligent')}
                      className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                        sim.controlMode === 'intelligent'
                          ? 'bg-sky-500 text-slate-950'
                          : 'bg-slate-800/80 text-slate-400'
                      }`}
                    >
                      ML + PI Routing
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {SECTOR_ORDER.map((id) => {
                    const s = sim.sectors[id];
                    return (
                      <div
                        key={id}
                        className="rounded-xl border border-slate-700/60 bg-slate-950/40 p-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">{s.label}</span>
                          <span className="font-mono text-xs text-sky-400">
                            Valve {s.valveOpening.toFixed(0)}% ·{' '}
                            {(s.flowShare * 100).toFixed(0)}% flow
                          </span>
                        </div>
                        <div className="mt-2 space-y-1.5">
                          <div className="flex justify-between font-mono text-[10px] text-slate-400">
                            <span>Heat Load ({Math.round(s.trafficLoad)}%)</span>
                            <span>Die {s.dieTemp.toFixed(1)} °C</span>
                          </div>
                          <input
                            type="range"
                            min={5}
                            max={100}
                            value={Math.round(s.trafficLoad)}
                            onChange={(e) =>
                              onChangeSectorLoad(id, Number(e.target.value))
                            }
                            className="cad-slider w-full"
                          />
                          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-300 transition-all"
                              style={{ width: `${s.valveOpening}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Reliability Gate & Watchdog Diagnostics */}
              <div className={`flex flex-col justify-between rounded-xl border p-4 ${cardBg}`}>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Reliability Gate & KSD301 Watchdog
                  </span>
                  <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-slate-700/60 bg-slate-950/40 p-3">
                    {sim.reliabilityStatus === 'NOMINAL' ? (
                      <ShieldCheck className="h-6 w-6 text-emerald-400" />
                    ) : (
                      <ShieldAlert className="h-6 w-6 text-amber-400" />
                    )}
                    <div>
                      <div className="font-mono text-xs font-bold">
                        {sim.reliabilityStatus === 'NOMINAL'
                          ? 'GATE NOMINAL · ML + PI ACTIVE'
                          : 'GATE TRIPPED · FALLBACK TO PI'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Total Gate Trips: {sim.tripCount}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 space-y-1.5 font-mono text-xs">
                    {SECTOR_ORDER.map((id) => {
                      const s = sim.sectors[id];
                      const tripped = Math.abs(s.forecastBias) > 3.5;
                      return (
                        <div
                          key={id}
                          className="flex items-center justify-between rounded-lg border border-slate-800 px-2.5 py-1.5"
                        >
                          <span>{s.label} Residual</span>
                          <span
                            className={
                              tripped ? 'font-bold text-amber-400' : 'text-emerald-400'
                            }
                          >
                            {s.forecastBias >= 0 ? '+' : ''}
                            {s.forecastBias.toFixed(2)} °C
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => onSelectPreset('forecast_fault')}
                    className="flex-1 rounded-lg border border-amber-500/50 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                  >
                    Inject Fault Test
                  </button>
                  <button
                    onClick={() => onSelectPreset('sector_b_burst')}
                    className="flex-1 rounded-lg border border-sky-500/50 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/25"
                  >
                    <Zap className="mr-1 inline h-3 w-3" />
                    Burst B
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: BENCHMARK ==================== */}
        {activeTab === 'benchmark' && (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className={`rounded-xl border p-4 ${cardBg}`}>
                <div className="text-xs text-slate-400">Peak Die Tj Comparison</div>
                <div className="mt-2 flex items-baseline justify-between font-mono">
                  <div>
                    <div className="text-[10px] text-sky-400">Intelligent</div>
                    <div className="text-2xl font-bold">
                      {sim.maxDieTemp.toFixed(1)} °C
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400">Fixed Flow</div>
                    <div className="text-2xl font-bold text-slate-400">
                      {sim.fixedMaxDieTemp.toFixed(1)} °C
                    </div>
                  </div>
                </div>
                <div className="mt-2 font-mono text-xs font-semibold text-emerald-400">
                  Thermal Margin Gain: {sim.dieTempDelta.toFixed(1)} °C
                </div>
              </div>

              <div className={`rounded-xl border p-4 ${cardBg}`}>
                <div className="text-xs text-slate-400">24h Cooling Effort</div>
                <div className="mt-2 flex items-baseline justify-between font-mono">
                  <div>
                    <div className="text-[10px] text-sky-400">Active</div>
                    <div className="text-2xl font-bold">
                      {sim.coolingEffortKwh.toFixed(1)} kWh
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400">Fixed Baseline</div>
                    <div className="text-2xl font-bold text-slate-400">
                      {sim.fixedEffortKwh.toFixed(1)} kWh
                    </div>
                  </div>
                </div>
                <div className="mt-2 font-mono text-xs font-semibold text-emerald-400">
                  Energy Delta: {sim.effortDeltaPct.toFixed(1)}%
                </div>
              </div>

              <div className={`rounded-xl border p-4 ${cardBg}`}>
                <div className="text-xs text-slate-400">Active Scenario Preset</div>
                <div className="mt-2 text-sm font-semibold">
                  {sim.manualOverride
                    ? 'Custom Manual Load'
                    : SCENARIO_PRESETS[sim.activePreset].name}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  {SCENARIO_PRESETS[sim.activePreset].description}
                </p>
                <div className="mt-3 flex gap-1.5">
                  <button
                    onClick={() => onChangeControlMode('fixed')}
                    className={`flex-1 rounded-lg py-1 text-xs font-medium ${
                      sim.controlMode === 'fixed'
                        ? 'bg-slate-600 text-white'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Run Fixed
                  </button>
                  <button
                    onClick={() => onChangeControlMode('intelligent')}
                    className={`flex-1 rounded-lg py-1 text-xs font-semibold ${
                      sim.controlMode === 'intelligent'
                        ? 'bg-sky-500 text-slate-950'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    Run Intelligent
                  </button>
                </div>
              </div>
            </div>

            <div className={`rounded-xl border p-4 ${cardBg}`}>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Cooling Effort Trajectory (kWh Equivalent)
                </span>
                <span className="font-mono text-xs text-emerald-400">
                  Live Savings:{' '}
                  {(sim.fixedEffortKwh - sim.coolingEffortKwh).toFixed(1)} kWh/day
                </span>
              </div>
              <svg viewBox={`0 0 ${chartW} 150`} className="h-36 w-full overflow-visible">
                <polyline
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  points={buildPolyline(
                    samples,
                    (s) => s.fixedEffortKwh,
                    45,
                    85,
                    chartW,
                    150
                  )}
                />
                <polyline
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  points={buildPolyline(
                    samples,
                    (s) => s.coolingEffortKwh,
                    45,
                    85,
                    chartW,
                    150
                  )}
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
