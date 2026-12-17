import { SCENARIO_PRESETS, SECTOR_ORDER } from './presets';
import {
  ControlMode,
  HistorySample,
  PresetId,
  ReliabilityStatus,
  ScaleMode,
  SectorId,
  SectorState,
  SimulationState,
} from './types';

const CYCLE_DURATION_SEC = 60;
const TARGET_TJ = 59.0; // °C setpoint for PI controller
const AMBIENT_TEMP = 24.5; // °C dry cooler ambient air
const MIN_VALVE_PCT = 15;
const MAX_VALVE_PCT = 100;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function createSector(id: SectorId, slotIndex: number, initialLoad: number): SectorState {
  return {
    id,
    label: `Sector ${id}`,
    slotIndex,
    trafficLoad: initialLoad,
    effectiveLoad: initialLoad,
    dieTemp: 44 + initialLoad * 0.34,
    coldPlateTemp: 39 + initialLoad * 0.22,
    returnTemp: 38.5 + initialLoad * 0.1,
    valveOpening: 55,
    flowShare: 0.25,
    allocatedFlow: 0.32,
    piIntegral: 0,
    forecastBias: 0,
    shadowFixedDieTemp: 44 + initialLoad * 0.36,
  };
}

export function createInitialSimulationState(): SimulationState {
  const preset = SCENARIO_PRESETS.balanced;
  const sectors: Record<SectorId, SectorState> = {
    A: createSector('A', 0, preset.loads.A),
    B: createSector('B', 1, preset.loads.B),
    C: createSector('C', 2, preset.loads.C),
    D: createSector('D', 3, preset.loads.D),
  };

  // Pre-seed 40 history points so charts render immediately with meaningful data
  let state: SimulationState = {
    elapsedTime: 0,
    timelineProgress: 0,
    isPlaying: true,
    controlMode: 'intelligent',
    scaleMode: 'rack',
    activePreset: 'balanced',
    manualOverride: false,
    reliabilityStatus: 'NOMINAL',
    tripCount: 0,
    supplyTemp: 38.4,
    returnTempAvg: 44.2,
    ambientTemp: AMBIENT_TEMP,
    totalFlow: 1.28,
    pumpSpeedPct: 62,
    fanSpeedPct: 58,
    totalLoadKw: 19.6,
    coolingEffortKwh: 63.8,
    fixedEffortKwh: 70.7,
    maxDieTemp: 61.4,
    fixedMaxDieTemp: 67.2,
    dieTempDelta: -5.8,
    effortDeltaPct: -9.8,
    sectors,
    history: [],
  };

  for (let i = 0; i < 45; i++) {
    state = stepSimulation(state, 0.25, false);
  }
  state.elapsedTime = 12.4;
  state.timelineProgress = (state.elapsedTime % CYCLE_DURATION_SEC) / CYCLE_DURATION_SEC;
  return state;
}

/**
 * Computes one deterministic thermal-hydraulic simulation step (dt in seconds).
 */
export function stepSimulation(
  prev: SimulationState,
  rawDt: number,
  recordHistory = true
): SimulationState {
  const dt = clamp(rawDt, 0.005, 0.1);
  const elapsedTime = prev.elapsedTime + dt;
  const timelineProgress = (elapsedTime % CYCLE_DURATION_SEC) / CYCLE_DURATION_SEC;

  const preset = SCENARIO_PRESETS[prev.activePreset];
  const nextSectors: Record<SectorId, SectorState> = {
    A: { ...prev.sectors.A },
    B: { ...prev.sectors.B },
    C: { ...prev.sectors.C },
    D: { ...prev.sectors.D },
  };

  // Optional subtle dynamic modulation for Sector C+D Shift when not manually overridden
  for (const id of SECTOR_ORDER) {
    const s = nextSectors[id];
    let targetLoad = s.trafficLoad;
    if (!prev.manualOverride && prev.activePreset === 'sector_cd_shift') {
      const wave = Math.sin(elapsedTime * 0.65 + (id === 'C' ? 0 : 1.4)) * 8;
      if (id === 'C' || id === 'D') {
        targetLoad = clamp(preset.loads[id] + wave, 10, 100);
      }
    } else if (!prev.manualOverride && prev.activePreset === 'balanced') {
      const ripple = Math.sin(elapsedTime * 0.5 + s.slotIndex * 1.1) * 2.5;
      targetLoad = clamp(preset.loads[id] + ripple, 10, 100);
    }
    // Smooth thermal load lag
    s.effectiveLoad += (targetLoad - s.effectiveLoad) * clamp(dt * 2.4, 0, 1);

    // Forecast bias injection for Fault Test
    const targetBias = preset.injectFault
      ? id === 'B'
        ? 6.8
        : id === 'C'
          ? 5.2
          : 1.4
      : 0.25 * Math.sin(elapsedTime * 0.8 + s.slotIndex);
    s.forecastBias += (targetBias - s.forecastBias) * clamp(dt * 3.0, 0, 1);
  }

  // Aggregate compute heat load (max 40 kW across 4 sectors -> 10 kW per sector at 100%)
  const sumLoadPct = SECTOR_ORDER.reduce(
    (acc, id) => acc + nextSectors[id].effectiveLoad,
    0
  );
  const totalLoadKw = (sumLoadPct / 400) * 40.0; // 0..40 kW (or W in bench mode)
  const avgLoadRatio = sumLoadPct / 400; // 0..1

  // Reliability Gate check: trips when any sector's forecast residual exceeds 3.5 °C
  const maxResidual = Math.max(
    ...SECTOR_ORDER.map((id) => Math.abs(nextSectors[id].forecastBias))
  );
  const gateTripped = maxResidual > 3.5;

  let tripCount = prev.tripCount;
  if (gateTripped && prev.reliabilityStatus === 'NOMINAL') {
    tripCount += 1;
  }

  // Pump & Fan Speed + Total Flow
  // Fixed baseline: constant high flow (1.26 kg/s), constant high pump/fan effort
  const fixedTotalFlow = 1.26;
  const fixedPumpPct = 80;
  const fixedFanPct = 76;

  // Intelligent mode adapts pump & fan speed to aggregate thermal demand + peak die temp
  const prevMaxTj = Math.max(...SECTOR_ORDER.map((id) => prev.sectors[id].dieTemp));
  const peakStress = clamp((prevMaxTj - 54) / 26, 0, 1);

  const activePumpPct =
    prev.controlMode === 'fixed'
      ? fixedPumpPct
      : clamp(46 + avgLoadRatio * 34 + peakStress * 18, 42, 98);
  const activeFanPct =
    prev.controlMode === 'fixed'
      ? fixedFanPct
      : clamp(42 + avgLoadRatio * 36 + peakStress * 16, 38, 96);

  const pumpSpeedPct =
    prev.pumpSpeedPct + (activePumpPct - prev.pumpSpeedPct) * clamp(dt * 3.0, 0, 1);
  const fanSpeedPct =
    prev.fanSpeedPct + (activeFanPct - prev.fanSpeedPct) * clamp(dt * 2.5, 0, 1);

  // Total mass flow rate (kg/s) scales roughly linearly with VFD pump speed
  const totalFlow =
    prev.controlMode === 'fixed'
      ? fixedTotalFlow
      : clamp(0.68 + (pumpSpeedPct / 100) * 0.96, 0.72, 1.65);

  // Supply Temperature Ts from dry cooler heat rejection balance
  const fixedSupplyTemp =
    AMBIENT_TEMP + 10.0 + avgLoadRatio * 9.5 - (fixedFanPct / 100) * 2.2;
  const activeSupplyTarget =
    AMBIENT_TEMP + 9.2 + avgLoadRatio * 9.0 - (fanSpeedPct / 100) * 2.4;
  const supplyTemp =
    prev.supplyTemp + (activeSupplyTarget - prev.supplyTemp) * clamp(dt * 1.5, 0, 1);

  // Valve Opening & Flow Allocation per Sector
  if (prev.controlMode === 'fixed') {
    for (const id of SECTOR_ORDER) {
      const s = nextSectors[id];
      s.valveOpening += (45 - s.valveOpening) * clamp(dt * 4.0, 0, 1);
      s.flowShare = 0.25;
      s.allocatedFlow = totalFlow * 0.25;
      s.piIntegral = 0;
    }
  } else {
    // Intelligent Routing: ML Feedforward (unless gateTripped) + PI feedback
    const rawWeights: Record<SectorId, number> = { A: 1, B: 1, C: 1, D: 1 };

    for (const id of SECTOR_ORDER) {
      const s = nextSectors[id];
      const tempError = s.dieTemp - TARGET_TJ;
      s.piIntegral = clamp(s.piIntegral + tempError * dt * 0.35, -8, 14);

      const piTerm = clamp(0.8 * tempError + 0.45 * s.piIntegral, -10, 28);
      // Feedforward uses trafficLoad directly when ML gate is nominal; falls back to PI-only when tripped
      const ffWeight = gateTripped ? 0 : Math.pow(s.effectiveLoad / 100, 1.75) * 4.2;
      const piWeight = Math.exp(clamp(piTerm * 0.085, -1.2, 2.2));
      rawWeights[id] = 0.22 + ffWeight + (gateTripped ? piWeight * 1.65 : piWeight * 0.85);
    }

    const weightSum = SECTOR_ORDER.reduce((acc, id) => acc + rawWeights[id], 0);
    // Normalize shares with safety floor (at least 10% of total flow)
    const minShare = 0.1;
    const distributable = 1 - minShare * 4;
    const targetShares: Record<SectorId, number> = { A: 0.25, B: 0.25, C: 0.25, D: 0.25 };

    for (const id of SECTOR_ORDER) {
      targetShares[id] = minShare + distributable * (rawWeights[id] / weightSum);
    }

    const maxShare = Math.max(...SECTOR_ORDER.map((id) => targetShares[id]));
    for (const id of SECTOR_ORDER) {
      const s = nextSectors[id];
      s.flowShare += (targetShares[id] - s.flowShare) * clamp(dt * 4.2, 0, 1);
      s.allocatedFlow = totalFlow * s.flowShare;

      // Map flowShare to physical valve opening 15%..100%
      const relativeValve =
        MIN_VALVE_PCT +
        ((s.flowShare - minShare) / Math.max(0.08, maxShare - minShare)) *
          (MAX_VALVE_PCT - MIN_VALVE_PCT);
      const targetValve = clamp(relativeValve, MIN_VALVE_PCT, MAX_VALVE_PCT);
      s.valveOpening += (targetValve - s.valveOpening) * clamp(dt * 4.5, 0, 1);
    }
  }

  // Thermal model per sector (plus parallel Fixed Flow shadow for exact delta KPIs)
  let maxDieTemp = 0;
  let fixedMaxDieTemp = 0;
  let returnWeightedSum = 0;

  for (const id of SECTOR_ORDER) {
    const s = nextSectors[id];
    const qKw = (s.effectiveLoad / 100) * 10.0; // up to 10 kW per sector

    // Active mode thermal resistance decreases as allocatedFlow increases (Nu ~ Re^0.65)
    const rConvActive = 1.65 / Math.pow(Math.max(0.1, s.allocatedFlow), 0.58);
    const rTim = 0.85; // TIM + silicon spread resistance (°C / kW)
    const targetColdPlate = supplyTemp + qKw * rConvActive * 0.68;
    const targetDie = targetColdPlate + qKw * (rTim + 0.32 * rConvActive);
    const targetReturn = supplyTemp + (qKw / Math.max(0.12, s.allocatedFlow * 4.18)) * 1.15;

    s.coldPlateTemp += (targetColdPlate - s.coldPlateTemp) * clamp(dt * 1.9, 0, 1);
    s.dieTemp += (targetDie - s.dieTemp) * clamp(dt * 2.1, 0, 1);
    s.returnTemp += (targetReturn - s.returnTemp) * clamp(dt * 2.0, 0, 1);

    // Parallel Fixed Flow shadow (25% equal flow = 0.315 kg/s)
    const fixedFlowSector = fixedTotalFlow * 0.25;
    const rConvFixed = 1.65 / Math.pow(fixedFlowSector, 0.58);
    const fixedTargetDie =
      fixedSupplyTemp + qKw * (rTim + rConvFixed * 1.0);
    s.shadowFixedDieTemp +=
      (fixedTargetDie - s.shadowFixedDieTemp) * clamp(dt * 2.1, 0, 1);

    if (s.dieTemp > maxDieTemp) maxDieTemp = s.dieTemp;
    if (s.shadowFixedDieTemp > fixedMaxDieTemp) {
      fixedMaxDieTemp = s.shadowFixedDieTemp;
    }
    returnWeightedSum += s.returnTemp * s.allocatedFlow;
  }

  const returnTempAvg = returnWeightedSum / Math.max(0.2, totalFlow);

  // Power / Cooling Effort (Pump affinity law ~ speed^2.6 + Dry Cooler fans ~ speed^2.4)
  // Scaled to realistic facility daily kWh equivalent (~60-78 kWh)
  const fixedEffortKwh =
    24 *
    (1.55 * Math.pow(fixedPumpPct / 100, 2.5) +
      2.65 * Math.pow(fixedFanPct / 100, 2.3) +
      0.85);
  const activeEffortKwh =
    prev.controlMode === 'fixed'
      ? fixedEffortKwh
      : 24 *
        (1.55 * Math.pow(pumpSpeedPct / 100, 2.5) +
          2.65 * Math.pow(fanSpeedPct / 100, 2.3) +
          0.85);

  const coolingEffortKwh =
    prev.coolingEffortKwh +
    (activeEffortKwh - prev.coolingEffortKwh) * clamp(dt * 2.5, 0, 1);

  const dieTempDelta = maxDieTemp - fixedMaxDieTemp;
  const effortDeltaPct = ((coolingEffortKwh - fixedEffortKwh) / fixedEffortKwh) * 100;

  let reliabilityStatus: ReliabilityStatus = 'NOMINAL';
  if (maxDieTemp >= 84) {
    reliabilityStatus = 'ALARM';
  } else if (gateTripped) {
    reliabilityStatus = 'FALLBACK_PI';
  }

  // Record history roughly every 0.25s
  let history = prev.history;
  if (recordHistory) {
    const lastT = history.length > 0 ? history[history.length - 1].t : -1;
    if (elapsedTime - lastT >= 0.24) {
      const sample: HistorySample = {
        t: Number(elapsedTime.toFixed(2)),
        maxDieTemp: Number(maxDieTemp.toFixed(2)),
        fixedMaxDieTemp: Number(fixedMaxDieTemp.toFixed(2)),
        supplyTemp: Number(supplyTemp.toFixed(2)),
        totalFlow: Number(totalFlow.toFixed(3)),
        coolingEffortKwh: Number(coolingEffortKwh.toFixed(2)),
        fixedEffortKwh: Number(fixedEffortKwh.toFixed(2)),
        sectorTemps: {
          A: Number(nextSectors.A.dieTemp.toFixed(2)),
          B: Number(nextSectors.B.dieTemp.toFixed(2)),
          C: Number(nextSectors.C.dieTemp.toFixed(2)),
          D: Number(nextSectors.D.dieTemp.toFixed(2)),
        },
        sectorValves: {
          A: Number(nextSectors.A.valveOpening.toFixed(1)),
          B: Number(nextSectors.B.valveOpening.toFixed(1)),
          C: Number(nextSectors.C.valveOpening.toFixed(1)),
          D: Number(nextSectors.D.valveOpening.toFixed(1)),
        },
        sectorLoads: {
          A: Number(nextSectors.A.effectiveLoad.toFixed(1)),
          B: Number(nextSectors.B.effectiveLoad.toFixed(1)),
          C: Number(nextSectors.C.effectiveLoad.toFixed(1)),
          D: Number(nextSectors.D.effectiveLoad.toFixed(1)),
        },
      };
      history = [...history.slice(-119), sample];
    }
  }

  return {
    ...prev,
    elapsedTime,
    timelineProgress,
    reliabilityStatus,
    tripCount,
    supplyTemp,
    returnTempAvg,
    totalFlow,
    pumpSpeedPct,
    fanSpeedPct,
    totalLoadKw,
    coolingEffortKwh,
    fixedEffortKwh,
    maxDieTemp,
    fixedMaxDieTemp,
    dieTempDelta,
    effortDeltaPct,
    sectors: nextSectors,
    history,
  };
}

export function applyPreset(state: SimulationState, presetId: PresetId): SimulationState {
  const preset = SCENARIO_PRESETS[presetId];
  const sectors: Record<SectorId, SectorState> = { ...state.sectors };
  for (const id of SECTOR_ORDER) {
    sectors[id] = {
      ...sectors[id],
      trafficLoad: preset.loads[id],
    };
  }
  return {
    ...state,
    activePreset: presetId,
    manualOverride: false,
    sectors,
  };
}

export function setSectorTrafficLoad(
  state: SimulationState,
  sectorId: SectorId,
  load: number
): SimulationState {
  return {
    ...state,
    manualOverride: true,
    sectors: {
      ...state.sectors,
      [sectorId]: {
        ...state.sectors[sectorId],
        trafficLoad: clamp(load, 0, 100),
      },
    },
  };
}

export function setControlMode(
  state: SimulationState,
  controlMode: ControlMode
): SimulationState {
  return { ...state, controlMode };
}

export function setScaleMode(
  state: SimulationState,
  scaleMode: ScaleMode
): SimulationState {
  return { ...state, scaleMode };
}
