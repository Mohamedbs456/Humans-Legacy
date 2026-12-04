import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { ExhibitRenderProps } from '../../../types/museum';
import { createCanvasLabelTexture } from '../canvasLabel';

/* ------------------------------------------------------------------ */
/* Geometry constants (local space — origin sits on the pedestal deck) */
/* ------------------------------------------------------------------ */

type QuantumPartId =
  | 'cryostat-shell'
  | 'cooling-stages'
  | 'coax-loom'
  | 'qpu-core';

const PART_IDS: QuantumPartId[] = [
  'cryostat-shell',
  'cooling-stages',
  'coax-loom',
  'qpu-core',
];

const FRAME_RADIUS = 1.05;
const TOP_PLATE_Y = 2.78;

const SHELL_RADIUS = 0.7;
const SHELL_BOTTOM = 0.3;
const SHELL_DOME_H = 0.22;
const SHELL_TOP = 2.62;
/** Shell seam faces pedestal local +Z (front-center camera); halves split cleanly left/right. */
const SHELL_ROT_Y = 0;
const SHELL_SLIDE = 1.0;

const BAFFLE_RADIUS = 0.64;
const BAFFLE_TOP = 2.5;
const BAFFLE_H = 2.05;

const STAGES = [
  { label: '50 K', y: 2.32, r: 0.58 },
  { label: '4 K', y: 1.88, r: 0.5 },
  { label: '800 mK', y: 1.44, r: 0.42 },
  { label: '15 mK', y: 1.02, r: 0.34 },
] as const;
const PLATE_T = 0.05;
const MXC = STAGES[3];

const QPU_Y = 0.6;
const COAX_COUNT = 6;
const PULSES_PER_LINE = 3;
const RING_RADII = [0.22, 0.3, 0.38] as const;

/** Camera-relative axes derived from the shell rotation (camera-right & toward-camera). */
const RIGHT_AXIS = new THREE.Vector3(Math.cos(SHELL_ROT_Y), 0, -Math.sin(SHELL_ROT_Y));
const TO_CAMERA_AXIS = new THREE.Vector3(Math.sin(SHELL_ROT_Y), 0, Math.cos(SHELL_ROT_Y));
const CAMERA_ANGLE = Math.atan2(TO_CAMERA_AXIS.z, TO_CAMERA_AXIS.x);
/** Legs placed away from the line of sight so they never block the cutaway view. */
const LEG_ANGLES = [
  CAMERA_ANGLE + Math.PI / 3,
  CAMERA_ANGLE - Math.PI / 3,
  CAMERA_ANGLE + Math.PI,
];

const HIGHLIGHT_COLOR = new THREE.Color('#e9c987');
const QUBIT_GLOW_COLOR = new THREE.Color('#9fd4ff');

/* Module-level scratch objects: zero allocations inside useFrame */
const scratchVec = new THREE.Vector3();
const scratchObj = new THREE.Object3D();

/* Thermal-anchor rods between consecutive stages */
const ROD_SPECS = (() => {
  const rods: Array<{ position: [number, number, number]; length: number }> = [];
  const upperLevels = [TOP_PLATE_Y - 0.03, ...STAGES.map((s) => s.y - PLATE_T / 2)];
  STAGES.forEach((stage, g) => {
    const upper = upperLevels[g];
    const lower = stage.y + PLATE_T / 2;
    const r = stage.r * 0.82;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4 + g * 0.18;
      rods.push({
        position: [Math.cos(a) * r, (upper + lower) / 2, Math.sin(a) * r],
        length: upper - lower,
      });
    }
  });
  return rods;
})();

/* QPU suspension posts from mixing-chamber plate down to the sample package */
const QPU_POST_TOP = MXC.y - PLATE_T / 2;
const QPU_POST_BOTTOM = QPU_Y + 0.015;
const QPU_POSTS: Array<[number, number, number]> = [
  [0.1, (QPU_POST_TOP + QPU_POST_BOTTOM) / 2, 0.1],
  [-0.1, (QPU_POST_TOP + QPU_POST_BOTTOM) / 2, 0.1],
  [0.1, (QPU_POST_TOP + QPU_POST_BOTTOM) / 2, -0.1],
  [-0.1, (QPU_POST_TOP + QPU_POST_BOTTOM) / 2, -0.1],
];

function createShellProfile(): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  const domeSteps = 10;
  for (let i = 0; i <= domeSteps; i++) {
    const a = (i / domeSteps) * (Math.PI / 2);
    pts.push(
      new THREE.Vector2(
        Math.max(0.001, SHELL_RADIUS * Math.sin(a)),
        SHELL_BOTTOM + SHELL_DOME_H * (1 - Math.cos(a)),
      ),
    );
  }
  // Straight wall + top flange lip
  pts.push(new THREE.Vector2(SHELL_RADIUS, SHELL_TOP));
  pts.push(new THREE.Vector2(SHELL_RADIUS + 0.07, SHELL_TOP));
  pts.push(new THREE.Vector2(SHELL_RADIUS + 0.07, SHELL_TOP + 0.08));
  pts.push(new THREE.Vector2(SHELL_RADIUS - 0.03, SHELL_TOP + 0.08));
  return pts;
}

/* ------------------------------------------------------------------ */

export function QuantumComputerExhibit({
  isFocused,
  activated,
  cutaway,
  selectedComponentId,
  reducedMotion,
  onSelectComponent,
}: ExhibitRenderProps) {
  const [hoveredPart, setHoveredPart] = useState<QuantumPartId | null>(null);

  useEffect(() => {
    if (!isFocused) setHoveredPart(null);
  }, [isFocused]);

  /* Animated state (refs, never React state, to avoid re-renders per frame) */
  const openRef = useRef(cutaway ? 1 : 0);
  const actRef = useRef(activated ? 1 : 0);
  const timeRef = useRef(0);
  const highlightRef = useRef<Record<QuantumPartId, number>>({
    'cryostat-shell': 0,
    'cooling-stages': 0,
    'coax-loom': 0,
    'qpu-core': 0,
  });

  const shellARef = useRef<THREE.Mesh | null>(null);
  const shellBRef = useRef<THREE.Mesh | null>(null);
  const fillLightRef = useRef<THREE.PointLight | null>(null);
  const baffleRef = useRef<THREE.Group | null>(null);
  const labelsRef = useRef<THREE.Group | null>(null);
  const pulsesRef = useRef<THREE.InstancedMesh | null>(null);
  const ringRefs = useRef<Array<THREE.Mesh | null>>([]);

  /* ---------------- Materials ---------------- */
  const mats = useMemo(() => {
    const shell = new THREE.MeshStandardMaterial({
      color: '#a3acb7',
      metalness: 0.88,
      roughness: 0.3,
      transparent: true,
      side: THREE.DoubleSide,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const baffle = new THREE.MeshStandardMaterial({
      color: '#b87a4b',
      metalness: 0.92,
      roughness: 0.34,
      transparent: true,
      side: THREE.DoubleSide,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const gold = new THREE.MeshStandardMaterial({
      color: '#e6b85e',
      metalness: 0.72,
      roughness: 0.3,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const brass = new THREE.MeshStandardMaterial({
      color: '#b8956a',
      metalness: 0.7,
      roughness: 0.38,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const coax = new THREE.MeshStandardMaterial({
      color: '#c4ccd6',
      metalness: 0.95,
      roughness: 0.28,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const qpuPackage = new THREE.MeshStandardMaterial({
      color: '#c27a4a',
      metalness: 0.95,
      roughness: 0.3,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const die = new THREE.MeshStandardMaterial({
      color: '#6f9fcf',
      metalness: 0.15,
      roughness: 0.08,
      emissive: QUBIT_GLOW_COLOR,
      emissiveIntensity: 0,
    });
    const frame = new THREE.MeshStandardMaterial({
      color: '#2a313d',
      metalness: 0.75,
      roughness: 0.42,
    });
    const indicator = new THREE.MeshStandardMaterial({
      color: '#1b2633',
      metalness: 0.1,
      roughness: 0.65,
      emissive: QUBIT_GLOW_COLOR,
      emissiveIntensity: 0.12,
    });
    const pulse = new THREE.MeshBasicMaterial({
      color: '#d6f0ff',
      toneMapped: false,
    });
    const rings = RING_RADII.map(
      () =>
        new THREE.MeshBasicMaterial({
          color: QUBIT_GLOW_COLOR,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        }),
    );
    return { shell, baffle, gold, brass, coax, qpuPackage, die, frame, indicator, pulse, rings };
  }, []);

  /* ---------------- Geometries ---------------- */
  const shellGeoms = useMemo(() => {
    const profile = createShellProfile();
    return [
      new THREE.LatheGeometry(profile, 32, 0, Math.PI),
      new THREE.LatheGeometry(profile, 32, Math.PI, Math.PI),
    ] as const;
  }, []);

  const coaxCurves = useMemo(
    () =>
      Array.from({ length: COAX_COUNT }, (_, i) => {
        const base = (i / COAX_COUNT) * Math.PI * 2 + 0.3;
        // [radius, y, twist] — spirals inward from the room-temperature plate to the QPU
        const spec: Array<[number, number, number]> = [
          [0.46, 2.98, 0],
          [0.46, TOP_PLATE_Y, 0.05],
          [0.44, STAGES[0].y, 0.3],
          [0.38, STAGES[1].y, 0.55],
          [0.31, STAGES[2].y, 0.8],
          [0.24, STAGES[3].y, 1.05],
          [0.13, 0.8, 1.2],
          [0.05, QPU_Y + 0.05, 1.3],
        ];
        return new THREE.CatmullRomCurve3(
          spec.map(
            ([r, y, tw]) =>
              new THREE.Vector3(Math.cos(base + tw) * r, y, Math.sin(base + tw) * r),
          ),
        );
      }),
    [],
  );

  const coaxGeoms = useMemo(
    () => coaxCurves.map((c) => new THREE.TubeGeometry(c, 72, 0.009, 6, false)),
    [coaxCurves],
  );

  /* ---------------- Cutaway temperature labels ---------------- */
  const labels = useMemo(() => {
    const entries = [
      ...STAGES.map((s) => ({ text: s.label, y: s.y, r: s.r })),
      { text: 'QPU', y: QPU_Y + 0.02, r: 0.16 },
    ];
    return entries.map((entry) => {
      const texture = createCanvasLabelTexture(entry.text);
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
      const pos = new THREE.Vector3()
        .addScaledVector(RIGHT_AXIS, entry.r + 0.34)
        .addScaledVector(TO_CAMERA_AXIS, 0.12);
      pos.y = entry.y;
      return {
        key: entry.text,
        texture,
        material,
        position: [pos.x, pos.y, pos.z] as [number, number, number],
      };
    });
  }, []);

  /* ---------------- Disposal ---------------- */
  useEffect(() => {
    return () => {
      const { rings, ...single } = mats;
      Object.values(single).forEach((m) => m.dispose());
      rings.forEach((m) => m.dispose());
      shellGeoms.forEach((g) => g.dispose());
      coaxGeoms.forEach((g) => g.dispose());
      labels.forEach((l) => {
        l.texture?.dispose();
        l.material.dispose();
      });
    };
  }, [mats, shellGeoms, coaxGeoms, labels]);

  /* ---------------- Per-frame animation ---------------- */
  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;

    const targetOpen = cutaway ? 1 : 0;
    const targetAct = activated ? 1 : 0;
    openRef.current = reducedMotion
      ? targetOpen
      : damp(openRef.current, targetOpen, 4.2, delta);
    actRef.current = reducedMotion
      ? targetAct
      : damp(actRef.current, targetAct, 3.5, delta);
    if (!reducedMotion) timeRef.current += delta;

    const open = openRef.current;
    const act = actRef.current;
    const t = timeRef.current;

    // 1. Cryostat shell halves slide apart & fade translucent
    if (shellARef.current) shellARef.current.position.x = open * SHELL_SLIDE;
    if (shellBRef.current) shellBRef.current.position.x = -open * SHELL_SLIDE;
    mats.shell.opacity = 1 - 0.8 * open;
    mats.shell.depthWrite = open < 0.04;

    // 2. Inner radiation baffle retracts upward like a curtain
    if (baffleRef.current) {
      const s = Math.max(0.001, 1 - open * 0.97);
      baffleRef.current.scale.y = s;
      baffleRef.current.visible = open < 0.98;
    }
    mats.baffle.opacity = 1 - 0.55 * open;
    mats.baffle.depthWrite = open < 0.04;

    // 3. Stage temperature labels fade in once the shell is open
    if (labelsRef.current) labelsRef.current.visible = open > 0.02;
    const labelOpacity = THREE.MathUtils.smoothstep(open, 0.45, 1);
    for (const l of labels) l.material.opacity = labelOpacity;

    // Interior fill light (always mounted → no shader recompiles; intensity only)
    if (fillLightRef.current) fillLightRef.current.intensity = open * 2.6;

    // 4. Selection / hover highlight per sub-assembly
    const hl = highlightRef.current;
    for (const id of PART_IDS) {
      const target =
        selectedComponentId === id ? 0.42 : hoveredPart === id ? 0.18 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);
    }
    mats.shell.emissiveIntensity = hl['cryostat-shell'];
    mats.baffle.emissiveIntensity = hl['cryostat-shell'];
    mats.gold.emissiveIntensity = hl['cooling-stages'];
    mats.brass.emissiveIntensity = hl['cooling-stages'];
    mats.coax.emissiveIntensity = hl['coax-loom'];
    mats.qpuPackage.emissiveIntensity = hl['qpu-core'];
    mats.die.emissiveIntensity =
      hl['qpu-core'] * 0.6 + act * (0.9 + 0.3 * Math.sin(t * 3.2));
    mats.indicator.emissiveIntensity = 0.12 + act * (1.4 + 0.25 * Math.sin(t * 2));

    // 5. Microwave control pulses descending the coax loom
    const pulses = pulsesRef.current;
    if (pulses) {
      pulses.visible = act > 0.01;
      if (pulses.visible) {
        for (let l = 0; l < COAX_COUNT; l++) {
          for (let k = 0; k < PULSES_PER_LINE; k++) {
            const u = (t * 0.42 + k / PULSES_PER_LINE + l * 0.137) % 1;
            coaxCurves[l].getPointAt(u, scratchVec);
            scratchObj.position.copy(scratchVec);
            const edgeFade = Math.sin(u * Math.PI);
            scratchObj.scale.setScalar(Math.max(0.0001, act * (0.5 + 0.5 * edgeFade)));
            scratchObj.updateMatrix();
            pulses.setMatrixAt(l * PULSES_PER_LINE + k, scratchObj.matrix);
          }
        }
        pulses.instanceMatrix.needsUpdate = true;
      }
    }

    // 6. Quantum phase interference rings around the QPU
    for (let i = 0; i < RING_RADII.length; i++) {
      const ring = ringRefs.current[i];
      if (!ring) continue;
      ring.visible = act > 0.01;
      const s = 1 + 0.06 * Math.sin(t * 2.4 - i * 0.9);
      ring.scale.set(s, s, s);
      mats.rings[i].opacity =
        act * (0.6 - i * 0.15) * (0.75 + 0.25 * Math.sin(t * 3 - i));
    }
  });

  /* ---------------- Interaction handlers ---------------- */
  const partHandlers = (id: QuantumPartId) => ({
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      onSelectComponent(id);
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      if (!isFocused) return; // let wrapper show "focus exhibit" affordance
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
    <group name="quantum-computer-exhibit">
      {/* Soft warm fill that reveals the gilded stages when the shell opens */}
      <pointLight
        ref={fillLightRef}
        position={[TO_CAMERA_AXIS.x * 1.7, 1.8, TO_CAMERA_AXIS.z * 1.7]}
        intensity={0}
        distance={4.5}
        decay={2}
        color="#fff1dc"
      />
      {/* ============ Support frame (not selectable) ============ */}
      <group name="qc-frame">
        <mesh position={[0, 0.03, 0]} material={mats.frame} castShadow receiveShadow>
          <cylinderGeometry args={[1.14, 1.18, 0.06, 48]} />
        </mesh>
        {LEG_ANGLES.map((a) => (
          <mesh
            key={a}
            position={[
              Math.cos(a) * FRAME_RADIUS,
              (0.06 + TOP_PLATE_Y) / 2,
              Math.sin(a) * FRAME_RADIUS,
            ]}
            material={mats.frame}
            castShadow
          >
            <cylinderGeometry args={[0.035, 0.035, TOP_PLATE_Y - 0.06, 12]} />
          </mesh>
        ))}
        <mesh position={[0, TOP_PLATE_Y, 0]} material={mats.frame} castShadow>
          <cylinderGeometry args={[1.14, 1.14, 0.06, 48]} />
        </mesh>
        {/* Status band: glows when the quantum circuit is running */}
        <mesh
          position={[0, TOP_PLATE_Y, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.indicator}
        >
          <torusGeometry args={[1.145, 0.014, 8, 64]} />
        </mesh>
        {/* Pulse-tube cryocooler head */}
        <mesh position={[0, TOP_PLATE_Y + 0.19, 0]} material={mats.frame} castShadow>
          <cylinderGeometry args={[0.13, 0.13, 0.32, 24]} />
        </mesh>
        <mesh position={[0, TOP_PLATE_Y + 0.37, 0]} material={mats.frame} castShadow>
          <cylinderGeometry args={[0.17, 0.17, 0.05, 24]} />
        </mesh>
      </group>

      {/* ============ Cryostat shell (split halves) ============ */}
      <group rotation={[0, SHELL_ROT_Y, 0]} {...partHandlers('cryostat-shell')}>
        <mesh ref={shellARef} geometry={shellGeoms[0]} material={mats.shell} castShadow />
        <mesh ref={shellBRef} geometry={shellGeoms[1]} material={mats.shell} castShadow />
      </group>

      {/* Inner radiation baffle — retracts upward in cutaway */}
      <group ref={baffleRef} position={[0, BAFFLE_TOP, 0]} {...partHandlers('cryostat-shell')}>
        <mesh position={[0, -BAFFLE_H / 2, 0]} material={mats.baffle}>
          <cylinderGeometry args={[BAFFLE_RADIUS, BAFFLE_RADIUS, BAFFLE_H, 40, 1, true]} />
        </mesh>
        <mesh position={[0, -BAFFLE_H, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.baffle}>
          <circleGeometry args={[BAFFLE_RADIUS, 40]} />
        </mesh>
      </group>

      {/* ============ Dilution refrigerator cooling stages ============ */}
      <group {...partHandlers('cooling-stages')}>
        {STAGES.map((s) => (
          <mesh
            key={s.label}
            position={[0, s.y, 0]}
            material={mats.gold}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[s.r, s.r, PLATE_T, 48]} />
          </mesh>
        ))}
        {ROD_SPECS.map((rod, i) => (
          <mesh key={i} position={rod.position} material={mats.brass}>
            <cylinderGeometry args={[0.012, 0.012, rod.length, 8]} />
          </mesh>
        ))}
        {/* Heat-exchanger column */}
        <mesh
          position={[0, (STAGES[0].y + MXC.y) / 2, 0]}
          material={mats.brass}
        >
          <cylinderGeometry args={[0.045, 0.045, STAGES[0].y - MXC.y, 16]} />
        </mesh>
        {/* He-3 / He-4 mixing chamber canister */}
        <mesh position={[0.13, MXC.y + PLATE_T / 2 + 0.07, 0]} material={mats.brass} castShadow>
          <cylinderGeometry args={[0.065, 0.065, 0.14, 20]} />
        </mesh>
      </group>

      {/* ============ Superconducting coax loom ============ */}
      <group {...partHandlers('coax-loom')}>
        {coaxGeoms.map((g, i) => (
          <mesh key={i} geometry={g} material={mats.coax} />
        ))}
        {coaxCurves.map((c, i) => (
          <mesh
            key={`conn-${i}`}
            position={[c.points[0].x, c.points[0].y + 0.02, c.points[0].z]}
            material={mats.coax}
          >
            <cylinderGeometry args={[0.024, 0.024, 0.08, 12]} />
          </mesh>
        ))}
      </group>

      {/* Microwave pulse packets (instanced, non-interactive) */}
      <instancedMesh
        ref={pulsesRef}
        args={[undefined, undefined, COAX_COUNT * PULSES_PER_LINE]}
        material={mats.pulse}
        visible={false}
        raycast={noRaycast}
        frustumCulled={false}
      >
        <sphereGeometry args={[0.02, 10, 10]} />
      </instancedMesh>

      {/* ============ Logical QPU core ============ */}
      <group {...partHandlers('qpu-core')}>
        {QPU_POSTS.map((p, i) => (
          <mesh key={i} position={p} material={mats.qpuPackage}>
            <cylinderGeometry args={[0.012, 0.012, QPU_POST_TOP - QPU_POST_BOTTOM, 8]} />
          </mesh>
        ))}
        <mesh position={[0, QPU_Y, 0]} material={mats.qpuPackage} castShadow>
          <boxGeometry args={[0.28, 0.03, 0.28]} />
        </mesh>
        <mesh position={[0, QPU_Y + 0.021, 0]} material={mats.die}>
          <boxGeometry args={[0.15, 0.012, 0.15]} />
        </mesh>
      </group>

      {RING_RADII.map((r, i) => (
        <mesh
          key={r}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
          position={[0, QPU_Y + 0.02, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.rings[i]}
          visible={false}
          raycast={noRaycast}
        >
          <torusGeometry args={[r, 0.006, 8, 64]} />
        </mesh>
      ))}

      {/* ============ Cutaway stage labels ============ */}
      <group ref={labelsRef} visible={false}>
        {labels.map((l) => (
          <Billboard key={l.key} position={l.position}>
            <mesh material={l.material} renderOrder={10} raycast={noRaycast}>
              <planeGeometry args={[0.56, 0.14]} />
            </mesh>
          </Billboard>
        ))}
      </group>
    </group>
  );
}
