import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExhibitRenderProps, GenAIPrompt } from '../../../types/museum';
import { useMuseumStore } from '../../../store/useMuseumStore';

type GenAIPartId =
  | 'input-token-layer'
  | 'latent-attention-core'
  | 'generative-output-matrix';

const PART_IDS: GenAIPartId[] = [
  'input-token-layer',
  'latent-attention-core',
  'generative-output-matrix',
];

const LAYER_BASE_YS = [0.4, 0.9, 1.4] as const;
const LAYER_RADII = [0.78, 0.67, 0.56] as const;
const NODES_PER_LAYER = 12;
const PULSE_COUNT = 28;
const APEX_Y = 2.08;

const HIGHLIGHT_COLOR = new THREE.Color('#f3d082');
const AMBER_GLOW = new THREE.Color('#f5b942');
const GOLD_BRIGHT = new THREE.Color('#ffe5a3');

const scratchObj = new THREE.Object3D();
const scratchA = new THREE.Vector3();
const scratchB = new THREE.Vector3();

/** Precomputed node coordinates for each of the 3 Transformer neural layers. */
const LAYER_NODES: Array<Array<[number, number]>> = LAYER_RADII.map((r, layerIdx) => {
  const ringR = r * 0.74;
  const phase = layerIdx * 0.26;
  return Array.from({ length: NODES_PER_LAYER }, (_, i) => {
    const a = (i / NODES_PER_LAYER) * Math.PI * 2 + phase;
    return [Math.cos(a) * ringR, Math.sin(a) * ringR];
  });
});

/** Deterministic sparse multi-head attention links connecting tiers 0->1 and 1->2. */
const SYNAPSE_LINKS: Array<{
  fromLayer: number;
  fromNode: number;
  toLayer: number;
  toNode: number;
  phase: number;
}> = (() => {
  const links: Array<{
    fromLayer: number;
    fromNode: number;
    toLayer: number;
    toNode: number;
    phase: number;
  }> = [];
  for (let l = 0; l < 2; l++) {
    for (let i = 0; i < NODES_PER_LAYER; i++) {
      for (const offset of [0, 3, 8]) {
        links.push({
          fromLayer: l,
          fromNode: i,
          toLayer: l + 1,
          toNode: (i + offset) % NODES_PER_LAYER,
          phase: (l * 0.5 + i * 0.11 + offset * 0.07) % 1,
        });
      }
    }
  }
  return links;
})();

/** Diamond-cubic molecular crystal vertices & covalent bonds for Prompt #3 ("Molecular Lattice"). */
const LATTICE_ATOMS: Array<[number, number, number]> = [
  [0, 0, 0],
  [0.19, 0.19, 0.19],
  [-0.19, -0.19, 0.19],
  [-0.19, 0.19, -0.19],
  [0.19, -0.19, -0.19],
  [0.33, 0, 0],
  [-0.33, 0, 0],
  [0, 0.33, 0],
  [0, -0.33, 0],
  [0, 0, 0.33],
  [0, 0, -0.33],
];

const LATTICE_BONDS: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [1, 5],
  [1, 7],
  [1, 9],
  [2, 6],
  [2, 8],
  [2, 9],
  [3, 6],
  [3, 7],
  [3, 10],
  [4, 5],
  [4, 8],
  [4, 10],
  [5, 7],
  [6, 8],
  [7, 10],
  [8, 9],
];

function createBondTransforms() {
  const up = new THREE.Vector3(0, 1, 0);
  return LATTICE_BONDS.map(([aIdx, bIdx]) => {
    const a = new THREE.Vector3(...LATTICE_ATOMS[aIdx]);
    const b = new THREE.Vector3(...LATTICE_ATOMS[bIdx]);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const dir = b.clone().sub(a);
    const len = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      up,
      dir.clone().normalize(),
    );
    return { mid, len, quat };
  });
}

export function GenerativeAIExhibit({
  isFocused,
  activated,
  cutaway,
  selectedComponentId,
  reducedMotion,
  onSelectComponent,
}: ExhibitRenderProps) {
  const [hoveredPart, setHoveredPart] = useState<GenAIPartId | null>(null);
  const genAIPrompt = useMuseumStore((s) => s.genAIPrompt);
  const genAIPulseCounter = useMuseumStore((s) => s.genAIPulseCounter);

  useEffect(() => {
    if (!isFocused) setHoveredPart(null);
  }, [isFocused]);

  const openRef = useRef(cutaway ? 1 : 0);
  const cascadeRef = useRef(0);
  const timeRef = useRef(0);
  const promptWeightsRef = useRef<Record<GenAIPrompt, number>>({
    dome: genAIPrompt === 'dome' ? 1 : 0,
    wave: genAIPrompt === 'wave' ? 1 : 0,
    lattice: genAIPrompt === 'lattice' ? 1 : 0,
  });
  const highlightRef = useRef<Record<GenAIPartId, number>>({
    'input-token-layer': 0,
    'latent-attention-core': 0,
    'generative-output-matrix': 0,
  });

  useEffect(() => {
    if (genAIPulseCounter > 0) {
      cascadeRef.current = 1.0;
    }
  }, [genAIPulseCounter]);

  const layerGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const pulseMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const synapseGeoRef = useRef<THREE.BufferGeometry | null>(null);
  const domeGroupRef = useRef<THREE.Group | null>(null);
  const waveGroupRef = useRef<THREE.Group | null>(null);
  const waveRingRefs = useRef<Array<THREE.Mesh | null>>([]);
  const latticeGroupRef = useRef<THREE.Group | null>(null);
  const holoChamberRef = useRef<THREE.Group | null>(null);
  const outerGimbalRef = useRef<THREE.Mesh | null>(null);

  const bondTransforms = useMemo(() => createBondTransforms(), []);

  /* ---------------- Materials ---------------- */
  const mats = useMemo(() => {
    const baseDark = new THREE.MeshStandardMaterial({
      color: '#1b202b',
      metalness: 0.82,
      roughness: 0.34,
    });
    const brass = new THREE.MeshStandardMaterial({
      color: '#d8ae56',
      metalness: 0.9,
      roughness: 0.22,
    });
    const opticalLens = new THREE.MeshStandardMaterial({
      color: '#f5cb73',
      metalness: 0.4,
      roughness: 0.14,
      emissive: '#e5a93c',
      emissiveIntensity: 0.55,
    });
    const layerGlass = PART_IDS.map(
      () =>
        new THREE.MeshStandardMaterial({
          color: '#dcd0b8',
          metalness: 0.18,
          roughness: 0.1,
          transparent: true,
          opacity: 0.2,
          emissive: HIGHLIGHT_COLOR,
          emissiveIntensity: 0,
          side: THREE.DoubleSide,
        }),
    );
    const layerRing = PART_IDS.map(
      () =>
        new THREE.MeshStandardMaterial({
          color: '#d4a952',
          metalness: 0.88,
          roughness: 0.22,
          emissive: AMBER_GLOW,
          emissiveIntensity: 0.2,
        }),
    );
    const layerNode = PART_IDS.map(
      () =>
        new THREE.MeshStandardMaterial({
          color: '#fae0a0',
          metalness: 0.52,
          roughness: 0.2,
          emissive: AMBER_GLOW,
          emissiveIntensity: 0.72,
          toneMapped: false,
        }),
    );
    const synapseLine = new THREE.LineBasicMaterial({
      color: '#e5b254',
      transparent: true,
      opacity: 0.32,
    });
    const pulseOrb = new THREE.MeshBasicMaterial({
      color: '#ffe394',
      toneMapped: false,
    });
    const holoSolid = new THREE.MeshStandardMaterial({
      color: '#f7d07a',
      metalness: 0.38,
      roughness: 0.18,
      emissive: '#f0b03c',
      emissiveIntensity: 1.0,
      transparent: true,
      opacity: 0.78,
      toneMapped: false,
    });
    const holoWire = new THREE.MeshBasicMaterial({
      color: '#ffefc2',
      wireframe: true,
      transparent: true,
      opacity: 0.56,
      toneMapped: false,
    });
    const emitterCone = new THREE.MeshBasicMaterial({
      color: '#e5a93c',
      transparent: true,
      opacity: 0.11,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    return {
      baseDark,
      brass,
      opticalLens,
      layerGlass,
      layerRing,
      layerNode,
      synapseLine,
      pulseOrb,
      holoSolid,
      holoWire,
      emitterCone,
    };
  }, []);

  const synapseGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(SYNAPSE_LINKS.length * 2 * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  const nodeGeo = useMemo(() => new THREE.OctahedronGeometry(0.034, 1), []);
  const pulseGeo = useMemo(() => new THREE.SphereGeometry(0.02, 8, 8), []);

  useEffect(() => {
    synapseGeoRef.current = synapseGeometry;
    return () => {
      mats.baseDark.dispose();
      mats.brass.dispose();
      mats.opticalLens.dispose();
      mats.layerGlass.forEach((m) => m.dispose());
      mats.layerRing.forEach((m) => m.dispose());
      mats.layerNode.forEach((m) => m.dispose());
      mats.synapseLine.dispose();
      mats.pulseOrb.dispose();
      mats.holoSolid.dispose();
      mats.holoWire.dispose();
      mats.emitterCone.dispose();
      synapseGeometry.dispose();
      nodeGeo.dispose();
      pulseGeo.dispose();
    };
  }, [mats, synapseGeometry, nodeGeo, pulseGeo]);

  useEffect(() => {
    const posAttr = synapseGeometry.getAttribute(
      'position',
    ) as THREE.BufferAttribute;
    for (let i = 0; i < SYNAPSE_LINKS.length; i++) {
      const link = SYNAPSE_LINKS[i];
      const [fx, fz] = LAYER_NODES[link.fromLayer][link.fromNode];
      const [tx, tz] = LAYER_NODES[link.toLayer][link.toNode];
      posAttr.setXYZ(i * 2, fx, LAYER_BASE_YS[link.fromLayer], fz);
      posAttr.setXYZ(i * 2 + 1, tx, LAYER_BASE_YS[link.toLayer], tz);
    }
    posAttr.needsUpdate = true;
  }, [synapseGeometry]);

  /* ---------------- Per-Frame Simulation (60 FPS Focus-Aware) ---------------- */
  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;

    const targetOpen = cutaway ? 1 : 0;
    const prevOpen = openRef.current;
    openRef.current = reducedMotion
      ? targetOpen
      : damp(openRef.current, targetOpen, 4.5, delta);

    const pw = promptWeightsRef.current;
    let morphSettled = true;
    for (const p of ['dome', 'wave', 'lattice'] as GenAIPrompt[]) {
      const target = genAIPrompt === p ? 1 : 0;
      const next = reducedMotion ? target : damp(pw[p], target, 5.8, delta);
      pw[p] = Math.abs(next - target) < 0.004 ? target : next;
      if (pw[p] !== target) morphSettled = false;
    }

    if (cascadeRef.current > 0) {
      cascadeRef.current = Math.max(0, cascadeRef.current - delta * 0.42);
    }

    const open = openRef.current;
    const isActiveMotion =
      isFocused ||
      activated ||
      cascadeRef.current > 0 ||
      !morphSettled ||
      Math.abs(open - prevOpen) > 0.0005;

    if (!reducedMotion && (isActiveMotion || isFocused)) {
      timeRef.current += delta;
    }
    const t = timeRef.current;

    // 1. Update layer vertical spacing & gentle opposite rotations
    const layerYs = [
      LAYER_BASE_YS[0] - open * 0.08,
      LAYER_BASE_YS[1] + open * 0.06,
      LAYER_BASE_YS[2] + open * 0.2,
    ];
    for (let i = 0; i < 3; i++) {
      const g = layerGroupRefs.current[i];
      if (g) {
        g.position.y = layerYs[i];
        if (!reducedMotion && isFocused) {
          g.rotation.y = t * (i % 2 === 0 ? 0.14 : -0.18);
        }
      }
    }

    if (Math.abs(open - prevOpen) > 0.0005 && synapseGeoRef.current) {
      const posAttr = synapseGeoRef.current.getAttribute(
        'position',
      ) as THREE.BufferAttribute;
      for (let i = 0; i < SYNAPSE_LINKS.length; i++) {
        const link = SYNAPSE_LINKS[i];
        const [fx, fz] = LAYER_NODES[link.fromLayer][link.fromNode];
        const [tx, tz] = LAYER_NODES[link.toLayer][link.toNode];
        posAttr.setXYZ(i * 2, fx, layerYs[link.fromLayer], fz);
        posAttr.setXYZ(i * 2 + 1, tx, layerYs[link.toLayer], tz);
      }
      posAttr.needsUpdate = true;
    }

    // 2. Highlight & upward inference wave glow per tier
    const hl = highlightRef.current;
    for (let i = 0; i < PART_IDS.length; i++) {
      const id = PART_IDS[i];
      const target =
        selectedComponentId === id ? 0.65 : hoveredPart === id ? 0.25 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);

      const wavePhase = 1 - cascadeRef.current;
      const layerCenter = i * 0.34 + 0.15;
      const waveBoost =
        cascadeRef.current > 0
          ? Math.max(0, 1 - Math.abs(wavePhase - layerCenter) * 3.8) * 1.45
          : 0;

      mats.layerGlass[i].emissiveIntensity = hl[id] + waveBoost * 0.2;
      mats.layerRing[i].emissiveIntensity = 0.2 + hl[id] + waveBoost * 0.6;
      mats.layerNode[i].emissiveIntensity =
        0.65 + (activated ? 0.45 : 0) + hl[id] + waveBoost;
    }

    mats.synapseLine.opacity =
      0.24 + (activated ? 0.24 : 0) + cascadeRef.current * 0.38;

    // 3. Upward luminous inference pulses
    const pulses = pulseMeshRef.current;
    if (pulses) {
      const showPulses = isFocused || activated || cascadeRef.current > 0;
      pulses.visible = showPulses;
      if (showPulses) {
        const speed = cascadeRef.current > 0 ? 1.5 : activated ? 0.85 : 0.44;
        for (let i = 0; i < PULSE_COUNT; i++) {
          const link = SYNAPSE_LINKS[(i * 2) % SYNAPSE_LINKS.length];
          const u = (link.phase + t * speed) % 1;
          const [fx, fz] = LAYER_NODES[link.fromLayer][link.fromNode];
          const [tx, tz] = LAYER_NODES[link.toLayer][link.toNode];
          scratchA.set(fx, layerYs[link.fromLayer], fz);
          scratchB.set(tx, layerYs[link.toLayer], tz);
          scratchObj.position.lerpVectors(scratchA, scratchB, u);
          const s = Math.sin(u * Math.PI) * (0.78 + cascadeRef.current * 0.65);
          scratchObj.scale.setScalar(Math.max(0.001, s));
          scratchObj.updateMatrix();
          pulses.setMatrixAt(i, scratchObj.matrix);
        }
        pulses.instanceMatrix.needsUpdate = true;
      }
    }

    // 4. Apex Holographic Chamber Morphing & Gimbal
    if (holoChamberRef.current) {
      holoChamberRef.current.position.y =
        APEX_Y +
        open * 0.16 +
        (isFocused && !reducedMotion ? Math.sin(t * 1.8) * 0.028 : 0);
      if (!reducedMotion && (isFocused || activated || cascadeRef.current > 0)) {
        holoChamberRef.current.rotation.y = t * 0.44;
      }
    }
    if (outerGimbalRef.current && !reducedMotion && isFocused) {
      outerGimbalRef.current.rotation.z = t * 0.25;
    }

    mats.holoSolid.emissive
      .copy(AMBER_GLOW)
      .lerp(GOLD_BRIGHT, cascadeRef.current * 0.65);
    mats.holoSolid.emissiveIntensity =
      0.92 +
      (activated ? 0.35 : 0) +
      cascadeRef.current * 0.8 +
      hl['generative-output-matrix'];

    if (domeGroupRef.current) {
      domeGroupRef.current.visible = pw.dome > 0.01;
      domeGroupRef.current.scale.setScalar(Math.max(0.001, pw.dome));
    }
    if (waveGroupRef.current) {
      waveGroupRef.current.visible = pw.wave > 0.01;
      waveGroupRef.current.scale.setScalar(Math.max(0.001, pw.wave));
      if (
        pw.wave > 0.01 &&
        !reducedMotion &&
        (isFocused || activated || cascadeRef.current > 0)
      ) {
        for (let k = 0; k < 7; k++) {
          const ring = waveRingRefs.current[k];
          if (ring) {
            ring.position.y = Math.sin(t * 3.4 - k * 0.72) * 0.095;
          }
        }
      }
    }
    if (latticeGroupRef.current) {
      latticeGroupRef.current.visible = pw.lattice > 0.01;
      latticeGroupRef.current.scale.setScalar(Math.max(0.001, pw.lattice));
    }
  });

  const partHandlers = (id: GenAIPartId) => ({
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
    <group name="generative-ai-exhibit">
      {/* Sculpted Stepped Dark Anodized Base & Optical Projector Collar */}
      <mesh position={[0, 0.075, 0]} material={mats.baseDark} castShadow receiveShadow>
        <cylinderGeometry args={[0.88, 0.96, 0.15, 44]} />
      </mesh>
      <mesh position={[0, 0.18, 0]} material={mats.baseDark} castShadow>
        <cylinderGeometry args={[0.76, 0.82, 0.07, 40]} />
      </mesh>
      <mesh position={[0, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
        <torusGeometry args={[0.87, 0.016, 10, 48]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.opticalLens}>
        <torusGeometry args={[0.42, 0.014, 10, 40]} />
      </mesh>

      {/* 3 Precision Machined Brass Structural Struts (clear of front +Z sightline) */}
      {[Math.PI * 0.24, Math.PI * 0.76, -Math.PI * 0.5].map((angle) => (
        <group
          key={angle}
          position={[Math.cos(angle) * 0.84, 0.96, Math.sin(angle) * 0.84]}
        >
          <mesh material={mats.brass}>
            <cylinderGeometry args={[0.017, 0.02, 1.62, 12]} />
          </mesh>
          {/* Precision brass strut collars at each layer elevation */}
          {[-0.56, -0.06, 0.44].map((cy) => (
            <mesh key={cy} position={[0, cy, 0]} material={mats.baseDark}>
              <cylinderGeometry args={[0.032, 0.032, 0.05, 12]} />
            </mesh>
          ))}
        </group>
      ))}

      {/* 3 Clickable Transformer Neural Layers (Input -> Attention -> Generative Output) */}
      {PART_IDS.map((partId, layerIdx) => (
        <group
          key={partId}
          ref={(el) => {
            layerGroupRefs.current[layerIdx] = el;
          }}
          position={[0, LAYER_BASE_YS[layerIdx], 0]}
          {...partHandlers(partId)}
        >
          {/* Beveled Frosted Optical Glass Plate */}
          <mesh material={mats.layerGlass}>
            <cylinderGeometry
              args={[LAYER_RADII[layerIdx], LAYER_RADII[layerIdx], 0.032, 40]}
            />
          </mesh>
          {/* Outer & Inner Nested Metallic Trace Rings */}
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.layerRing}>
            <torusGeometry args={[LAYER_RADII[layerIdx], 0.015, 10, 48]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
            <torusGeometry args={[LAYER_RADII[layerIdx] * 0.42, 0.008, 8, 36]} />
          </mesh>
          {/* Central Tensor Core Crystal */}
          <mesh material={mats.layerNode}>
            <octahedronGeometry args={[0.068 - layerIdx * 0.007, 1]} />
          </mesh>
          {/* 12 Precision Perimeter Neural Attention Nodes */}
          {LAYER_NODES[layerIdx].map(([nx, nz], nIdx) => (
            <mesh
              key={`${partId}-node-${nIdx}`}
              position={[nx, 0, nz]}
              geometry={nodeGeo}
              material={mats.layerNode}
            />
          ))}
        </group>
      ))}

      {/* Synaptic Attention Pathways */}
      <lineSegments
        geometry={synapseGeometry}
        material={mats.synapseLine}
        raycast={noRaycast}
      />

      {/* Luminous Upward Inference Cascade Orbs */}
      <instancedMesh
        ref={pulseMeshRef}
        args={[pulseGeo, mats.pulseOrb, PULSE_COUNT]}
        raycast={noRaycast}
        frustumCulled={false}
      />

      {/* Apex Optical Emitter Lens Ring + Projection Beam Cone */}
      <mesh position={[0, 1.54, 0]} material={mats.baseDark}>
        <cylinderGeometry args={[0.24, 0.3, 0.06, 28]} />
      </mesh>
      <mesh position={[0, 1.575, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.opticalLens}>
        <torusGeometry args={[0.21, 0.012, 10, 32]} />
      </mesh>
      <mesh position={[0, 1.8, 0]} material={mats.emitterCone} raycast={noRaycast}>
        <cylinderGeometry args={[0.48, 0.19, 0.48, 32, 1, true]} />
      </mesh>

      {/* ============ Apex Holographic Generation Chamber ============ */}
      <group position={[0, APEX_Y, 0]} {...partHandlers('generative-output-matrix')}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
          <torusGeometry args={[0.58, 0.014, 10, 52]} />
        </mesh>
        <mesh ref={outerGimbalRef} rotation={[0.48, 0.25, 0]} material={mats.brass}>
          <torusGeometry args={[0.53, 0.0085, 8, 44]} />
        </mesh>
      </group>

      <group
        ref={holoChamberRef}
        position={[0, APEX_Y, 0]}
        {...partHandlers('generative-output-matrix')}
      >
        {/* Prompt 1: Sculpted Geodesic Architectural Dome with Colonnade Drum & Oculus */}
        <group ref={domeGroupRef}>
          {/* Stepped Colonnade Drum Base */}
          <mesh position={[0, -0.14, 0]} material={mats.brass}>
            <cylinderGeometry args={[0.35, 0.37, 0.07, 24]} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={`dome-col-${i}`}
                position={[Math.cos(a) * 0.33, -0.065, Math.sin(a) * 0.33]}
                material={mats.brass}
              >
                <cylinderGeometry args={[0.011, 0.011, 0.09, 8]} />
              </mesh>
            );
          })}
          {/* Faceted Cupola Shell + Geodesic Structural Rib Mesh */}
          <mesh position={[0, -0.02, 0]} material={mats.holoSolid}>
            <sphereGeometry args={[0.32, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position={[0, -0.02, 0]} material={mats.holoWire}>
            <sphereGeometry args={[0.345, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position={[0, -0.02, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
            <torusGeometry args={[0.34, 0.015, 8, 36]} />
          </mesh>
          {/* Crown Oculus Lantern */}
          <mesh position={[0, 0.31, 0]} material={mats.holoSolid}>
            <cylinderGeometry args={[0.07, 0.092, 0.055, 16]} />
          </mesh>
          <mesh position={[0, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
            <torusGeometry args={[0.072, 0.008, 8, 24]} />
          </mesh>
        </group>

        {/* Prompt 2: 7-Ring Phase-Locked Harmonic Wave Surface */}
        <group ref={waveGroupRef} visible={false}>
          <mesh material={mats.holoSolid}>
            <octahedronGeometry args={[0.065, 1]} />
          </mesh>
          {[0.1, 0.16, 0.22, 0.28, 0.34, 0.4, 0.46].map((rad, idx) => (
            <mesh
              key={`wave-${rad}`}
              ref={(el) => {
                waveRingRefs.current[idx] = el;
              }}
              rotation={[Math.PI / 2, 0, 0]}
              material={idx % 2 === 0 ? mats.holoSolid : mats.holoWire}
            >
              <torusGeometry args={[rad, 0.019 - idx * 0.0014, 12, 44]} />
            </mesh>
          ))}
        </group>

        {/* Prompt 3: Symmetrical Diamond-Cubic Molecular Lattice */}
        <group ref={latticeGroupRef} visible={false}>
          {LATTICE_ATOMS.map((pos, idx) => (
            <mesh
              key={`atom-${idx}`}
              position={pos}
              material={idx === 0 ? mats.brass : mats.holoSolid}
            >
              <sphereGeometry args={[idx === 0 ? 0.056 : 0.038, 14, 14]} />
            </mesh>
          ))}
          {bondTransforms.map((bond, idx) => (
            <mesh
              key={`bond-${idx}`}
              position={bond.mid}
              quaternion={bond.quat}
              material={mats.holoSolid}
            >
              <cylinderGeometry args={[0.009, 0.009, bond.len, 8]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
