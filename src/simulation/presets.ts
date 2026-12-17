import {
  CameraPresetId,
  PresetId,
  SectorId,
  WalkthroughStage,
} from './types';

export interface ScenarioPreset {
  id: PresetId;
  name: string;
  shortName: string;
  badge: string;
  description: string;
  loads: Record<SectorId, number>;
  injectFault: boolean;
}

export const SCENARIO_PRESETS: Record<PresetId, ScenarioPreset> = {
  balanced: {
    id: 'balanced',
    name: 'Balanced Nominal',
    shortName: 'Balanced',
    badge: 'Nominal',
    description: 'Uniform ~50% inference load across Sectors A–D.',
    loads: { A: 48, B: 52, C: 46, D: 50 },
    injectFault: false,
  },
  sector_b_burst: {
    id: 'sector_b_burst',
    name: 'Sector B AI Burst',
    shortName: 'Sector B Burst',
    badge: 'Spike 95%',
    description:
      'Training burst spikes Sector B to 95% heat load while A/C/D idle.',
    loads: { A: 26, B: 95, C: 28, D: 24 },
    injectFault: false,
  },
  sector_cd_shift: {
    id: 'sector_cd_shift',
    name: 'Sector C+D Shift',
    shortName: 'C+D Shift',
    badge: 'Migration',
    description:
      'Workload migrates to lower compute sectors C (88%) and D (84%).',
    loads: { A: 22, B: 26, C: 88, D: 84 },
    injectFault: false,
  },
  forecast_fault: {
    id: 'forecast_fault',
    name: 'Forecast Fault Test',
    shortName: 'Fault Test',
    badge: 'Gate Trip',
    description:
      'Injects +6.8 °C ML forecast bias to verify Reliability Gate fallback to PI.',
    loads: { A: 38, B: 82, C: 74, D: 34 },
    injectFault: true,
  },
};

export const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; position: [number, number, number]; target: [number, number, number] }
> = {
  isometric: {
    label: 'Isometric',
    position: [7.6, 5.1, 8.2],
    target: [0.5, 1.85, 0],
  },
  cutaway: {
    label: 'Cutaway',
    position: [-2.8, 2.5, 5.8],
    target: [-2.5, 2.0, 0],
  },
  top: {
    label: 'Top',
    position: [0.5, 10.5, 2.2],
    target: [0.5, 1.4, 0],
  },
  manifold: {
    label: 'Manifold',
    position: [-5.6, 2.6, 3.8],
    target: [-2.4, 2.0, -0.3],
  },
};

export const WALKTHROUGH_STAGES: WalkthroughStage[] = [
  {
    id: 1,
    shortLabel: '1 Rack',
    title: 'Multi-Sector D2C GPU Server Rack',
    description:
      '4 stacked compute sectors housing 8 GPU blades behind translucent CAD glazing. Heat loads are independently monitored per sector.',
    cameraPosition: [-5.4, 3.4, 6.2],
    cameraTarget: [-2.5, 2.0, 0],
    highlightSubsystem: 'rack',
  },
  {
    id: 2,
    shortLabel: '2 Cold Plates',
    title: 'Machined D2C Micro-Channel Cold Plates',
    description:
      'High-conductivity aluminium micro-channel cold plates sit directly on each silicon die, capturing heat with minimal thermal resistance.',
    cameraPosition: [-2.1, 2.8, 4.1],
    cameraTarget: [-2.5, 2.2, 0.2],
    highlightSubsystem: 'coldplates',
  },
  {
    id: 3,
    shortLabel: '3 Valves',
    title: 'Proportional 3-Way Sector Routing Valves',
    description:
      'Motorized proportional actuators on each sector inlet modulate from 15% to 100%, diverting coolant toward high-traffic dies in real time.',
    cameraPosition: [-4.9, 2.4, 3.4],
    cameraTarget: [-3.4, 2.0, 0.15],
    highlightSubsystem: 'valves',
  },
  {
    id: 4,
    shortLabel: '4 CDU',
    title: 'VFD CDU Pump, 316L Plate HX & Dry Cooler',
    description:
      'Variable-frequency centrifugal pump circulates coolant through a 316L stainless plate heat exchanger to a dual-fan dry cooler.',
    cameraPosition: [4.6, 3.2, 5.9],
    cameraTarget: [2.4, 1.35, 0],
    highlightSubsystem: 'cdu',
  },
  {
    id: 5,
    shortLabel: '5 Sensors',
    title: 'Thermal Telemetry & Safety Interlock Pillar',
    description:
      'Hardware KSD301 thermal watchdog & Reliability Gate continuously validate ML forecasts against live die sensors before actuating valves.',
    cameraPosition: [-0.8, 3.5, 5.2],
    cameraTarget: [-1.1, 2.1, -1.3],
    highlightSubsystem: 'sensors',
  },
  {
    id: 6,
    shortLabel: '6 ML + Routing',
    title: 'Traffic-Aware ML Feedforward + PI Control',
    description:
      'Predictive traffic weighting anticipates AI compute bursts and pre-opens sector valves, cutting peak Die Tj and pump/fan kWh effort.',
    cameraPosition: [7.6, 5.1, 8.2],
    cameraTarget: [0.5, 1.85, 0],
    highlightSubsystem: 'routing',
  },
];

export const SECTOR_ORDER: SectorId[] = ['A', 'B', 'C', 'D'];
