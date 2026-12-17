import React from 'react';
import {
  Cpu,
  Moon,
  Sun,
  Activity,
  GitBranch,
  BarChart3,
  Box,
} from 'lucide-react';
import { NavTabId, SimulationState } from '../../simulation/types';

interface TopNavBarProps {
  sim: SimulationState;
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const TABS: { id: NavTabId; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'rack', label: '3D Rack', icon: Box },
  { id: 'thermal', label: 'Thermal & Flow', icon: Activity },
  { id: 'routing', label: 'Sector Routing', icon: GitBranch },
  { id: 'benchmark', label: 'Benchmark', icon: BarChart3 },
];

export const TopNavBar: React.FC<TopNavBarProps> = ({
  sim,
  activeTab,
  onSelectTab,
  isDark,
  onToggleTheme,
}) => {
  const statusColor =
    sim.reliabilityStatus === 'NOMINAL'
      ? 'text-emerald-400'
      : sim.reliabilityStatus === 'FALLBACK_PI'
        ? 'text-amber-400'
        : 'text-red-400';

  const dotColor =
    sim.reliabilityStatus === 'NOMINAL'
      ? 'bg-emerald-400'
      : sim.reliabilityStatus === 'FALLBACK_PI'
        ? 'bg-amber-400 animate-pulse'
        : 'bg-red-500 animate-ping';

  const statusText =
    sim.reliabilityStatus === 'NOMINAL'
      ? 'Nominal'
      : sim.reliabilityStatus === 'FALLBACK_PI'
        ? 'Fallback: PI'
        : 'Interlock Alarm';

  return (
    <header
      className={`pointer-events-auto flex h-12 w-full items-center justify-between border-b px-4 backdrop-blur-xl transition-colors ${
        isDark
          ? 'border-slate-800/80 bg-[#0f141b]/80 text-slate-100'
          : 'border-slate-300/80 bg-white/80 text-slate-900'
      }`}
    >
      {/* Left: Brand & Hardware Spec Badge */}
      <div className="flex items-center gap-2.5">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/35">
          <Cpu className="h-4 w-4" />
        </div>
        <span className="text-sm font-semibold tracking-tight">
          D2C Thermal Lab
        </span>
        <span
          className={`hidden rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium sm:inline-flex ${
            isDark
              ? 'border-slate-700/80 bg-slate-800/70 text-slate-300'
              : 'border-slate-300 bg-slate-100 text-slate-700'
          }`}
        >
          4 Sectors · 8 Cold Plates
        </span>
      </div>

      {/* Center: Navigation Tabs */}
      <nav
        className={`flex items-center gap-1 rounded-full border p-0.5 ${
          isDark
            ? 'border-slate-800 bg-slate-900/75'
            : 'border-slate-300 bg-slate-100/90'
        }`}
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                active
                  ? isDark
                    ? 'bg-sky-500/20 text-sky-300 shadow-sm ring-1 ring-sky-400/40'
                    : 'bg-white text-sky-700 shadow-sm ring-1 ring-sky-500/30'
                  : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: Live Status Pill + Theme Toggle */}
      <div className="flex items-center gap-2">
        <div
          className={`flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px] ${
            isDark
              ? 'border-slate-700/80 bg-slate-900/80 text-slate-200'
              : 'border-slate-300 bg-white/90 text-slate-800'
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${dotColor}`} />
          <span className={`font-semibold ${statusColor}`}>{statusText}</span>
          <span className="hidden text-slate-500 sm:inline">·</span>
          <span className="hidden sm:inline">{sim.supplyTemp.toFixed(1)} °C</span>
          <span className="hidden text-slate-500 lg:inline">·</span>
          <span className="hidden lg:inline">{sim.totalFlow.toFixed(2)} kg/s</span>
        </div>

        <button
          onClick={onToggleTheme}
          title={isDark ? 'Switch to Light CAD Theme' : 'Switch to Dark CAD Theme'}
          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
            isDark
              ? 'border-slate-700/80 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white'
              : 'border-slate-300 bg-white/90 text-slate-700 hover:bg-slate-100'
          }`}
        >
          {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>
      </div>
    </header>
  );
};
