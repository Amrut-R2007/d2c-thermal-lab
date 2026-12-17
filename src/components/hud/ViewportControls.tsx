import React from 'react';
import { Flame, Tag } from 'lucide-react';
import { CAMERA_PRESETS, WALKTHROUGH_STAGES } from '../../simulation/presets';
import { CameraPresetId, WalkthroughStageId } from '../../simulation/types';

interface ViewportControlsProps {
  isDark: boolean;
  cameraPreset: CameraPresetId;
  onSelectCamera: (preset: CameraPresetId) => void;
  thermalIR: boolean;
  onToggleThermalIR: () => void;
  showCallouts: boolean;
  onToggleCallouts: () => void;
  activeStage: WalkthroughStageId;
  onSelectStage: (stage: WalkthroughStageId) => void;
}

const CAMERA_ORDER: CameraPresetId[] = ['isometric', 'cutaway', 'top', 'manifold'];

export const ViewportControls: React.FC<ViewportControlsProps> = ({
  isDark,
  cameraPreset,
  onSelectCamera,
  thermalIR,
  onToggleThermalIR,
  showCallouts,
  onToggleCallouts,
  activeStage,
  onSelectStage,
}) => {
  const pillContainer = isDark
    ? 'border-slate-700/80 bg-[#0f141b]/80 text-slate-200'
    : 'border-slate-300/90 bg-white/85 text-slate-800';

  return (
    <div className="pointer-events-none flex w-full flex-col gap-2 lg:flex-row lg:items-start lg:justify-between">
      {/* Top-Left: Camera Presets + Thermal IR Toggle */}
      <div className="pointer-events-auto flex flex-wrap items-center gap-2">
        <div
          className={`flex items-center gap-0.5 rounded-full border p-1 backdrop-blur-xl ${pillContainer}`}
        >
          {CAMERA_ORDER.map((id) => {
            const active = cameraPreset === id;
            return (
              <button
                key={id}
                onClick={() => onSelectCamera(id)}
                className={`rounded-full px-2.5 py-1 text-xs font-medium transition-all ${
                  active
                    ? 'bg-sky-500 text-slate-950 shadow-sm'
                    : isDark
                      ? 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                      : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                }`}
              >
                {CAMERA_PRESETS[id].label}
              </button>
            );
          })}
        </div>

        <button
          onClick={onToggleThermalIR}
          className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium backdrop-blur-xl transition-all ${
            thermalIR
              ? 'border-orange-400/70 bg-gradient-to-r from-sky-500/25 via-amber-500/25 to-red-500/30 text-orange-200 ring-1 ring-orange-400/40'
              : `${pillContainer} hover:border-slate-500`
          }`}
        >
          <Flame
            className={`h-3.5 w-3.5 ${thermalIR ? 'text-orange-400' : 'text-slate-400'}`}
          />
          <span>Thermal IR</span>
        </button>

        <button
          onClick={onToggleCallouts}
          title="Toggle 3D Callout Labels"
          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium backdrop-blur-xl transition-all ${
            showCallouts
              ? isDark
                ? 'border-sky-500/40 bg-sky-500/15 text-sky-300'
                : 'border-sky-500/40 bg-sky-50 text-sky-700'
              : pillContainer
          }`}
        >
          <Tag className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Labels</span>
        </button>
      </div>

      {/* Top-Right: 6-Stage Interactive Walkthrough Pills */}
      <div
        className={`pointer-events-auto flex flex-wrap items-center gap-0.5 self-start rounded-full border p-1 backdrop-blur-xl lg:self-auto ${pillContainer}`}
      >
        {WALKTHROUGH_STAGES.map((st) => {
          const active = activeStage === st.id;
          return (
            <button
              key={st.id}
              onClick={() => onSelectStage(st.id)}
              className={`rounded-full px-2.5 py-1 font-mono text-[11px] font-medium transition-all ${
                active
                  ? isDark
                    ? 'bg-slate-100 text-slate-950 shadow-sm'
                    : 'bg-slate-900 text-white shadow-sm'
                  : isDark
                    ? 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                    : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {st.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
};
