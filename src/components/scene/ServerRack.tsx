import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { SectorState, WalkthroughStage } from '../../simulation/types';
import { SECTOR_ORDER } from '../../simulation/presets';
import { returnTempToColor, tempToIRHex } from '../../utils/thermalColor';
import { FluidPipe } from './FluidLoop';

interface ServerRackProps {
  sectors: Record<'A' | 'B' | 'C' | 'D', SectorState>;
  thermalIR: boolean;
  isCutaway: boolean;
  highlightSubsystem: WalkthroughStage['highlightSubsystem'] | null;
}

// Rack center at x = -2.4, z = 0
const RACK_X = -2.4;
const SECTOR_Y: Record<'A' | 'B' | 'C' | 'D', number> = {
  A: 3.16,
  B: 2.38,
  C: 1.6,
  D: 0.82,
};

const SUPPLY_MANIFOLD_X = -3.62;
const RETURN_MANIFOLD_X = -1.18;
const MANIFOLD_Z = 0.42;

export const ServerRack: React.FC<ServerRackProps> = ({
  sectors,
  thermalIR,
  isCutaway,
  highlightSubsystem,
}) => {
  const valveRingRefs = useRef<Record<string, THREE.Mesh | null>>({});
  const plumeRefs = useRef<Record<string, THREE.Mesh | null>>({});

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    for (const id of SECTOR_ORDER) {
      const s = sectors[id];
      const ring = valveRingRefs.current[id];
      if (ring) {
        const pulse = 1 + Math.sin(t * (2.5 + s.valveOpening * 0.04)) * 0.06;
        ring.scale.set(pulse, pulse, 1);
      }
      const plume = plumeRefs.current[id];
      if (plume) {
        const loadNorm = s.effectiveLoad / 100;
        const pScale = 0.85 + loadNorm * 0.45 + Math.sin(t * 3.2 + s.slotIndex) * 0.06;
        plume.scale.set(pScale, pScale, 1);
      }
    }
  });

  const highlightRack = highlightSubsystem === 'rack';
  const highlightColdPlates = highlightSubsystem === 'coldplates';
  const highlightValves = highlightSubsystem === 'valves';

  return (
    <group>
      {/* Rack Base Plinth */}
      <mesh position={[RACK_X, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.16, 0.16, 1.7]} />
        <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.45} />
      </mesh>

      {/* Rack Top Roof Cap */}
      <mesh position={[RACK_X, 3.84, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.16, 0.14, 1.7]} />
        <meshStandardMaterial
          color={highlightRack ? '#475569' : '#334155'}
          metalness={0.5}
          roughness={0.4}
        />
      </mesh>

      {/* 4 Structural Corner Posts */}
      {[
        [-1.02, -0.78],
        [1.02, -0.78],
        [-1.02, 0.78],
        [1.02, 0.78],
      ].map(([dx, dz], idx) => (
        <mesh key={idx} position={[RACK_X + dx, 1.98, dz]} castShadow>
          <boxGeometry args={[0.1, 3.56, 0.1]} />
          <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.32} />
        </mesh>
      ))}

      {/* Back Matte Perforated Panel */}
      <mesh position={[RACK_X, 1.98, -0.78]} receiveShadow>
        <boxGeometry args={[1.94, 3.52, 0.04]} />
        <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.65} />
      </mesh>

      {/* Translucent Side & Front CAD Glazing (hidden or ultra-sheer in Cutaway mode) */}
      {!isCutaway && (
        <>
          <mesh position={[RACK_X, 1.98, 0.8]}>
            <boxGeometry args={[1.94, 3.5, 0.02]} />
            <meshPhysicalMaterial
              color="#94a3b8"
              transparent
              opacity={0.11}
              roughness={0.15}
              metalness={0.1}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[RACK_X + 1.04, 1.98, 0]}>
            <boxGeometry args={[0.02, 3.5, 1.48]} />
            <meshPhysicalMaterial
              color="#94a3b8"
              transparent
              opacity={0.12}
              roughness={0.15}
              metalness={0.1}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[RACK_X - 1.04, 1.98, 0]}>
            <boxGeometry args={[0.02, 3.5, 1.48]} />
            <meshPhysicalMaterial
              color="#94a3b8"
              transparent
              opacity={0.12}
              roughness={0.15}
              metalness={0.1}
              depthWrite={false}
            />
          </mesh>
        </>
      )}

      {/* Vertical Hot-Swap Supply Manifold (Left - Blue) */}
      <group position={[SUPPLY_MANIFOLD_X, 1.98, MANIFOLD_Z]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.068, 0.068, 3.24, 16]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.4}
            metalness={0.55}
            roughness={0.28}
          />
        </mesh>
        {/* Top/Bottom End Caps */}
        <mesh position={[0, 1.64, 0]}>
          <cylinderGeometry args={[0.082, 0.082, 0.06, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.64, 0]}>
          <cylinderGeometry args={[0.082, 0.082, 0.06, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>

      {/* Vertical Hot-Swap Return Manifold (Right - Warm Amber/Coral) */}
      <group position={[RETURN_MANIFOLD_X, 1.98, MANIFOLD_Z]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.068, 0.068, 3.24, 16]} />
          <meshStandardMaterial
            color="#f59e0b"
            emissive="#ea580c"
            emissiveIntensity={0.42}
            metalness={0.55}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[0, 1.64, 0]}>
          <cylinderGeometry args={[0.082, 0.082, 0.06, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.64, 0]}>
          <cylinderGeometry args={[0.082, 0.082, 0.06, 16]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.75} roughness={0.25} />
        </mesh>
      </group>

      {/* 4 Stacked Compute Sectors (A, B, C, D) */}
      {SECTOR_ORDER.map((id) => {
        const s = sectors[id];
        const y = SECTOR_Y[id];
        const loadNorm = s.effectiveLoad / 100;
        const valveNorm = (s.valveOpening - 15) / 85; // 0..1
        const flowSpeed = 0.25 + s.allocatedFlow * 2.1;
        const pipeGlow = 0.55 + valveNorm * 1.25;
        const returnColor = thermalIR
          ? tempToIRHex(s.returnTemp, 34, 60)
          : returnTempToColor(s.returnTemp);

        const dieGlowColor = thermalIR
          ? tempToIRHex(s.dieTemp)
          : loadNorm > 0.72
            ? '#ef4444'
            : loadNorm > 0.45
              ? '#f59e0b'
              : '#38bdf8';

        const coldPlateColor = thermalIR
          ? tempToIRHex(s.coldPlateTemp)
          : highlightColdPlates
            ? '#e2e8f0'
            : '#cbd5e1';

        const valveRingColor =
          valveNorm > 0.65 ? '#38bdf8' : valveNorm > 0.3 ? '#22d3ee' : '#64748b';

        return (
          <group key={id}>
            {/* Sector Server Blade Tray */}
            <mesh position={[RACK_X, y - 0.14, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.92, 0.045, 1.38]} />
              <meshStandardMaterial
                color="#475569"
                metalness={0.55}
                roughness={0.42}
              />
            </mesh>

            {/* Dark PCB Carrier Board */}
            <mesh position={[RACK_X, y - 0.105, 0]}>
              <boxGeometry args={[1.76, 0.025, 1.22]} />
              <meshStandardMaterial
                color="#0f172a"
                metalness={0.25}
                roughness={0.55}
              />
            </mesh>

            {/* Sector Front Status Strip */}
            <mesh position={[RACK_X - 0.88, y - 0.14, 0.69]}>
              <boxGeometry args={[0.12, 0.03, 0.02]} />
              <meshStandardMaterial
                color={dieGlowColor}
                emissive={dieGlowColor}
                emissiveIntensity={1.4}
              />
            </mesh>

            {/* 2 GPU Blades / Cold Plates per Sector (8 Total) */}
            {[-0.44, 0.44].map((xOff, bladeIdx) => {
              const gx = RACK_X + xOff;
              return (
                <group key={bladeIdx} position={[gx, y, 0.04]}>
                  {/* GPU Substrate */}
                  <mesh position={[0, -0.075, 0]}>
                    <boxGeometry args={[0.62, 0.022, 0.72]} />
                    <meshStandardMaterial
                      color="#1e293b"
                      metalness={0.3}
                      roughness={0.5}
                    />
                  </mesh>

                  {/* Glowing Silicon Die */}
                  <mesh position={[0, -0.055, 0]}>
                    <boxGeometry args={[0.36, 0.026, 0.36]} />
                    <meshStandardMaterial
                      color={dieGlowColor}
                      emissive={dieGlowColor}
                      emissiveIntensity={0.6 + loadNorm * 1.9}
                      roughness={0.2}
                    />
                  </mesh>

                  {/* Subtle Heat-Plume Halo Ring around Silicon Die */}
                  <mesh
                    ref={
                      bladeIdx === 0
                        ? (el) => {
                            plumeRefs.current[id] = el;
                          }
                        : undefined
                    }
                    position={[0, -0.045, 0]}
                    rotation={[-Math.PI / 2, 0, 0]}
                  >
                    <ringGeometry args={[0.21, 0.29, 28]} />
                    <meshBasicMaterial
                      color={dieGlowColor}
                      transparent
                      opacity={0.14 + loadNorm * 0.42}
                      side={THREE.DoubleSide}
                      depthWrite={false}
                    />
                  </mesh>

                  {/* Machined Aluminium D2C Micro-Channel Cold Plate */}
                  <mesh position={[0, 0.0, 0]} castShadow>
                    <boxGeometry args={[0.48, 0.07, 0.54]} />
                    <meshStandardMaterial
                      color={coldPlateColor}
                      emissive={thermalIR ? coldPlateColor : '#000000'}
                      emissiveIntensity={thermalIR ? 0.55 : 0}
                      metalness={thermalIR ? 0.25 : 0.78}
                      roughness={thermalIR ? 0.4 : 0.24}
                    />
                  </mesh>

                  {/* Micro-channel top milled fin ribs */}
                  {[-0.14, -0.07, 0, 0.07, 0.14].map((fz, fi) => (
                    <mesh key={fi} position={[0, 0.042, fz]}>
                      <boxGeometry args={[0.34, 0.015, 0.025]} />
                      <meshStandardMaterial
                        color={thermalIR ? coldPlateColor : '#94a3b8'}
                        metalness={0.8}
                        roughness={0.2}
                      />
                    </mesh>
                  ))}

                  {/* Inlet & Outlet Quick-Disconnect Barbs */}
                  <mesh position={[-0.14, 0.065, 0.19]}>
                    <cylinderGeometry args={[0.028, 0.028, 0.07, 12]} />
                    <meshStandardMaterial color="#38bdf8" metalness={0.7} roughness={0.25} />
                  </mesh>
                  <mesh position={[0.14, 0.065, 0.19]}>
                    <cylinderGeometry args={[0.028, 0.028, 0.07, 12]} />
                    <meshStandardMaterial color="#f59e0b" metalness={0.7} roughness={0.25} />
                  </mesh>
                </group>
              );
            })}

            {/* Motorized Proportional 3-Way Routing Valve at Sector Inlet */}
            <group position={[SUPPLY_MANIFOLD_X + 0.24, y + 0.09, MANIFOLD_Z]}>
              {/* Valve Brass/Stainless Body */}
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.055, 0.055, 0.16, 16]} />
                <meshStandardMaterial
                  color={highlightValves ? '#e2e8f0' : '#94a3b8'}
                  metalness={0.75}
                  roughness={0.26}
                />
              </mesh>
              {/* Stepper Actuator Housing */}
              <mesh position={[0, 0.085, 0]} castShadow>
                <boxGeometry args={[0.13, 0.11, 0.13]} />
                <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.45} />
              </mesh>
              {/* Glowing Actuator Status Ring (scales with valveOpening) */}
              <mesh
                ref={(el) => {
                  valveRingRefs.current[id] = el;
                }}
                position={[0, 0.146, 0]}
                rotation={[-Math.PI / 2, 0, 0]}
              >
                <ringGeometry args={[0.036, 0.058, 24]} />
                <meshStandardMaterial
                  color={valveRingColor}
                  emissive={valveRingColor}
                  emissiveIntensity={0.7 + valveNorm * 1.8}
                  side={THREE.DoubleSide}
                />
              </mesh>
              {/* Proportional Aperture Gauge Bar */}
              <mesh position={[0, 0.085, 0.07]}>
                <boxGeometry args={[0.09 * Math.max(0.18, valveNorm + 0.15), 0.025, 0.01]} />
                <meshStandardMaterial
                  color="#38bdf8"
                  emissive="#38bdf8"
                  emissiveIntensity={1.4}
                />
              </mesh>
            </group>

            {/* Animated Supply Pipe: Supply Manifold -> Valve -> Blade 1 -> Blade 2 */}
            <FluidPipe
              points={[
                [SUPPLY_MANIFOLD_X, y + 0.09, MANIFOLD_Z],
                [SUPPLY_MANIFOLD_X + 0.24, y + 0.09, MANIFOLD_Z],
                [RACK_X - 0.58, y + 0.09, 0.23],
                [RACK_X - 0.44, y + 0.09, 0.23],
                [RACK_X + 0.3, y + 0.09, 0.23],
              ]}
              color="#38bdf8"
              radius={0.023}
              flowRate={flowSpeed}
              particleCount={8}
              glowIntensity={pipeGlow}
              particleRadius={0.019}
            />

            {/* Animated Return Pipe: Cold Plates -> Return Manifold */}
            <FluidPipe
              points={[
                [RACK_X - 0.3, y + 0.09, 0.23],
                [RACK_X + 0.58, y + 0.09, 0.23],
                [RETURN_MANIFOLD_X - 0.18, y + 0.09, MANIFOLD_Z],
                [RETURN_MANIFOLD_X, y + 0.09, MANIFOLD_Z],
              ]}
              color={returnColor}
              radius={0.023}
              flowRate={flowSpeed}
              particleCount={8}
              glowIntensity={pipeGlow}
              particleRadius={0.019}
            />
          </group>
        );
      })}
    </group>
  );
};
