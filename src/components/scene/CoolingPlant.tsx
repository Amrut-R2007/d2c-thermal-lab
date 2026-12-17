import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ReliabilityStatus, WalkthroughStage } from '../../simulation/types';

interface CoolingPlantProps {
  pumpSpeedPct: number;
  fanSpeedPct: number;
  reliabilityStatus: ReliabilityStatus;
  highlightSubsystem: WalkthroughStage['highlightSubsystem'] | null;
}

export const CoolingPlant: React.FC<CoolingPlantProps> = ({
  pumpSpeedPct,
  fanSpeedPct,
  reliabilityStatus,
  highlightSubsystem,
}) => {
  const impellerRef = useRef<THREE.Group>(null);
  const fanTopRef = useRef<THREE.Group>(null);
  const fanBottomRef = useRef<THREE.Group>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    if (impellerRef.current) {
      impellerRef.current.rotation.z -= dt * (2.5 + (pumpSpeedPct / 100) * 14);
    }
    const fanSpin = dt * (2.2 + (fanSpeedPct / 100) * 13);
    if (fanTopRef.current) fanTopRef.current.rotation.x += fanSpin;
    if (fanBottomRef.current) fanBottomRef.current.rotation.x += fanSpin;

    if (beaconRef.current) {
      const mat = beaconRef.current.material as THREE.MeshStandardMaterial;
      if (reliabilityStatus === 'NOMINAL') {
        mat.emissiveIntensity = 1.25 + Math.sin(t * 2) * 0.15;
      } else if (reliabilityStatus === 'FALLBACK_PI') {
        mat.emissiveIntensity = 1.1 + Math.abs(Math.sin(t * 5.5)) * 1.6;
      } else {
        mat.emissiveIntensity = 1.4 + Math.abs(Math.sin(t * 10)) * 2.2;
      }
    }
  });

  const beaconColor =
    reliabilityStatus === 'NOMINAL'
      ? '#10b981'
      : reliabilityStatus === 'FALLBACK_PI'
        ? '#f59e0b'
        : '#ef4444';

  const highlightCdu = highlightSubsystem === 'cdu';
  const highlightSensors = highlightSubsystem === 'sensors';

  return (
    <group>
      {/* ==================== 1. SAFETY INTERLOCK PILLAR (x=-0.35, z=-1.25) ==================== */}
      <group position={[-0.35, 0.06, -1.25]}>
        {/* Heavy Base Flange */}
        <mesh position={[0, 0.04, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.21, 0.08, 16]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
        </mesh>
        {/* Brushed Steel Stanchion Pole */}
        <mesh position={[0, 1.32, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 2.52, 16]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.22} />
        </mesh>
        {/* KSD301 Watchdog Controller Enclosure */}
        <mesh position={[0, 1.68, 0.08]} castShadow>
          <boxGeometry args={[0.32, 0.42, 0.16]} />
          <meshStandardMaterial
            color={highlightSensors ? '#475569' : '#334155'}
            metalness={0.45}
            roughness={0.42}
          />
        </mesh>
        {/* Sensor Status Screen */}
        <mesh position={[0, 1.72, 0.165]}>
          <planeGeometry args={[0.22, 0.14]} />
          <meshStandardMaterial
            color={beaconColor}
            emissive={beaconColor}
            emissiveIntensity={0.8}
          />
        </mesh>
        {/* Top Glowing Status Beacon */}
        <mesh ref={beaconRef} position={[0, 2.66, 0]}>
          <cylinderGeometry args={[0.08, 0.085, 0.18, 20]} />
          <meshStandardMaterial
            color={beaconColor}
            emissive={beaconColor}
            emissiveIntensity={1.4}
            roughness={0.18}
          />
        </mesh>
        {/* Beacon Cap */}
        <mesh position={[0, 2.76, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.03, 20]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.3} />
        </mesh>
      </group>

      {/* ==================== 2. VFD CDU PUMP (x=0.72, z=0.45) ==================== */}
      <group position={[0.72, 0.06, 0.45]}>
        {/* Skid Base */}
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.96, 0.1, 0.92]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.48} />
        </mesh>

        {/* VFD Control Cabinet (Rear Block) */}
        <mesh position={[-0.08, 0.56, -0.18]} castShadow receiveShadow>
          <boxGeometry args={[0.74, 0.94, 0.46]} />
          <meshStandardMaterial
            color={highlightCdu ? '#e2e8f0' : '#cbd5e1'}
            metalness={0.3}
            roughness={0.48}
          />
        </mesh>
        {/* VFD Front Accent Panel */}
        <mesh position={[-0.08, 0.72, 0.055]}>
          <boxGeometry args={[0.52, 0.34, 0.02]} />
          <meshStandardMaterial color="#1e293b" metalness={0.4} roughness={0.4} />
        </mesh>
        {/* VFD Active LED Strip */}
        <mesh position={[-0.08, 0.81, 0.07]}>
          <boxGeometry args={[0.38, 0.035, 0.01]} />
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#38bdf8"
            emissiveIntensity={1.3}
          />
        </mesh>

        {/* Centrifugal Volute Pump Housing (Front) */}
        <group position={[0.05, 0.38, 0.2]}>
          {/* Outer Pump Casing */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.27, 0.27, 0.24, 28]} />
            <meshStandardMaterial color="#64748b" metalness={0.72} roughness={0.28} />
          </mesh>
          {/* Cutaway Translucent Inspection Window */}
          <mesh position={[0, 0, 0.125]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.02, 24]} />
            <meshPhysicalMaterial
              color="#bae6fd"
              transparent
              opacity={0.25}
              roughness={0.1}
              metalness={0.05}
              depthWrite={false}
            />
          </mesh>
          {/* Inner Dark Pump Chamber */}
          <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.21, 0.21, 0.06, 24]} />
            <meshStandardMaterial color="#0f172a" metalness={0.3} roughness={0.6} />
          </mesh>

          {/* Spinning Blue 6-Blade Impeller */}
          <group ref={impellerRef} position={[0, 0, 0.105]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.055, 0.055, 0.04, 16]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#0284c7"
                emissiveIntensity={0.9}
                metalness={0.4}
                roughness={0.25}
              />
            </mesh>
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const angle = (idx * Math.PI) / 3;
              return (
                <mesh
                  key={idx}
                  position={[Math.cos(angle) * 0.11, Math.sin(angle) * 0.11, 0]}
                  rotation={[0, 0, angle + 0.35]}
                >
                  <boxGeometry args={[0.14, 0.028, 0.032]} />
                  <meshStandardMaterial
                    color="#38bdf8"
                    emissive="#38bdf8"
                    emissiveIntensity={0.75}
                    metalness={0.4}
                    roughness={0.25}
                  />
                </mesh>
              );
            })}
          </group>
        </group>
      </group>

      {/* ==================== 3. 316L PLATE HEAT EXCHANGER (x=2.12, z=-0.2) ==================== */}
      <group position={[2.12, 0.06, -0.2]}>
        {/* Mounting Feet */}
        <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 0.08, 0.88]} />
          <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.45} />
        </mesh>

        {/* Front & Back Heavy End Clamping Plates */}
        <mesh position={[-0.28, 0.72, 0]} castShadow>
          <boxGeometry args={[0.07, 1.28, 0.66]} />
          <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0.28, 0.72, 0]} castShadow>
          <boxGeometry args={[0.07, 1.28, 0.66]} />
          <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
        </mesh>

        {/* 13 Parallel 316L Stainless Steel Plates */}
        {Array.from({ length: 13 }).map((_, idx) => {
          const px = -0.21 + idx * 0.035;
          return (
            <mesh key={idx} position={[px, 0.72, 0]} castShadow>
              <boxGeometry args={[0.014, 1.18, 0.58]} />
              <meshStandardMaterial
                color={highlightCdu ? '#f1f5f9' : '#cbd5e1'}
                metalness={0.86}
                roughness={0.2}
              />
            </mesh>
          );
        })}

        {/* 4 Compression Tie-Rods */}
        {[
          [1.28, 0.27],
          [1.28, -0.27],
          [0.16, 0.27],
          [0.16, -0.27],
        ].map(([py, pz], idx) => (
          <mesh key={idx} position={[0, py, pz]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.018, 0.018, 0.72, 10]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.22} />
          </mesh>
        ))}

        {/* 4 Flanged Nozzle Ports */}
        {[
          [-0.35, 1.12, 0.16, '#f59e0b'],
          [-0.35, 0.34, 0.16, '#38bdf8'],
          [0.35, 1.12, -0.14, '#fb923c'],
          [0.35, 0.34, -0.14, '#38bdf8'],
        ].map(([px, py, pz, col], idx) => (
          <mesh
            key={idx}
            position={[px as number, py as number, pz as number]}
            rotation={[0, 0, Math.PI / 2]}
          >
            <cylinderGeometry args={[0.055, 0.055, 0.12, 14]} />
            <meshStandardMaterial
              color={col as string}
              metalness={0.6}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>

      {/* ==================== 4. DRY COOLER / RADIATOR UNIT (x=3.72, z=0.02) ==================== */}
      <group position={[3.72, 0.06, 0.02]}>
        {/* Base Frame */}
        <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.38, 0.12, 1.56]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.45} />
        </mesh>

        {/* Main Industrial Light-Gray Housing */}
        <mesh position={[0, 1.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 2.04, 1.44]} />
          <meshStandardMaterial
            color={highlightCdu ? '#e2e8f0' : '#cbd5e1'}
            metalness={0.28}
            roughness={0.46}
          />
        </mesh>

        {/* Louvered Fin-Coil Core on Front Face */}
        <mesh position={[0, 1.14, 0.725]}>
          <boxGeometry args={[1.04, 1.72, 0.03]} />
          <meshStandardMaterial color="#1e293b" metalness={0.45} roughness={0.55} />
        </mesh>
        {Array.from({ length: 12 }).map((_, i) => (
          <mesh key={i} position={[0, 0.38 + i * 0.14, 0.745]}>
            <boxGeometry args={[1.0, 0.022, 0.02]} />
            <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.3} />
          </mesh>
        ))}

        {/* Dual Spinning Axial Fans on Right Side Face */}
        {[1.62, 0.68].map((fy, fanIdx) => (
          <group key={fanIdx} position={[0.65, fy, 0]}>
            {/* Fan Shroud Ring */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.38, 0.38, 0.08, 28]} />
              <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.4} />
            </mesh>
            {/* Dark Intake Cavity */}
            <mesh position={[0.02, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.34, 0.34, 0.06, 24]} />
              <meshStandardMaterial color="#0f172a" roughness={0.8} />
            </mesh>
            {/* Spinning Impeller Blades */}
            <group
              ref={fanIdx === 0 ? fanTopRef : fanBottomRef}
              position={[0.035, 0, 0]}
            >
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.075, 0.075, 0.05, 16]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.25} />
              </mesh>
              {[0, 1, 2, 3, 4].map((bIdx) => {
                const a = (bIdx * Math.PI * 2) / 5;
                return (
                  <mesh
                    key={bIdx}
                    position={[0, Math.cos(a) * 0.17, Math.sin(a) * 0.17]}
                    rotation={[a, 0.42, 0]}
                  >
                    <boxGeometry args={[0.018, 0.22, 0.065]} />
                    <meshStandardMaterial
                      color="#64748b"
                      metalness={0.6}
                      roughness={0.32}
                    />
                  </mesh>
                );
              })}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
};
