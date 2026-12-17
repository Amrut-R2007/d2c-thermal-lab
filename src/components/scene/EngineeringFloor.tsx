import React, { useMemo } from 'react';
import * as THREE from 'three';

interface EngineeringFloorProps {
  isDark: boolean;
}

export const EngineeringFloor: React.FC<EngineeringFloorProps> = ({ isDark }) => {
  // Procedural technical grid shader on the infinite-look floor plane
  const gridMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uBgColor: { value: new THREE.Color(isDark ? '#0f141b' : '#e2e8f0') },
        uMinorColor: {
          value: new THREE.Color(isDark ? '#1e293b' : '#cbd5e1'),
        },
        uMajorColor: {
          value: new THREE.Color(isDark ? '#334155' : '#94a3b8'),
        },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        varying vec3 vWorldPos;
        uniform vec3 uBgColor;
        uniform vec3 uMinorColor;
        uniform vec3 uMajorColor;

        float gridFactor(vec2 coord, float scale, float lineWidth) {
          vec2 p = coord / scale;
          vec2 grid = abs(fract(p - 0.5) - 0.5) / fwidth(p);
          float line = min(grid.x, grid.y);
          return 1.0 - min(line / lineWidth, 1.0);
        }

        void main() {
          float minor = gridFactor(vWorldPos.xz, 0.5, 1.0) * 0.45;
          float major = gridFactor(vWorldPos.xz, 2.0, 1.35) * 0.8;
          float dist = length(vWorldPos.xz);
          float fade = 1.0 - smoothstep(10.0, 28.0, dist);

          vec3 col = mix(uBgColor, uMinorColor, minor);
          col = mix(col, uMajorColor, major);
          float alpha = max(minor, major) * fade;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }, [isDark]);

  // Update colors reactively when theme toggles
  useMemo(() => {
    gridMaterial.uniforms.uBgColor.value.set(isDark ? '#0f141b' : '#e2e8f0');
    gridMaterial.uniforms.uMinorColor.value.set(isDark ? '#1e293b' : '#cbd5e1');
    gridMaterial.uniforms.uMajorColor.value.set(isDark ? '#334155' : '#94a3b8');
  }, [isDark, gridMaterial]);

  return (
    <group>
      {/* Technical perspective grid floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.09, 0]}
        material={gridMaterial}
      >
        <planeGeometry args={[64, 64]} />
      </mesh>

      {/* Light-slate engineering baseplate */}
      <mesh position={[0.45, -0.02, -0.05]} receiveShadow castShadow>
        <boxGeometry args={[9.9, 0.12, 4.4]} />
        <meshStandardMaterial
          color={isDark ? '#334155' : '#cbd5e1'}
          metalness={0.28}
          roughness={0.62}
        />
      </mesh>

      {/* Machined chamfered top deck surface */}
      <mesh position={[0.45, 0.045, -0.05]} receiveShadow>
        <boxGeometry args={[9.66, 0.02, 4.16]} />
        <meshStandardMaterial
          color={isDark ? '#475569' : '#e2e8f0'}
          metalness={0.2}
          roughness={0.55}
        />
      </mesh>

      {/* Subtle corner mounting bolts on baseplate */}
      {[
        [-4.2, -1.95],
        [5.1, -1.95],
        [-4.2, 1.85],
        [5.1, 1.85],
      ].map(([x, z], idx) => (
        <mesh key={idx} position={[x, 0.065, z]}>
          <cylinderGeometry args={[0.06, 0.06, 0.03, 6]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
};
