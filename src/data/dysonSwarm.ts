/**
 * Shared Dyson Swarm orbital model.
 * Used by the 3D exhibit (positions) AND the HUD inspector (per-satellite telemetry),
 * so the numbers a visitor reads always match what they clicked.
 */

export interface DysonShell {
  id: 'A' | 'B' | 'C';
  /** Scale-model orbit radius (scene units). */
  radius: number;
  /** Extra radius added in Exploded Orbits (cutaway) mode. */
  explodeOffset: number;
  /** Orbital inclination (radians). */
  inclination: number;
  /** Longitude of ascending node (radians). */
  node: number;
  count: number;
  /** Real-world heliocentric distance represented by this shell. */
  au: number;
}

export const DYSON_SHELLS: DysonShell[] = [
  { id: 'A', radius: 0.62, explodeOffset: 0.12, inclination: 0.42, node: 0.0, count: 5, au: 0.4 },
  { id: 'B', radius: 0.84, explodeOffset: 0.22, inclination: -0.22, node: 1.1, count: 6, au: 0.7 },
  { id: 'C', radius: 1.05, explodeOffset: 0.32, inclination: 0.12, node: 2.3, count: 7, au: 1.0 },
];

/** Solar constant at 1 AU (W/m²). */
const SOLAR_CONSTANT = 1361;

export interface DysonSatelliteInfo {
  index: number;
  code: string;
  shellIndex: number;
  shellId: DysonShell['id'];
  slot: number;
  /** Initial orbital phase (radians). */
  phase: number;
  au: number;
  fluxWm2: number;
  inclinationDeg: number;
  beamEfficiencyPct: number;
}

export const DYSON_SATELLITES: DysonSatelliteInfo[] = (() => {
  const list: DysonSatelliteInfo[] = [];
  DYSON_SHELLS.forEach((shell, shellIndex) => {
    for (let slot = 0; slot < shell.count; slot++) {
      const index = list.length;
      list.push({
        index,
        code: `SAT-${String(index + 1).padStart(2, '0')}`,
        shellIndex,
        shellId: shell.id,
        slot,
        phase: (slot / shell.count) * Math.PI * 2 + shellIndex * 0.5,
        au: shell.au,
        // Inverse-square law: flux falls off with distance from the star
        fluxWm2: Math.round(SOLAR_CONSTANT / (shell.au * shell.au)),
        inclinationDeg: Math.round(((shell.inclination * 180) / Math.PI) * 10) / 10,
        beamEfficiencyPct:
          Math.round((66.5 - shellIndex * 2.8 - slot * 0.45) * 10) / 10,
      });
    }
  });
  return list;
})();

export const DYSON_SATELLITE_COUNT = DYSON_SATELLITES.length;

/** Kepler's third law (scaled): angular speed ∝ r^-1.5, so inner shells orbit faster. */
export function keplerAngularSpeed(radius: number): number {
  return 0.55 * Math.pow(DYSON_SHELLS[0].radius / radius, 1.5);
}
