import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { BioConcreteStage, ExhibitRenderProps } from '../../../types/museum';
import { useMuseumStore } from '../../../store/useMuseumStore';
import { createMatteConcreteTexture } from '../architecturalTextures';

type BioPartId = 'aggregate-matrix' | 'bacillus-capsules' | 'calcite-seal';

const PART_IDS: BioPartId[] = [
  'aggregate-matrix',
  'bacillus-capsules',
  'calcite-seal',
];

const BLOCK_Y = 0.88;
const BLOCK_H = 1.04;
const BLOCK_D = 0.86;
const HALF_W = 0.72;
const DROPLET_COUNT = 26;
const STAGE_AUTO_MS = 2600;

const HIGHLIGHT_COLOR = new THREE.Color('#f3d082');
const DORMANT_AMBER = new THREE.Color('#d99f42');
const AWAKENED_EMERALD = new THREE.Color('#34d399');

const scratchObj = new THREE.Object3D();

/**
 * Jagged fracture profile offsets (X coordinates along Y from -H/2 to +H/2)
 * so both concrete halves interlock seamlessly when intact and part cleanly under load.
 */
const FRACTURE_Y_STEPS = [
  { y: -0.52, x: -0.022 },
  { y: -0.34, x: 0.058 },
  { y: -0.14, x: -0.052 },
  { y: 0.06, x: 0.064 },
  { y: 0.28, x: -0.044 },
  { y: 0.52, x: 0.026 },
];

function createFracturedBlockHalfGeometry(side: -1 | 1): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const outerX = side * HALF_W;

  if (side === -1) {
    shape.moveTo(outerX, -BLOCK_H / 2);
    for (const pt of FRACTURE_Y_STEPS) {
      shape.lineTo(pt.x, pt.y);
    }
    shape.lineTo(outerX, BLOCK_H / 2);
  } else {
    shape.moveTo(outerX, BLOCK_H / 2);
    for (let i = FRACTURE_Y_STEPS.length - 1; i >= 0; i--) {
      const pt = FRACTURE_Y_STEPS[i];
      shape.lineTo(pt.x, pt.y);
    }
    shape.lineTo(outerX, -BLOCK_H / 2);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: BLOCK_D,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -BLOCK_D / 2);
  return geo;
}

interface CapsuleSeed {
  pos: [number, number, number];
  side: -1 | 1;
  nearCrack: boolean;
  scale: number;
  rot: [number, number, number];
}

function seeded(n: number): number {
  const x = Math.sin(n * 19.13 + 37.9) * 43758.5453;
  return x - Math.floor(x);
}

/** Embedded dormant Bacillus & calcium lactate micro-capsules distributed across both concrete halves. */
const CAPSULE_SEEDS: CapsuleSeed[] = (() => {
  const items: CapsuleSeed[] = [];
  // 20 capsules lining the fracture zone (awaken vividly with organic emerald bio-glow in Stage 2!)
  for (let i = 0; i < 20; i++) {
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const u = i / 19;
    const y = -0.42 + u * 0.84;
    const z = -0.28 + seeded(i * 5.3) * 0.66;
    const x = side * (0.072 + seeded(i * 3.1) * 0.075);
    items.push({
      pos: [x, y, z],
      side,
      nearCrack: true,
      scale: 0.85 + seeded(i * 7.7) * 0.45,
      rot: [seeded(i * 2.1) * 3, seeded(i * 4.3) * 3, seeded(i * 6.7) * 3],
    });
  }
  // 22 capsules deeper within the outer aggregate concrete matrix
  for (let i = 0; i < 22; i++) {
    const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
    const x = side * (0.2 + seeded(i * 11.7) * 0.42);
    const y = -0.39 + seeded(i * 8.9) * 0.78;
    const z = -0.28 + seeded(i * 13.3) * 0.64;
    items.push({
      pos: [x, y, z],
      side,
      nearCrack: false,
      scale: 0.78 + seeded(i * 9.5) * 0.4,
      rot: [seeded(i * 3.7) * 3, seeded(i * 5.1) * 3, seeded(i * 7.3) * 3],
    });
  }
  return items;
})();

/** Embedded mineral river-gravel aggregate stones visible along the front cutaway reveal. */
const AGGREGATE_PEBBLES: Array<{
  pos: [number, number, number];
  side: -1 | 1;
  scale: [number, number, number];
  rot: [number, number, number];
}> = Array.from({ length: 18 }, (_, i) => {
  const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
  return {
    pos: [
      side * (0.18 + seeded(i * 7.1) * 0.44),
      -0.4 + seeded(i * 5.9) * 0.8,
      BLOCK_D / 2 + 0.008,
    ],
    side,
    scale: [
      0.045 + seeded(i * 3.3) * 0.032,
      0.036 + seeded(i * 9.7) * 0.028,
      0.018,
    ],
    rot: [0, 0, seeded(i * 11.1) * Math.PI],
  };
});

/** 32 crisp off-white limestone (CaCO₃) crystalline deposits bridging across the fracture in Stage 3. */
const CALCITE_CRYSTALS: Array<{
  pos: [number, number, number];
  scale: [number, number, number];
  rot: [number, number, number];
}> = Array.from({ length: 32 }, (_, i) => {
  const u = i / 31;
  const y = -0.47 + u * 0.94;
  const seg = Math.min(
    FRACTURE_Y_STEPS.length - 2,
    Math.floor(u * (FRACTURE_Y_STEPS.length - 1)),
  );
  const localT = u * (FRACTURE_Y_STEPS.length - 1) - seg;
  const crackX = THREE.MathUtils.lerp(
    FRACTURE_Y_STEPS[seg].x,
    FRACTURE_Y_STEPS[seg + 1].x,
    localT,
  );
  const z = -0.36 + ((i * 0.29) % 0.78);
  return {
    pos: [crackX + (seeded(i * 4.1) - 0.5) * 0.038, y, z],
    scale: [
      0.092 + seeded(i * 6.3) * 0.052,
      0.064 + seeded(i * 9.1) * 0.052,
      0.105 + seeded(i * 2.7) * 0.065,
    ],
    rot: [seeded(i * 3.1) * 3, seeded(i * 7.9) * 3, seeded(i * 11.3) * 3],
  };
});

export function BioConcreteExhibit({
  isFocused,
  cutaway,
  selectedComponentId,
  reducedMotion,
  onSelectComponent,
}: ExhibitRenderProps) {
  const [hoveredPart, setHoveredPart] = useState<BioPartId | null>(null);
  const bioConcreteStage = useMuseumStore((s) => s.bioConcreteStage);
  const bioConcretePlaying = useMuseumStore((s) => s.bioConcretePlaying);

  useEffect(() => {
    if (!isFocused) setHoveredPart(null);
  }, [isFocused]);

  useEffect(() => {
    if (!bioConcretePlaying) return;
    if (bioConcreteStage >= 3) {
      const doneTimer = window.setTimeout(() => {
        useMuseumStore.getState().setBioConcretePlaying(false);
      }, STAGE_AUTO_MS);
      return () => window.clearTimeout(doneTimer);
    }
    const timer = window.setTimeout(() => {
      const st = useMuseumStore.getState();
      if (!st.bioConcretePlaying) return;
      st.setBioConcreteStage((st.bioConcreteStage + 1) as BioConcreteStage);
    }, STAGE_AUTO_MS);
    return () => window.clearTimeout(timer);
  }, [bioConcretePlaying, bioConcreteStage]);

  const openRef = useRef(cutaway ? 1 : 0);
  const crackRef = useRef(bioConcreteStage >= 1 ? 1 : 0);
  const waterRef = useRef(bioConcreteStage === 2 ? 1 : 0);
  const bioGlowRef = useRef(
    bioConcreteStage === 2 ? 1 : bioConcreteStage === 3 ? 0.3 : 0,
  );
  const calciteRef = useRef(bioConcreteStage === 3 ? 1 : 0);
  const timeRef = useRef(0);
  const highlightRef = useRef<Record<BioPartId, number>>({
    'aggregate-matrix': 0,
    'bacillus-capsules': 0,
    'calcite-seal': 0,
  });

  const leftHalfRef = useRef<THREE.Group | null>(null);
  const rightHalfRef = useRef<THREE.Group | null>(null);
  const pressRamRef = useRef<THREE.Mesh | null>(null);
  const dropletsRef = useRef<THREE.InstancedMesh | null>(null);
  const moistureFilmRef = useRef<THREE.Mesh | null>(null);
  const calciteGroupRef = useRef<THREE.Group | null>(null);
  const crystalRefs = useRef<Array<THREE.Mesh | null>>([]);

  /* ---------------- Geometries, Textures & Materials ---------------- */
  const concreteTex = useMemo(() => createMatteConcreteTexture(), []);
  const leftGeo = useMemo(() => createFracturedBlockHalfGeometry(-1), []);
  const rightGeo = useMemo(() => createFracturedBlockHalfGeometry(1), []);
  const dropletGeo = useMemo(() => new THREE.SphereGeometry(0.017, 8, 8), []);
  const capsuleGeo = useMemo(
    () => new THREE.CapsuleGeometry(0.021, 0.035, 4, 10),
    [],
  );
  const crystalGeo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);
  const pebbleGeo = useMemo(() => new THREE.DodecahedronGeometry(1, 0), []);

  const dropletSeeds = useMemo(
    () =>
      Array.from({ length: DROPLET_COUNT }, (_, i) => ({
        phase: seeded(i * 4.7),
        x: (seeded(i * 8.3) - 0.5) * 0.14,
        z: (seeded(i * 12.1) - 0.5) * 0.66,
        speed: 0.78 + seeded(i * 5.9) * 0.45,
      })),
    [],
  );

  const mats = useMemo(() => {
    const steel = new THREE.MeshStandardMaterial({
      color: '#252d3a',
      metalness: 0.84,
      roughness: 0.32,
    });
    const rebarSteel = new THREE.MeshStandardMaterial({
      color: '#6b7584',
      metalness: 0.86,
      roughness: 0.42,
    });
    const brass = new THREE.MeshStandardMaterial({
      color: '#d4aa56',
      metalness: 0.88,
      roughness: 0.25,
    });
    const concrete = new THREE.MeshStandardMaterial({
      color: '#9da3a9',
      map: concreteTex ?? undefined,
      roughness: 0.88,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const pebble = new THREE.MeshStandardMaterial({
      color: '#5c626b',
      roughness: 0.82,
      metalness: 0.08,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const crackVoid = new THREE.MeshStandardMaterial({
      color: '#0c0f14',
      roughness: 0.96,
      metalness: 0.04,
    });
    const capsuleDormant = new THREE.MeshStandardMaterial({
      color: '#e5a93c',
      metalness: 0.18,
      roughness: 0.22,
      transparent: true,
      opacity: 0.88,
      emissive: DORMANT_AMBER,
      emissiveIntensity: 0.34,
    });
    const capsuleActive = new THREE.MeshStandardMaterial({
      color: '#e5a93c',
      metalness: 0.18,
      roughness: 0.2,
      transparent: true,
      opacity: 0.94,
      emissive: DORMANT_AMBER,
      emissiveIntensity: 0.38,
      toneMapped: false,
    });
    const water = new THREE.MeshStandardMaterial({
      color: '#7dd3fc',
      metalness: 0.1,
      roughness: 0.08,
      transparent: true,
      opacity: 0.76,
      emissive: '#38bdf8',
      emissiveIntensity: 0.48,
    });
    const moisture = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const calcite = new THREE.MeshStandardMaterial({
      color: '#f5f1e6',
      roughness: 0.48,
      metalness: 0.08,
      emissive: '#f2ead4',
      emissiveIntensity: 0.28,
    });
    return {
      steel,
      rebarSteel,
      brass,
      concrete,
      pebble,
      crackVoid,
      capsuleDormant,
      capsuleActive,
      water,
      moisture,
      calcite,
    };
  }, [concreteTex]);

  useEffect(() => {
    return () => {
      concreteTex?.dispose();
      leftGeo.dispose();
      rightGeo.dispose();
      dropletGeo.dispose();
      capsuleGeo.dispose();
      crystalGeo.dispose();
      pebbleGeo.dispose();
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [
    concreteTex,
    leftGeo,
    rightGeo,
    dropletGeo,
    capsuleGeo,
    crystalGeo,
    pebbleGeo,
    mats,
  ]);

  /* ---------------- Per-Frame Crack & Bio-Repair Simulation ---------------- */
  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;

    const targetOpen = cutaway ? 1 : 0;
    const targetCrack = bioConcreteStage >= 1 ? 1 : 0;
    const targetWater = bioConcreteStage === 2 ? 1 : 0;
    const targetBioGlow =
      bioConcreteStage === 2 ? 1 : bioConcreteStage === 3 ? 0.3 : 0;
    const targetCalcite = bioConcreteStage === 3 ? 1 : 0;

    openRef.current = reducedMotion
      ? targetOpen
      : damp(openRef.current, targetOpen, 4.8, delta);
    crackRef.current = reducedMotion
      ? targetCrack
      : damp(crackRef.current, targetCrack, 5.2, delta);
    waterRef.current = reducedMotion
      ? targetWater
      : damp(waterRef.current, targetWater, 5.5, delta);
    bioGlowRef.current = reducedMotion
      ? targetBioGlow
      : damp(bioGlowRef.current, targetBioGlow, 4.2, delta);
    calciteRef.current = reducedMotion
      ? targetCalcite
      : damp(calciteRef.current, targetCalcite, 3.6, delta);

    const isDynamic =
      isFocused ||
      bioConcretePlaying ||
      waterRef.current > 0.02 ||
      Math.abs(crackRef.current - targetCrack) > 0.005 ||
      Math.abs(calciteRef.current - targetCalcite) > 0.005;

    if (!reducedMotion && isDynamic) {
      timeRef.current += delta;
    }

    const open = openRef.current;
    const crack = crackRef.current;
    const water = waterRef.current;
    const bioGlow = bioGlowRef.current;
    const calcite = calciteRef.current;
    const t = timeRef.current;

    mats.concrete.opacity = 1 - open * 0.64;
    mats.concrete.depthWrite = open < 0.25;

    const hl = highlightRef.current;
    for (const id of PART_IDS) {
      const target =
        selectedComponentId === id ? 0.62 : hoveredPart === id ? 0.24 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);
    }
    mats.concrete.emissiveIntensity = hl['aggregate-matrix'] * 0.6;
    mats.pebble.emissiveIntensity = hl['aggregate-matrix'] * 0.5;
    mats.capsuleDormant.emissiveIntensity = 0.3 + hl['bacillus-capsules'];
    mats.calcite.emissiveIntensity = 0.24 + calcite * 0.22 + hl['calcite-seal'];

    // Stage 1: Fractured left & right halves part cleanly along jagged fault
    const splitOffset = crack * 0.075;
    if (leftHalfRef.current) {
      leftHalfRef.current.position.x = -splitOffset;
      leftHalfRef.current.rotation.z = crack * 0.022;
    }
    if (rightHalfRef.current) {
      rightHalfRef.current.position.x = splitOffset;
      rightHalfRef.current.rotation.z = -crack * 0.022;
    }

    // Hydraulic stress ram presses onto beam crown during Stage 1
    if (pressRamRef.current) {
      const targetRamY = bioConcreteStage === 1 ? 1.54 : 1.72;
      pressRamRef.current.position.y = reducedMotion
        ? targetRamY
        : damp(pressRamRef.current.position.y, targetRamY, 7, delta);
    }

    // Stage 2: Sparkling rainwater droplets + bioluminescent emerald Bacillus awakening
    const droplets = dropletsRef.current;
    if (droplets) {
      droplets.visible = water > 0.04;
      if (water > 0.04) {
        for (let i = 0; i < DROPLET_COUNT; i++) {
          const d = dropletSeeds[i];
          const u = (d.phase + t * d.speed) % 1;
          const y = 1.78 - u * 1.24;
          const fade = Math.sin(u * Math.PI) * water;
          scratchObj.position.set(d.x, y, d.z);
          scratchObj.scale.set(0.72 * fade, 1.65 * fade, 0.72 * fade);
          scratchObj.updateMatrix();
          droplets.setMatrixAt(i, scratchObj.matrix);
        }
        droplets.instanceMatrix.needsUpdate = true;
      }
    }

    if (moistureFilmRef.current) {
      moistureFilmRef.current.visible = water > 0.04;
    }
    mats.moisture.opacity = water * 0.36;

    mats.capsuleActive.color
      .copy(DORMANT_AMBER)
      .lerp(AWAKENED_EMERALD, bioGlow);
    mats.capsuleActive.emissive
      .copy(DORMANT_AMBER)
      .lerp(AWAKENED_EMERALD, bioGlow);
    mats.capsuleActive.emissiveIntensity =
      0.35 +
      hl['bacillus-capsules'] +
      bioGlow *
        (1.3 + (isFocused && !reducedMotion ? Math.sin(t * 5.2) * 0.32 : 0));

    // Stage 3: Sparkling off-white CaCO₃ calcite crystals bridge and seal the fracture
    if (calciteGroupRef.current) {
      calciteGroupRef.current.visible = calcite > 0.02;
    }
    if (calcite > 0.02) {
      for (let i = 0; i < CALCITE_CRYSTALS.length; i++) {
        const mesh = crystalRefs.current[i];
        if (!mesh) continue;
        const c = CALCITE_CRYSTALS[i];
        const stagger = (i / CALCITE_CRYSTALS.length) * 0.34;
        const growth = THREE.MathUtils.clamp((calcite - stagger) / 0.66, 0, 1);
        mesh.scale.set(
          c.scale[0] * Math.max(0.001, growth),
          c.scale[1] * Math.max(0.001, growth),
          c.scale[2] * Math.max(0.001, growth),
        );
      }
    }
  });

  const partHandlers = (id: BioPartId) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelectComponent(id);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (!isFocused) return;
      e.stopPropagation();
      setHoveredPart(id);
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      if (!isFocused) return;
      e.stopPropagation();
      setHoveredPart((cur) => (cur === id ? null : cur));
      document.body.style.cursor = 'auto';
    },
  });

  const noRaycast = () => null;

  return (
    <group name="bio-concrete-exhibit">
      {/* Precision Machined Steel Load-Testing Plinth & Twin Saddle Supports */}
      <mesh position={[0, 0.08, 0]} material={mats.steel} castShadow receiveShadow>
        <boxGeometry args={[1.72, 0.16, 1.06]} />
      </mesh>
      <mesh position={[0, 0.165, 0]} material={mats.brass}>
        <boxGeometry args={[1.74, 0.015, 1.08]} />
      </mesh>
      {[-0.48, 0.48].map((sx) => (
        <mesh
          key={`saddle-${sx}`}
          position={[sx, 0.26, 0]}
          material={mats.steel}
          castShadow
        >
          <boxGeometry args={[0.24, 0.2, 0.92]} />
        </mesh>
      ))}

      {/* Overhead Hydraulic Load & 3-Nozzle Rainwater Mist Arch */}
      {[-0.88, 0.88].map((ax) => (
        <mesh key={`post-${ax}`} position={[ax, 1.06, 0]} material={mats.steel}>
          <boxGeometry args={[0.072, 1.92, 0.085]} />
        </mesh>
      ))}
      <mesh position={[0, 1.98, 0]} material={mats.steel} castShadow>
        <boxGeometry args={[1.84, 0.095, 0.15]} />
      </mesh>
      {/* Brass Load-Cell Crown Collar + Analog Gauge Dial */}
      <mesh position={[0, 1.92, 0]} material={mats.brass}>
        <boxGeometry args={[0.56, 0.036, 0.17]} />
      </mesh>
      <mesh position={[0.42, 1.98, 0.085]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
        <cylinderGeometry args={[0.058, 0.058, 0.025, 20]} />
      </mesh>

      {/* Hydraulic Load Ram + 3 Stainless Rainwater Mist Nozzles */}
      <mesh ref={pressRamRef} position={[0, 1.72, 0]} material={mats.brass}>
        <cylinderGeometry args={[0.082, 0.105, 0.24, 22]} />
      </mesh>
      {[-0.22, 0, 0.22].map((nz) => (
        <mesh
          key={`mist-${nz}`}
          position={[0, 1.84, nz]}
          material={mats.rebarSteel}
        >
          <cylinderGeometry args={[0.018, 0.012, 0.08, 12]} />
        </mesh>
      ))}

      {/* ============ Fractured Bio-Concrete Structural Beam ============ */}
      <group position={[0, BLOCK_Y, 0]}>
        <mesh position={[0, 0, -0.02]} material={mats.crackVoid} raycast={noRaycast}>
          <boxGeometry args={[0.135, BLOCK_H - 0.04, BLOCK_D - 0.08]} />
        </mesh>

        {/* Left Concrete Half + Exposed Rebar Dowels + River Aggregate + Bacillus Capsules */}
        <group ref={leftHalfRef}>
          <mesh
            geometry={leftGeo}
            material={mats.concrete}
            castShadow
            receiveShadow
            {...partHandlers('aggregate-matrix')}
          />
          {/* Twin Structural Steel Rebar Dowels showing corrosion protection role */}
          {[-0.22, 0.22].map((rz) => (
            <mesh
              key={`rebar-l-${rz}`}
              position={[-HALF_W - 0.04, -0.26, rz]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.rebarSteel}
              {...partHandlers('aggregate-matrix')}
            >
              <cylinderGeometry args={[0.024, 0.024, 0.1, 12]} />
            </mesh>
          ))}
          {AGGREGATE_PEBBLES.filter((p) => p.side === -1).map((p, idx) => (
            <mesh
              key={`peb-l-${idx}`}
              position={p.pos}
              scale={p.scale}
              rotation={p.rot}
              geometry={pebbleGeo}
              material={mats.pebble}
              {...partHandlers('aggregate-matrix')}
            />
          ))}
          {CAPSULE_SEEDS.filter((c) => c.side === -1).map((c, idx) => (
            <mesh
              key={`cap-l-${idx}`}
              position={c.pos}
              rotation={c.rot}
              scale={c.scale}
              geometry={capsuleGeo}
              material={c.nearCrack ? mats.capsuleActive : mats.capsuleDormant}
              {...partHandlers('bacillus-capsules')}
            />
          ))}
        </group>

        {/* Right Concrete Half + Exposed Rebar Dowels + River Aggregate + Bacillus Capsules */}
        <group ref={rightHalfRef}>
          <mesh
            geometry={rightGeo}
            material={mats.concrete}
            castShadow
            receiveShadow
            {...partHandlers('aggregate-matrix')}
          />
          {[-0.22, 0.22].map((rz) => (
            <mesh
              key={`rebar-r-${rz}`}
              position={[HALF_W + 0.04, -0.26, rz]}
              rotation={[0, 0, Math.PI / 2]}
              material={mats.rebarSteel}
              {...partHandlers('aggregate-matrix')}
            >
              <cylinderGeometry args={[0.024, 0.024, 0.1, 12]} />
            </mesh>
          ))}
          {AGGREGATE_PEBBLES.filter((p) => p.side === 1).map((p, idx) => (
            <mesh
              key={`peb-r-${idx}`}
              position={p.pos}
              scale={p.scale}
              rotation={p.rot}
              geometry={pebbleGeo}
              material={mats.pebble}
              {...partHandlers('aggregate-matrix')}
            />
          ))}
          {CAPSULE_SEEDS.filter((c) => c.side === 1).map((c, idx) => (
            <mesh
              key={`cap-r-${idx}`}
              position={c.pos}
              rotation={c.rot}
              scale={c.scale}
              geometry={capsuleGeo}
              material={c.nearCrack ? mats.capsuleActive : mats.capsuleDormant}
              {...partHandlers('bacillus-capsules')}
            />
          ))}
        </group>

        {/* Stage 2 Translucent Moisture Film inside Fissure */}
        <mesh
          ref={moistureFilmRef}
          position={[0, 0, 0]}
          material={mats.moisture}
          visible={false}
          raycast={noRaycast}
        >
          <boxGeometry args={[0.125, BLOCK_H - 0.04, BLOCK_D - 0.04]} />
        </mesh>

        {/* Stage 3 Off-White Limestone (CaCO₃) Crystalline Seal Growing Across Crack */}
        <group
          ref={calciteGroupRef}
          visible={false}
          {...partHandlers('calcite-seal')}
        >
          {CALCITE_CRYSTALS.map((c, idx) => (
            <mesh
              key={`calcite-${idx}`}
              ref={(el) => {
                crystalRefs.current[idx] = el;
              }}
              position={c.pos}
              rotation={c.rot}
              geometry={crystalGeo}
              material={mats.calcite}
            />
          ))}
        </group>
      </group>

      {/* Stage 2 Animated Rainwater Droplets */}
      <instancedMesh
        ref={dropletsRef}
        args={[dropletGeo, mats.water, DROPLET_COUNT]}
        visible={false}
        raycast={noRaycast}
        frustumCulled={false}
      />
    </group>
  );
}
