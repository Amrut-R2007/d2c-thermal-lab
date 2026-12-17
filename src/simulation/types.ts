export type SectorId = 'A' | 'B' | 'C' | 'D';

export type ControlMode = 'intelligent' | 'fixed';

export type ScaleMode = 'rack' | 'bench';

export type PresetId =
  | 'balanced'
  | 'sector_b_burst'
  | 'sector_cd_shift'
  | 'forecast_fault';

export type CameraPresetId = 'isometric' | 'cutaway' | 'top' | 'manifold';

export type NavTabId = 'rack' | 'thermal' | 'routing' | 'benchmark';

export type WalkthroughStageId = 1 | 2 | 3 | 4 | 5 | 6;

export type ReliabilityStatus = 'NOMINAL' | 'FALLBACK_PI' | 'ALARM';

export interface SectorState {
  id: SectorId;
  label: string;
  slotIndex: number; // 0 = top (A), 3 = bottom (D)
  trafficLoad: number; // 0..100 %
  effectiveLoad: number; // smoothed 0..100 %
  dieTemp: number; // °C
  coldPlateTemp: number; // °C
  returnTemp: number; // °C
  valveOpening: number; // 15..100 %
  flowShare: number; // 0..1 fraction of total flow
  allocatedFlow: number; // kg/s (or L/min scaled)
  piIntegral: number;
  forecastBias: number; // °C residual
  shadowFixedDieTemp: number; // °C under fixed-flow baseline
}

export interface HistorySample {
  t: number;
  maxDieTemp: number;
  fixedMaxDieTemp: number;
  supplyTemp: number;
  totalFlow: number;
  coolingEffortKwh: number;
  fixedEffortKwh: number;
  sectorTemps: Record<SectorId, number>;
  sectorValves: Record<SectorId, number>;
  sectorLoads: Record<SectorId, number>;
}

export interface SimulationState {
  elapsedTime: number;
  timelineProgress: number; // 0..1 (loops or scrubs across 60s cycle)
  isPlaying: boolean;
  controlMode: ControlMode;
  scaleMode: ScaleMode;
  activePreset: PresetId;
  manualOverride: boolean;
  reliabilityStatus: ReliabilityStatus;
  tripCount: number;
  supplyTemp: number; // °C (e.g. 38.4)
  returnTempAvg: number; // °C
  ambientTemp: number; // °C
  totalFlow: number; // kg/s (nominal ~1.28)
  pumpSpeedPct: number; // 0..100 %
  fanSpeedPct: number; // 0..100 %
  totalLoadKw: number; // kW (or W in bench mode)
  coolingEffortKwh: number; // projected daily/session kWh metric
  fixedEffortKwh: number;
  maxDieTemp: number;
  fixedMaxDieTemp: number;
  dieTempDelta: number; // intelligent - fixed (negative is cooler)
  effortDeltaPct: number; // % vs fixed (negative is savings)
  sectors: Record<SectorId, SectorState>;
  history: HistorySample[];
}

export interface WalkthroughStage {
  id: WalkthroughStageId;
  shortLabel: string;
  title: string;
  description: string;
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  highlightSubsystem:
    | 'rack'
    | 'coldplates'
    | 'valves'
    | 'cdu'
    | 'sensors'
    | 'routing';
}
