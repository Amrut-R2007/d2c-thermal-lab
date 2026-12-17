import React, { useEffect, useState } from 'react';
import {
  CAMERA_PRESETS,
  WALKTHROUGH_STAGES,
} from './simulation/presets';
import {
  applyPreset,
  createInitialSimulationState,
  setControlMode,
  setScaleMode,
  setSectorTrafficLoad,
  stepSimulation,
} from './simulation/thermalEngine';
import {
  CameraPresetId,
  ControlMode,
  NavTabId,
  PresetId,
  ScaleMode,
  SectorId,
  SimulationState,
  WalkthroughStageId,
} from './simulation/types';
import { ThermalScene } from './components/scene/ThermalScene';
import { TopNavBar } from './components/hud/TopNavBar';
import { KpiStrip } from './components/hud/KpiStrip';
import { ViewportControls } from './components/hud/ViewportControls';
import { BottomInfoCard } from './components/hud/BottomInfoCard';
import { TimelineScrubber } from './components/hud/TimelineScrubber';
import { AnalyticsOverlay } from './components/views/AnalyticsOverlay';

export function App() {
  const [sim, setSim] = useState<SimulationState>(() =>
    createInitialSimulationState()
  );
  const [isDark, setIsDark] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTabId>('rack');
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('isometric');
  const [activeStage, setActiveStage] = useState<WalkthroughStageId>(1);
  const [thermalIR, setThermalIR] = useState(false);
  const [showCallouts, setShowCallouts] = useState(true);

  const [cameraPos, setCameraPos] = useState<[number, number, number]>(
    CAMERA_PRESETS.isometric.position
  );
  const [cameraTarget, setCameraTarget] = useState<[number, number, number]>(
    CAMERA_PRESETS.isometric.target
  );
  const [cameraTransitionKey, setCameraTransitionKey] = useState(0);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add('dark');
    else root.classList.remove('dark');
  }, [isDark]);

  // Deterministic ~60 fps simulation loop (updates React state at ~30 Hz for buttery UI + smooth 60fps Three.js frame loop)
  useEffect(() => {
    if (!sim.isPlaying) return;
    let rafId = 0;
    let lastTime = performance.now();
    let uiAccum = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      uiAccum += dt;

      if (uiAccum >= 0.032) {
        const stepDt = uiAccum;
        uiAccum = 0;
        setSim((prev) => (prev.isPlaying ? stepSimulation(prev, stepDt) : prev));
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sim.isPlaying]);

  const handleSelectCamera = (preset: CameraPresetId) => {
    setCameraPreset(preset);
    setCameraPos(CAMERA_PRESETS[preset].position);
    setCameraTarget(CAMERA_PRESETS[preset].target);
    setCameraTransitionKey((k) => k + 1);
  };

  const handleSelectStage = (stageId: WalkthroughStageId) => {
    setActiveStage(stageId);
    const stage = WALKTHROUGH_STAGES.find((s) => s.id === stageId);
    if (stage) {
      setCameraPos(stage.cameraPosition);
      setCameraTarget(stage.cameraTarget);
      setCameraTransitionKey((k) => k + 1);
      if (stageId === 2 || stageId === 3) {
        setCameraPreset('cutaway');
      } else if (stageId === 6) {
        setCameraPreset('isometric');
      }
    }
  };

  const handleTogglePlay = () => {
    setSim((prev) => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const handleScrub = (progress: number) => {
    // Scrubbing steps simulation forward cleanly or updates timeline position
    setSim((prev) => {
      const targetTime = progress * 60;
      const delta = Math.max(0.05, Math.abs(targetTime - (prev.elapsedTime % 60)));
      const stepped = stepSimulation(prev, Math.min(0.1, delta), true);
      return {
        ...stepped,
        elapsedTime: targetTime,
        timelineProgress: progress,
      };
    });
  };

  const handleReset = () => {
    setSim(createInitialSimulationState());
  };

  const handleChangeControlMode = (mode: ControlMode) => {
    setSim((prev) => setControlMode(prev, mode));
  };

  const handleChangeScaleMode = (scale: ScaleMode) => {
    setSim((prev) => setScaleMode(prev, scale));
  };

  const handleSelectPreset = (preset: PresetId) => {
    setSim((prev) => applyPreset(prev, preset));
  };

  const handleChangeSectorLoad = (sector: SectorId, load: number) => {
    setSim((prev) => setSectorTrafficLoad(prev, sector, load));
  };

  const currentStageObj =
    WALKTHROUGH_STAGES.find((s) => s.id === activeStage) ?? WALKTHROUGH_STAGES[0];

  return (
    <div
      className={`relative h-screen w-screen overflow-hidden font-sans ${
        isDark ? 'bg-[#0f141b] text-slate-100' : 'bg-slate-200 text-slate-900'
      }`}
    >
      {/* Full-Viewport 3D CAD Canvas */}
      <div className="absolute inset-0 z-0">
        <ThermalScene
          sim={sim}
          isDark={isDark}
          thermalIR={thermalIR}
          cameraPreset={cameraPreset}
          cameraPos={cameraPos}
          cameraTarget={cameraTarget}
          cameraTransitionKey={cameraTransitionKey}
          highlightSubsystem={
            activeTab === 'rack' ? currentStageObj.highlightSubsystem : null
          }
          showCallouts={showCallouts && activeTab === 'rack'}
        />
      </div>

      {/* Top Navigation Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30">
        <TopNavBar
          sim={sim}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isDark={isDark}
          onToggleTheme={() => setIsDark((d) => !d)}
        />
      </div>

      {/* Main 3D Viewport HUD Layer */}
      {activeTab === 'rack' && (
        <div className="pointer-events-none fixed inset-x-0 top-12 bottom-0 z-20 flex flex-col justify-between p-3 sm:p-4">
          {/* Upper HUD: Camera Controls + Walkthrough Pills + KPI Strip */}
          <div className="flex flex-col gap-2.5">
            <ViewportControls
              isDark={isDark}
              cameraPreset={cameraPreset}
              onSelectCamera={handleSelectCamera}
              thermalIR={thermalIR}
              onToggleThermalIR={() => setThermalIR((v) => !v)}
              showCallouts={showCallouts}
              onToggleCallouts={() => setShowCallouts((v) => !v)}
              activeStage={activeStage}
              onSelectStage={handleSelectStage}
            />
            <div className="flex justify-end">
              <KpiStrip sim={sim} isDark={isDark} />
            </div>
          </div>

          {/* Lower HUD: Bottom-Left Info Card + Bottom-Right Scrubber */}
          <div className="flex flex-col-reverse items-start justify-between gap-3 sm:flex-row sm:items-end">
            <BottomInfoCard
              sim={sim}
              isDark={isDark}
              activeStage={activeStage}
              onChangeControlMode={handleChangeControlMode}
              onChangeScaleMode={handleChangeScaleMode}
              onSelectPreset={handleSelectPreset}
              onChangeSectorLoad={handleChangeSectorLoad}
            />
            <div className="self-end">
              <TimelineScrubber
                sim={sim}
                isDark={isDark}
                onTogglePlay={handleTogglePlay}
                onScrub={handleScrub}
                onReset={handleReset}
              />
            </div>
          </div>
        </div>
      )}

      {/* Analytical Tabs Overlay */}
      {activeTab !== 'rack' && (
        <AnalyticsOverlay
          sim={sim}
          activeTab={activeTab}
          isDark={isDark}
          onClose={() => setActiveTab('rack')}
          onChangeControlMode={handleChangeControlMode}
          onSelectPreset={handleSelectPreset}
          onChangeSectorLoad={handleChangeSectorLoad}
        />
      )}
    </div>
  );
}

export default App;
