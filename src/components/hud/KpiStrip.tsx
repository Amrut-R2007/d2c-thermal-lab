import React from 'react';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { SimulationState } from '../../simulation/types';

interface KpiStripProps {
  sim: SimulationState;
  isDark: boolean;
}

export const KpiStrip: React.FC<KpiStripProps> = ({ sim, isDark }) => {
  const isFixed = sim.controlMode === 'fixed';
  const tjDelta = sim.dieTempDelta;
  const effortDelta = sim.effortDeltaPct;

  const cardClass = isDark
    ? 'border-slate-700/75 bg-[#0f141b]/78 text-slate-100'
    : 'border-slate-300/90 bg-white/82 text-slate-900';

  return (
    <div className="pointer-events-auto flex flex-wrap items-stretch justify-end gap-2">
      {/* KPI 1: Die Tj */}
      <div
        className={`flex flex-col justify-between rounded-xl border px-3.5 py-2 backdrop-blur-xl ${cardClass}`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Die Tj
        </span>
        <div className="mt-0.5 flex items-baseline gap-2">
          <span className="font-mono text-lg font-bold tracking-tight">
            {sim.maxDieTemp.toFixed(1)} <span className="text-xs font-medium text-slate-400">°C</span>
          </span>
          {!isFixed ? (
            <span
              className={`font-mono text-[11px] font-semibold ${
                tjDelta <= 0 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {tjDelta <= 0 ? tjDelta.toFixed(1) : `+${tjDelta.toFixed(1)}`} °C vs fixed
            </span>
          ) : (
            <span className="font-mono text-[11px] text-slate-400">baseline</span>
          )}
        </div>
      </div>

      {/* KPI 2: Cooling Effort */}
      <div
        className={`flex flex-col justify-between rounded-xl border px-3.5 py-2 backdrop-blur-xl ${cardClass}`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Cooling Effort
        </span>
        <div className="mt-0.5 flex items-baseline gap-2">
          <span className="font-mono text-lg font-bold tracking-tight">
            {sim.coolingEffortKwh.toFixed(1)}{' '}
            <span className="text-xs font-medium text-slate-400">kWh</span>
          </span>
          {!isFixed ? (
            <span
              className={`font-mono text-[11px] font-semibold ${
                effortDelta <= 0 ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {effortDelta.toFixed(1)}% vs fixed
            </span>
          ) : (
            <span className="font-mono text-[11px] text-slate-400">fixed VFD</span>
          )}
        </div>
      </div>

      {/* KPI 3: Reliability */}
      <div
        className={`flex flex-col justify-between rounded-xl border px-3.5 py-2 backdrop-blur-xl ${cardClass}`}
      >
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Reliability
        </span>
        <div className="mt-0.5 flex items-center gap-1.5">
          {sim.reliabilityStatus === 'NOMINAL' ? (
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          ) : (
            <ShieldAlert
              className={`h-4 w-4 ${
                sim.reliabilityStatus === 'FALLBACK_PI'
                  ? 'text-amber-400'
                  : 'text-red-400'
              }`}
            />
          )}
          <span className="font-mono text-xs font-semibold">
            {sim.reliabilityStatus === 'NOMINAL'
              ? `PI Fallback Ready · ${sim.tripCount} trips`
              : sim.reliabilityStatus === 'FALLBACK_PI'
                ? `Fallback: PI · ${sim.tripCount} trips`
                : `Thermal Alarm · ${sim.tripCount} trips`}
          </span>
        </div>
      </div>
    </div>
  );
};
