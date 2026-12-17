import * as THREE from 'three';

const IR_STOPS = [
  { t: 0.0, color: new THREE.Color('#1d4ed8') }, // deep blue
  { t: 0.28, color: new THREE.Color('#06b6d4') }, // cyan
  { t: 0.55, color: new THREE.Color('#22c55e') }, // green
  { t: 0.76, color: new THREE.Color('#eab308') }, // yellow
  { t: 1.0, color: new THREE.Color('#ef4444') }, // red
];

/**
 * Maps a temperature in °C (default range 34..82 °C) to an Infrared thermal palette color.
 */
export function tempToIRHex(tempC: number, minC = 34, maxC = 82): string {
  const norm = Math.max(0, Math.min(1, (tempC - minC) / (maxC - minC)));
  for (let i = 0; i < IR_STOPS.length - 1; i++) {
    const a = IR_STOPS[i];
    const b = IR_STOPS[i + 1];
    if (norm >= a.t && norm <= b.t) {
      const local = (norm - a.t) / (b.t - a.t);
      const c = a.color.clone().lerp(b.color, local);
      return `#${c.getHexString()}`;
    }
  }
  return '#ef4444';
}

export function tempToIRColor(tempC: number, minC = 34, maxC = 82): THREE.Color {
  const norm = Math.max(0, Math.min(1, (tempC - minC) / (maxC - minC)));
  for (let i = 0; i < IR_STOPS.length - 1; i++) {
    const a = IR_STOPS[i];
    const b = IR_STOPS[i + 1];
    if (norm >= a.t && norm <= b.t) {
      const local = (norm - a.t) / (b.t - a.t);
      return a.color.clone().lerp(b.color, local);
    }
  }
  return IR_STOPS[IR_STOPS.length - 1].color.clone();
}

/**
 * Maps return temperature / sector load to warm amber -> orange -> red coolant color.
 */
export function returnTempToColor(tempC: number): string {
  const norm = Math.max(0, Math.min(1, (tempC - 39) / 14));
  const c = new THREE.Color('#f59e0b').lerp(new THREE.Color('#ef4444'), norm);
  return `#${c.getHexString()}`;
}
