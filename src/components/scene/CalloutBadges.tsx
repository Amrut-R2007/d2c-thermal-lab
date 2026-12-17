import React from 'react';
import { Html } from '@react-three/drei';
import { ReliabilityStatus, WalkthroughStage } from '../../simulation/types';

interface CalloutBadgesProps {
  visible: boolean;
  isDark: boolean;
  reliabilityStatus: ReliabilityStatus;
  highlightSubsystem: WalkthroughStage['highlightSubsystem'] | null;
}

interface BadgeDef {
  id: string;
  label: string;
  sublabel?: string;
  position: [number, number, number];
  subsystem: WalkthroughStage['highlightSubsystem'];
  dotColor: string;
}

export const CalloutBadges: React.FC<CalloutBadgesProps> = ({
  visible,
  isDark,
  reliabilityStatus,
  highlightSubsystem,
}) => {
  if (!visible) return null;

  const interlockDot =
    reliabilityStatus === 'NOMINAL'
      ? 'bg-emerald-400'
      : reliabilityStatus === 'FALLBACK_PI'
        ? 'bg-amber-400'
        : 'bg-red-500';

  const badges: BadgeDef[] = [
    {
      id: 'rack',
      label: 'D2C Rack · 4 Sectors',
      position: [-2.4, 4.18, 0.15],
      subsystem: 'rack',
      dotColor: 'bg-sky-400',
    },
    {
      id: 'valves',
      label: 'Smart Routing Valves',
      position: [-3.82, 2.55, 0.72],
      subsystem: 'valves',
      dotColor: 'bg-cyan-400',
    },
    {
      id: 'interlock',
      label: 'Safety Interlock',
      position: [-0.35, 3.05, -1.25],
      subsystem: 'sensors',
      dotColor: interlockDot,
    },
    {
      id: 'pump',
      label: 'VFD CDU Pump',
      position: [0.72, 1.38, 0.55],
      subsystem: 'cdu',
      dotColor: 'bg-sky-400',
    },
    {
      id: 'hx',
      label: '316L Plate HX',
      position: [2.12, 1.68, -0.2],
      subsystem: 'cdu',
      dotColor: 'bg-amber-400',
    },
    {
      id: 'cooler',
      label: 'Dry Cooler',
      position: [3.72, 2.45, 0.15],
      subsystem: 'cdu',
      dotColor: 'bg-slate-300',
    },
  ];

  return (
    <group>
      {badges.map((b) => {
        const isActive = highlightSubsystem === b.subsystem;
        return (
          <Html
            key={b.id}
            position={b.position}
            center
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-tight shadow-lg backdrop-blur-md transition-all duration-300 ${
                isDark
                  ? isActive
                    ? 'border-sky-400/70 bg-slate-900/95 text-sky-100 ring-2 ring-sky-400/25'
                    : 'border-slate-700/80 bg-[#0f141b]/88 text-slate-200'
                  : isActive
                    ? 'border-sky-600/70 bg-white/95 text-slate-900 ring-2 ring-sky-500/25'
                    : 'border-slate-300/90 bg-white/88 text-slate-800'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${b.dotColor}`} />
              <span>{b.label}</span>
            </div>
          </Html>
        );
      })}
    </group>
  );
};
