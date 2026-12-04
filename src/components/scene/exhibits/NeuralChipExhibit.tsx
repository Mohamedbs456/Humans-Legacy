import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExhibitRenderProps, NeuralIntent } from '../../../types/museum';
import { useMuseumStore } from '../../../store/useMuseumStore';

type NeuralPartId =
  | 'neural-processor'
  | 'micro-electrodes'
  | 'wireless-transceiver';

const PART_IDS: NeuralPartId[] = [
  'neural-processor',
  'micro-electrodes',
  'wireless-transceiver',
];

const BRAIN_Y = 1.42;
/**
 * Realistic coin-sized cortical implant scale (~23 mm coin vs ~160 mm human brain length):
 * nestled flush onto the upper-right motor cortex crown.
 */
const CHIP_RADIUS = 0.086;
const CHIP_HEIGHT = 0.026;
const CHIP_POS: [number, number, number] = [0.22, 0.455, 0.08];
const CHIP_ROT: [number, number, number] = [0.14, 0.1, -0.44];
const THREAD_COUNT = 16;
const CORTEX_NODE_COUNT = 24;

const HIGHLIGHT_COLOR = new THREE.Color('#f3d082');
const PULSE_GOLD = new THREE.Color('#ffda7a');
const PULSE_CYAN = new THREE.Color('#5ce1ff');
const PULSE_EMERALD = new THREE.Color('#4ade80');

const INTENT_COLORS: Record<NeuralIntent, THREE.Color> = {
  cursor: PULSE_CYAN,
  speech: PULSE_GOLD,
  grip: PULSE_EMERALD,
};

/** Distinct anatomical cortical origin regions tucked cleanly inside the right hemisphere. */
const INTENT_CORTEX_ORIGINS: Record<NeuralIntent, [number, number, number]> = {
  cursor: [0.2, 0.19, 0.15], // Dorsal motor cortex (M1)
  speech: [0.22, 0.02, 0.2], // Ventral speech / Broca area
  grip: [0.2, 0.22, -0.06], // Premotor hand-knob zone
};

const scratchObj = new THREE.Object3D();
const scratchPoint = new THREE.Vector3();

function seeded(n: number): number {
  const x = Math.sin(n * 15.71 + 29.3) * 43758.5453;
  return x - Math.floor(x);
}

interface ThreadSpec {
  curve: THREE.CatmullRomCurve3;
  geometry: THREE.TubeGeometry;
  phase: number;
}

/** Generate 16 ultra-fine flexible golden micro-electrode filaments extending down from the coin chip. */
function createMicroThreads(): ThreadSpec[] {
  const specs: ThreadSpec[] = [];
  const origin = new THREE.Vector3(...CHIP_POS);

  for (let i = 0; i < THREAD_COUNT; i++) {
    const ring = i < 6 ? 0.024 : 0.052;
    const angle =
      (i < 6 ? i / 6 : (i - 6) / 10) * Math.PI * 2 + (i < 6 ? 0.25 : 0);
    const start = origin
      .clone()
      .add(
        new THREE.Vector3(
          Math.cos(angle) * ring,
          -0.015,
          Math.sin(angle) * ring,
        ),
      );

    const spreadX = Math.cos(angle) * (0.09 + (i % 3) * 0.038);
    const spreadZ = Math.sin(angle) * (0.14 + ((i + 1) % 3) * 0.048);
    const depth = 0.28 + (i % 4) * 0.065;

    const mid = new THREE.Vector3(
      start.x + spreadX * 0.5,
      start.y - depth * 0.52,
      start.z + spreadZ * 0.5,
    );
    const tip = new THREE.Vector3(
      Math.max(0.05, start.x + spreadX),
      start.y - depth,
      start.z + spreadZ,
    );

    const curve = new THREE.CatmullRomCurve3([tip, mid, start]);
    const geometry = new THREE.TubeGeometry(curve, 14, 0.0026, 6, false);
    specs.push({ curve, geometry, phase: i / THREAD_COUNT });
  }
  return specs;
}

/** High-resolution anatomically sculpted cerebral hemisphere with realistic gyri/sulci folding. */
function createHemisphereGeometry(side: -1 | 1): THREE.SphereGeometry {
  const geo = new THREE.SphereGeometry(0.45, 48, 36);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Flatten medial interhemispheric fissure wall cleanly
    if (x * side < 0) {
      x *= 0.16;
    } else {
      x *= 0.84;
    }

    // Anatomical anterior-posterior profile: fuller frontal lobe (+Z), tapered occipital pole (-Z)
    z *= 1.36;
    y *= 0.96;

    // Subtle Sylvian fissure & temporal lobe contour
    if (y < 0.02 && z > -0.18 && z < 0.36 && x * side > 0.16) {
      const sylvian = Math.exp(-Math.pow((y + 0.06) / 0.08, 2));
      x -= side * sylvian * 0.028;
    }
    if (z < -0.16) {
      // Gentle occipital slope
      y -= (-0.16 - z) * 0.09;
      x *= 1 - (-0.16 - z) * 0.22;
    }
    if (y < -0.2) {
      // Flatten basal cortex softly
      y = -0.2 + (y + 0.2) * 0.65;
    }

    // Layered multi-frequency cortical gyri/sulci relief
    const foldA = Math.sin(z * 19 + y * 11 + side * 0.4) * Math.cos(x * 16 - z * 7);
    const foldB = Math.sin(y * 24 - z * 13) * Math.sin(x * 20 + y * 9);
    const gyri = 0.015 * foldA + 0.007 * foldB;
    const len = Math.hypot(x, y, z) || 1;
    x += (x / len) * gyri;
    y += (y / len) * gyri;
    z += (z / len) * gyri;

    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Contoured anatomical brainstem via smooth LatheGeometry profile. */
function createBrainstemGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.062, -0.44),
    new THREE.Vector2(0.068, -0.32),
    new THREE.Vector2(0.092, -0.18), // Pons bulge
    new THREE.Vector2(0.105, -0.06),
    new THREE.Vector2(0.086, 0.06),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

/** Subtle glowing synaptic constellation points distributed inside the frosted cortex. */
const CORTEX_NODES: Array<[number, number, number]> = Array.from(
  { length: CORTEX_NODE_COUNT },
  (_, i) => {
    const side = i % 2 === 0 ? 1 : -1;
    return [
      side * (0.09 + seeded(i * 4.1) * 0.22),
      -0.14 + seeded(i * 7.3) * 0.44,
      -0.34 + seeded(i * 11.7) * 0.68,
    ];
  },
);

export function NeuralChipExhibit({
  isFocused,
  activated,
  cutaway,
  selectedComponentId,
  reducedMotion,
  onSelectComponent,
}: ExhibitRenderProps) {
  const [hoveredPart, setHoveredPart] = useState<NeuralPartId | null>(null);
  const neuralIntent = useMuseumStore((s) => s.neuralIntent);
  const neuralPulseCounter = useMuseumStore((s) => s.neuralPulseCounter);

  useEffect(() => {
    if (!isFocused) setHoveredPart(null);
  }, [isFocused]);

  const openRef = useRef(cutaway ? 1 : 0);
  const burstRef = useRef(0);
  const timeRef = useRef(0);
  const highlightRef = useRef<Record<NeuralPartId, number>>({
    'neural-processor': 0,
    'micro-electrodes': 0,
    'wireless-transceiver': 0,
  });

  useEffect(() => {
    if (neuralPulseCounter > 0) {
      burstRef.current = 1.0;
    }
  }, [neuralPulseCounter]);

  const leftHemiRef = useRef<THREE.Group | null>(null);
  const rightHemiRef = useRef<THREE.Group | null>(null);
  const spikeMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const cortexBeaconRef = useRef<THREE.Group | null>(null);
  const telemetryRingRefs = useRef<Array<THREE.Mesh | null>>([]);

  /* ---------------- Geometries & Materials ---------------- */
  const leftHemiGeo = useMemo(() => createHemisphereGeometry(-1), []);
  const rightHemiGeo = useMemo(() => createHemisphereGeometry(1), []);
  const stemGeo = useMemo(() => createBrainstemGeometry(), []);
  const threads = useMemo(() => createMicroThreads(), []);
  const spikeGeo = useMemo(() => new THREE.SphereGeometry(0.011, 8, 8), []);
  const nodeGeo = useMemo(() => new THREE.SphereGeometry(0.0085, 6, 6), []);

  const mats = useMemo(() => {
    const base = new THREE.MeshStandardMaterial({
      color: '#1b212d',
      metalness: 0.84,
      roughness: 0.32,
    });
    const brushedMetal = new THREE.MeshStandardMaterial({
      color: '#8f9aa8',
      metalness: 0.88,
      roughness: 0.26,
    });
    const brassTrim = new THREE.MeshStandardMaterial({
      color: '#cfa455',
      metalness: 0.88,
      roughness: 0.24,
    });
    const frostedBrain = new THREE.MeshStandardMaterial({
      color: '#d4e2f4',
      metalness: 0.12,
      roughness: 0.24,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const brainCoreGlow = new THREE.MeshStandardMaterial({
      color: '#7da2c8',
      metalness: 0.08,
      roughness: 0.48,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const titaniumChip = new THREE.MeshStandardMaterial({
      color: '#d4dbe4',
      metalness: 0.94,
      roughness: 0.18,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const chipBezel = new THREE.MeshStandardMaterial({
      color: '#202632',
      metalness: 0.72,
      roughness: 0.26,
    });
    const chipCore = new THREE.MeshStandardMaterial({
      color: '#e5a93c',
      metalness: 0.65,
      roughness: 0.18,
      emissive: PULSE_GOLD,
      emissiveIntensity: 0.9,
      toneMapped: false,
    });
    const goldThread = new THREE.MeshStandardMaterial({
      color: '#e4ba5e',
      metalness: 0.95,
      roughness: 0.18,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0.2,
    });
    const transceiverCoil = new THREE.MeshStandardMaterial({
      color: '#d8b66c',
      metalness: 0.88,
      roughness: 0.22,
      emissive: PULSE_CYAN,
      emissiveIntensity: 0.28,
      toneMapped: false,
    });
    const spikePulse = new THREE.MeshBasicMaterial({
      color: '#5ce1ff',
      toneMapped: false,
    });
    const cortexNode = new THREE.MeshBasicMaterial({
      color: '#b8d7f5',
      transparent: true,
      opacity: 0.42,
    });
    const cortexGlow = new THREE.MeshBasicMaterial({
      color: '#5ce1ff',
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const telemetryRing = new THREE.MeshBasicMaterial({
      color: '#5ce1ff',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    return {
      base,
      brushedMetal,
      brassTrim,
      frostedBrain,
      brainCoreGlow,
      titaniumChip,
      chipBezel,
      chipCore,
      goldThread,
      transceiverCoil,
      spikePulse,
      cortexNode,
      cortexGlow,
      telemetryRing,
    };
  }, []);

  useEffect(() => {
    return () => {
      leftHemiGeo.dispose();
      rightHemiGeo.dispose();
      stemGeo.dispose();
      threads.forEach((th) => th.geometry.dispose());
      spikeGeo.dispose();
      nodeGeo.dispose();
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [leftHemiGeo, rightHemiGeo, stemGeo, threads, spikeGeo, nodeGeo, mats]);

  /* ---------------- Per-Frame Neural Decoding Simulation ---------------- */
  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;

    const targetOpen = cutaway ? 1 : 0;
    openRef.current = reducedMotion
      ? targetOpen
      : damp(openRef.current, targetOpen, 4.5, delta);

    if (burstRef.current > 0) {
      burstRef.current = Math.max(0, burstRef.current - delta * 0.32);
    }

    const activeSim = isFocused || activated || burstRef.current > 0;
    if (!reducedMotion && activeSim) {
      timeRef.current += delta;
    }

    const open = openRef.current;
    const burst = burstRef.current;
    const t = timeRef.current;

    // 1. Cutaway glides frosted hemispheres outward to expose micro-electrode thread fan
    if (leftHemiRef.current) {
      leftHemiRef.current.position.x = -0.045 - open * 0.3;
    }
    if (rightHemiRef.current) {
      rightHemiRef.current.position.x = 0.045 + open * 0.14;
    }
    mats.frostedBrain.opacity = 0.32 - open * 0.14;

    // 2. Highlight sub-assemblies
    const hl = highlightRef.current;
    for (const id of PART_IDS) {
      const target =
        selectedComponentId === id ? 0.65 : hoveredPart === id ? 0.25 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);
    }

    const intentColor = INTENT_COLORS[neuralIntent];
    mats.titaniumChip.emissiveIntensity = hl['neural-processor'];
    mats.goldThread.emissiveIntensity =
      0.2 + hl['micro-electrodes'] + burst * 0.65;
    mats.chipCore.emissive.copy(intentColor);
    mats.chipCore.emissiveIntensity =
      0.75 + (activated ? 0.6 : 0) + burst * 1.15 + hl['neural-processor'];
    mats.transceiverCoil.emissive.copy(intentColor);
    mats.transceiverCoil.emissiveIntensity =
      0.28 + hl['wireless-transceiver'] + (activated ? 0.75 : 0) + burst * 0.9;
    mats.spikePulse.color.copy(intentColor);
    mats.cortexGlow.color.copy(intentColor);
    mats.telemetryRing.color.copy(intentColor);

    // 3. Soft internal cortical firing beacon at active motor/speech/grip region
    if (cortexBeaconRef.current) {
      const [ox, oy, oz] = INTENT_CORTEX_ORIGINS[neuralIntent];
      cortexBeaconRef.current.position.set(ox, oy, oz);
      const pulseScale =
        0.85 + (activeSim ? Math.sin(t * 7.0) * 0.18 : 0) + burst * 0.35;
      cortexBeaconRef.current.scale.setScalar(pulseScale);
      mats.cortexGlow.opacity = activeSim ? 0.18 + burst * 0.22 : 0.08;
    }

    // 4. Bio-electric spikes climbing the 16 ultra-fine golden micro-electrodes into the coin chip
    const spikes = spikeMeshRef.current;
    if (spikes) {
      spikes.visible = activeSim;
      if (activeSim) {
        const speed = burst > 0 ? 1.55 : activated ? 0.95 : 0.46;
        for (let i = 0; i < THREAD_COUNT; i++) {
          const th = threads[i];
          const u = (th.phase + t * speed) % 1;
          th.curve.getPoint(u, scratchPoint);
          scratchObj.position.copy(scratchPoint);
          const s = Math.sin(u * Math.PI) * (0.85 + burst * 0.6);
          scratchObj.scale.setScalar(Math.max(0.001, s));
          scratchObj.updateMatrix();
          spikes.setMatrixAt(i, scratchObj.matrix);
        }
        spikes.instanceMatrix.needsUpdate = true;
      }
    }

    // 5. Delicate expanding wireless telemetry rings scaled to the realistic coin transceiver
    const showRings = activated || burst > 0;
    mats.telemetryRing.opacity = showRings ? 0.45 + burst * 0.45 : 0;
    for (let k = 0; k < 3; k++) {
      const ring = telemetryRingRefs.current[k];
      if (!ring) continue;
      ring.visible = showRings;
      if (showRings) {
        const phase = (t * 0.9 + k / 3) % 1;
        const s = 0.65 + phase * 2.4;
        ring.scale.set(s, s, 1);
        ring.position.y = 0.04 + phase * 0.34;
      }
    }
  });

  const partHandlers = (id: NeuralPartId) => ({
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
    <group name="neural-chip-exhibit">
      {/* Precision Stepped Medical Stand & Brushed Cradle */}
      <mesh position={[0, 0.08, 0]} material={mats.base} castShadow receiveShadow>
        <cylinderGeometry args={[0.74, 0.84, 0.16, 44]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={mats.base} castShadow>
        <cylinderGeometry args={[0.56, 0.64, 0.08, 40]} />
      </mesh>
      <mesh position={[0, 0.165, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brassTrim}>
        <torusGeometry args={[0.73, 0.015, 10, 48]} />
      </mesh>
      <mesh position={[0, 0.225, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brassTrim}>
        <torusGeometry args={[0.56, 0.01, 10, 40]} />
      </mesh>
      {/* Brushed Titanium Support Column + Upper Collar */}
      <mesh position={[0, 0.56, -0.06]} material={mats.brushedMetal}>
        <cylinderGeometry args={[0.045, 0.068, 0.68, 22]} />
      </mesh>
      <mesh position={[0, 0.89, -0.06]} rotation={[Math.PI / 2, 0, 0]} material={mats.brassTrim}>
        <torusGeometry args={[0.068, 0.012, 10, 24]} />
      </mesh>

      {/* ============ Sculpted Frosted-Glass Anatomical Brain ============ */}
      <group position={[0, BRAIN_Y, 0]}>
        {/* Contoured Anatomical Brainstem */}
        <mesh
          position={[0, -0.22, -0.08]}
          rotation={[0.2, 0, 0]}
          geometry={stemGeo}
          material={mats.frostedBrain}
        />

        {/* Foliated Cerebellum Lobes */}
        {[-0.16, 0.16].map((cx) => (
          <group key={`cb-${cx}`} position={[cx, -0.31, -0.34]}>
            <mesh scale={[1.08, 0.76, 0.9]} material={mats.frostedBrain}>
              <sphereGeometry args={[0.175, 22, 16]} />
            </mesh>
            {/* Subtle horizontal cerebellar folia accent rings */}
            {[-0.05, 0, 0.05].map((fy) => (
              <mesh
                key={fy}
                position={[0, fy, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.brainCoreGlow}
                raycast={noRaycast}
              >
                <torusGeometry args={[0.145 - Math.abs(fy) * 0.45, 0.004, 6, 24]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Left & Right Sculpted Frosted Cerebral Hemispheres */}
        <group ref={leftHemiRef} position={[-0.045, 0, 0]}>
          <mesh geometry={leftHemiGeo} material={mats.frostedBrain} />
          <mesh
            geometry={leftHemiGeo}
            scale={[0.84, 0.84, 0.84]}
            material={mats.brainCoreGlow}
            raycast={noRaycast}
          />
        </group>

        <group ref={rightHemiRef} position={[0.045, 0, 0]}>
          <mesh geometry={rightHemiGeo} material={mats.frostedBrain} />
          <mesh
            geometry={rightHemiGeo}
            scale={[0.84, 0.84, 0.84]}
            material={mats.brainCoreGlow}
            raycast={noRaycast}
          />
        </group>

        {/* Subtle Internal Cortical Synaptic Nodes */}
        {CORTEX_NODES.map((pos, idx) => (
          <mesh
            key={`cnode-${idx}`}
            position={pos}
            geometry={nodeGeo}
            material={mats.cortexNode}
            raycast={noRaycast}
          />
        ))}

        {/* Soft Layered Internal Cortical Firing Beacon */}
        <group ref={cortexBeaconRef} position={INTENT_CORTEX_ORIGINS.cursor}>
          <mesh material={mats.cortexGlow} raycast={noRaycast}>
            <sphereGeometry args={[0.075, 16, 16]} />
          </mesh>
          <mesh material={mats.spikePulse} raycast={noRaycast}>
            <sphereGeometry args={[0.022, 12, 12]} />
          </mesh>
        </group>

        {/* 16 Hair-Thin Flexible Golden Micro-Electrode Threads */}
        <group {...partHandlers('micro-electrodes')}>
          {threads.map((th, idx) => (
            <mesh
              key={`thread-${idx}`}
              geometry={th.geometry}
              material={mats.goldThread}
            />
          ))}
        </group>

        {/* Animated Bio-Electric Action Potentials ascending into the Coin Chip */}
        <instancedMesh
          ref={spikeMeshRef}
          args={[spikeGeo, mats.spikePulse, THREAD_COUNT]}
          raycast={noRaycast}
          frustumCulled={false}
        />

        {/* ============ Realistic Coin-Sized Titanium Neural Processor (r = 0.086) ============ */}
        <group position={CHIP_POS} rotation={CHIP_ROT}>
          {/* Hermetically Sealed Coin-Sized Brushed Titanium Housing */}
          <group {...partHandlers('neural-processor')}>
            <mesh material={mats.titaniumChip} castShadow>
              <cylinderGeometry
                args={[CHIP_RADIUS, CHIP_RADIUS * 1.04, CHIP_HEIGHT, 36]}
              />
            </mesh>
            {/* Dark recessed precision ASIC bezel */}
            <mesh position={[0, CHIP_HEIGHT * 0.42, 0]} material={mats.chipBezel}>
              <cylinderGeometry
                args={[CHIP_RADIUS * 0.72, CHIP_RADIUS * 0.72, 0.006, 28]}
              />
            </mesh>
            {/* Miniature Glowing Sapphire-Gold ASIC Processor Die */}
            <mesh position={[0, CHIP_HEIGHT * 0.52, 0]} material={mats.chipCore}>
              <cylinderGeometry
                args={[CHIP_RADIUS * 0.48, CHIP_RADIUS * 0.48, 0.008, 24]}
              />
            </mesh>
          </group>

          {/* Inductive Wireless Telemetry Coil & Expanding Signal Arcs */}
          <group {...partHandlers('wireless-transceiver')}>
            <mesh
              position={[0, CHIP_HEIGHT * 0.48, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.transceiverCoil}
            >
              <torusGeometry args={[CHIP_RADIUS * 0.84, 0.0065, 10, 36]} />
            </mesh>
            {[0, 1, 2].map((k) => (
              <mesh
                key={`telemetry-${k}`}
                ref={(el) => {
                  telemetryRingRefs.current[k] = el;
                }}
                position={[0, 0.04, 0]}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.telemetryRing}
                visible={false}
                raycast={noRaycast}
              >
                <ringGeometry args={[0.075, 0.088, 36]} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
