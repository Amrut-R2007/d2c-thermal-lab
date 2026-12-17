import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FluidPipeProps {
  points: [number, number, number][];
  color: string;
  radius?: number;
  flowRate?: number; // 0..1.5 controls particle velocity
  particleCount?: number;
  glowIntensity?: number; // 0..2 controls particle & tube emissive
  particleRadius?: number;
}

export const FluidPipe: React.FC<FluidPipeProps> = ({
  points,
  color,
  radius = 0.032,
  flowRate = 0.5,
  particleCount = 12,
  glowIntensity = 1.0,
  particleRadius = 0.024,
}) => {
  const instancedRef = useRef<THREE.InstancedMesh>(null);
  const progressRef = useRef<number[]>(
    Array.from({ length: particleCount }, (_, i) => i / particleCount)
  );

  const curve = useMemo(() => {
    const vectors = points.map((p) => new THREE.Vector3(...p));
    return new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.18);
  }, [points]);

  const tubeGeometry = useMemo(() => {
    return new THREE.TubeGeometry(curve, Math.max(28, points.length * 10), radius, 10, false);
  }, [curve, points.length, radius]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const posVec = useMemo(() => new THREE.Vector3(), []);
  const tanVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((_, delta) => {
    const mesh = instancedRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.05);
    const speed = 0.14 + flowRate * 0.42;

    for (let i = 0; i < particleCount; i++) {
      let t = (progressRef.current[i] + dt * speed) % 1;
      progressRef.current[i] = t;

      curve.getPointAt(t, posVec);
      curve.getTangentAt(t, tanVec).normalize();

      dummy.position.copy(posVec);
      dummy.quaternion.setFromUnitVectors(upVec, tanVec);
      // Elongate slightly into sleek directional fluid streaks
      const stretch = 1.15 + flowRate * 0.55;
      dummy.scale.set(1, stretch, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Translucent PFA / Glass coolant tube */}
      <mesh geometry={tubeGeometry}>
        <meshPhysicalMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.14 * glowIntensity}
          transparent
          opacity={0.26}
          roughness={0.18}
          metalness={0.05}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle inner core sheen */}
      <mesh geometry={tubeGeometry} scale={[1, 1, 1]}>
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.07 * glowIntensity}
          depthWrite={false}
        />
      </mesh>

      {/* Animated directional coolant particles */}
      <instancedMesh
        ref={instancedRef}
        args={[undefined, undefined, particleCount]}
      >
        <capsuleGeometry args={[particleRadius * 0.72, particleRadius * 1.4, 4, 8]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.25 * glowIntensity}
          roughness={0.15}
          toneMapped={false}
        />
      </instancedMesh>
    </group>
  );
};
