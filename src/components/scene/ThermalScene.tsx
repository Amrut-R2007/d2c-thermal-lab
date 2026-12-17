import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  CameraPresetId,
  SimulationState,
  WalkthroughStage,
} from '../../simulation/types';
import { returnTempToColor, tempToIRHex } from '../../utils/thermalColor';
import { EngineeringFloor } from './EngineeringFloor';
import { ServerRack } from './ServerRack';
import { CoolingPlant } from './CoolingPlant';
import { FluidPipe } from './FluidLoop';
import { CalloutBadges } from './CalloutBadges';

interface CameraRigProps {
  targetPos: [number, number, number];
  targetLookAt: [number, number, number];
  transitionKey: number;
}

const CameraRig: React.FC<CameraRigProps> = ({
  targetPos,
  targetLookAt,
  transitionKey,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const isAnimatingRef = useRef(false);
  const goalPos = useRef(new THREE.Vector3(...targetPos));
  const goalTarget = useRef(new THREE.Vector3(...targetLookAt));

  useEffect(() => {
    goalPos.current.set(...targetPos);
    goalTarget.current.set(...targetLookAt);
    isAnimatingRef.current = true;
  }, [targetPos, targetLookAt, transitionKey]);

  useFrame((_, delta) => {
    if (!isAnimatingRef.current || !controlsRef.current) return;
    const t = Math.min(1, delta * 4.5);
    camera.position.lerp(goalPos.current, t);
    controlsRef.current.target.lerp(goalTarget.current, t);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(goalPos.current) < 0.03 &&
      controlsRef.current.target.distanceTo(goalTarget.current) < 0.03
    ) {
      isAnimatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={2.8}
      maxDistance={18}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        // Yield control immediately when the user orbits or zooms manually
        isAnimatingRef.current = false;
      }}
    />
  );
};

interface ThermalSceneProps {
  sim: SimulationState;
  isDark: boolean;
  thermalIR: boolean;
  cameraPreset: CameraPresetId;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  cameraTransitionKey: number;
  highlightSubsystem: WalkthroughStage['highlightSubsystem'] | null;
  showCallouts: boolean;
}

export const ThermalScene: React.FC<ThermalSceneProps> = ({
  sim,
  isDark,
  thermalIR,
  cameraPreset,
  cameraPos,
  cameraTarget,
  cameraTransitionKey,
  highlightSubsystem,
  showCallouts,
}) => {
  const mainFlowSpeed = 0.35 + (sim.totalFlow / 1.65) * 0.95;
  const fanFlowSpeed = 0.35 + (sim.fanSpeedPct / 100) * 0.9;
  const warmMainColor = thermalIR
    ? tempToIRHex(sim.returnTempAvg, 34, 60)
    : returnTempToColor(sim.returnTempAvg);

  return (
    <div className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [7.6, 5.1, 8.2], fov: 40, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={[isDark ? '#0f141b' : '#e2e8f0']} />
        <fog attach="fog" args={[isDark ? '#0f141b' : '#e2e8f0', 18, 42]} />

        {/* Clean Studio CAD Lighting */}
        <ambientLight intensity={isDark ? 0.65 : 0.95} />
        <directionalLight
          position={[7, 11, 8]}
          intensity={isDark ? 1.65 : 1.85}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-near={1}
          shadow-camera-far={28}
          shadow-camera-left={-7}
          shadow-camera-right={7}
          shadow-camera-top={7}
          shadow-camera-bottom={-7}
          shadow-bias={-0.0004}
        />
        <directionalLight
          position={[-8, 6, -5]}
          intensity={0.65}
          color="#93c5fd"
        />
        <pointLight position={[-2.4, 2.3, 1.5]} intensity={0.45} color="#38bdf8" />

        <CameraRig
          targetPos={cameraPos}
          targetLookAt={cameraTarget}
          transitionKey={cameraTransitionKey}
        />

        <EngineeringFloor isDark={isDark} />

        <ServerRack
          sectors={sim.sectors}
          thermalIR={thermalIR}
          isCutaway={cameraPreset === 'cutaway'}
          highlightSubsystem={highlightSubsystem}
        />

        <CoolingPlant
          pumpSpeedPct={sim.pumpSpeedPct}
          fanSpeedPct={sim.fanSpeedPct}
          reliabilityStatus={sim.reliabilityStatus}
          highlightSubsystem={highlightSubsystem}
        />

        {/* ==================== INTER-UNIT FLUID LOOP ==================== */}
        {/* 1. Supply Main: VFD Pump -> Rack Left Supply Manifold */}
        <FluidPipe
          points={[
            [0.77, 0.68, 0.65],
            [0.77, 0.22, 0.95],
            [-1.65, 0.22, 0.95],
            [-3.62, 0.22, 0.78],
            [-3.62, 0.36, 0.42],
          ]}
          color="#38bdf8"
          radius={0.04}
          flowRate={mainFlowSpeed}
          particleCount={16}
          glowIntensity={1.05}
          particleRadius={0.028}
        />

        {/* 2. Warm Return Main: Rack Right Return Manifold -> 316L Plate HX Primary Inlet */}
        <FluidPipe
          points={[
            [-1.18, 0.36, 0.42],
            [-1.18, 0.22, 0.12],
            [0.15, 0.22, -0.04],
            [1.35, 0.22, -0.04],
            [1.52, 1.18, -0.04],
            [1.76, 1.18, -0.04],
          ]}
          color={warmMainColor}
          radius={0.04}
          flowRate={mainFlowSpeed}
          particleCount={16}
          glowIntensity={1.1}
          particleRadius={0.028}
        />

        {/* 3. Chilled Primary Return: 316L Plate HX Primary Outlet -> VFD Pump Suction */}
        <FluidPipe
          points={[
            [1.76, 0.4, -0.04],
            [1.35, 0.4, -0.04],
            [1.22, 0.42, 0.65],
            [0.98, 0.44, 0.65],
          ]}
          color="#38bdf8"
          radius={0.038}
          flowRate={mainFlowSpeed}
          particleCount={9}
          glowIntensity={0.95}
          particleRadius={0.026}
        />

        {/* 4. Secondary Hot Loop: 316L Plate HX -> Dry Cooler Top */}
        <FluidPipe
          points={[
            [2.48, 1.18, -0.34],
            [2.78, 1.18, -0.34],
            [2.92, 1.56, -0.25],
            [3.08, 1.56, -0.25],
          ]}
          color="#fb923c"
          radius={0.036}
          flowRate={fanFlowSpeed}
          particleCount={8}
          glowIntensity={0.95}
          particleRadius={0.025}
        />

        {/* 5. Secondary Cooled Loop: Dry Cooler Bottom -> 316L Plate HX */}
        <FluidPipe
          points={[
            [3.08, 0.42, -0.25],
            [2.85, 0.42, -0.34],
            [2.48, 0.4, -0.34],
          ]}
          color="#38bdf8"
          radius={0.036}
          flowRate={fanFlowSpeed}
          particleCount={8}
          glowIntensity={0.95}
          particleRadius={0.025}
        />

        <CalloutBadges
          visible={showCallouts}
          isDark={isDark}
          reliabilityStatus={sim.reliabilityStatus}
          highlightSubsystem={highlightSubsystem}
        />
      </Canvas>
    </div>
  );
};
