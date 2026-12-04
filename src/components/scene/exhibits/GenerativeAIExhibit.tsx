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

const CHIP_Y = 0.78;
const CHIP_TILT_X = 0.42; // Tilted toward visitor (+Z) so the silicon die & traces read clearly
const APEX_Y = 1.96;
const PULSE_COUNT = 28;

const HIGHLIGHT_COLOR = new THREE.Color('#f3d082');
const AMBER_GLOW = new THREE.Color('#f5b942');
const GOLD_BRIGHT = new THREE.Color('#ffe6a3');

const scratchObj = new THREE.Object3D();

/** Procedural dark obsidian PCB substrate texture with crisp golden micro-bus traces & pad arrays. */
function createChipSubstrateTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep matte obsidian-slate organic substrate
  ctx.fillStyle = '#12161e';
  ctx.fillRect(0, 0, size, size);

  // Subtle metallic bevel frame
  ctx.strokeStyle = 'rgba(214, 174, 88, 0.55)';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, size - 40, size - 40);

  // Radial gold micro-bus circuit traces fanning outward from central interposer to perimeter pins
  ctx.strokeStyle = 'rgba(218, 176, 86, 0.48)';
  ctx.lineWidth = 3;
  const cx = size / 2;
  const cy = size / 2;

  for (let i = -9; i <= 9; i++) {
    const offset = i * 38;
    // Top & bottom vertical bus traces
    ctx.beginPath();
    ctx.moveTo(cx + offset * 0.62, cy - 165);
    ctx.lineTo(cx + offset * 0.88, cy - 310);
    ctx.lineTo(cx + offset * 0.96, 48);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + offset * 0.62, cy + 165);
    ctx.lineTo(cx + offset * 0.88, cy + 310);
    ctx.lineTo(cx + offset * 0.96, size - 48);
    ctx.stroke();

    // Left & right horizontal bus traces
    ctx.beginPath();
    ctx.moveTo(cx - 210, cy + offset * 0.58);
    ctx.lineTo(cx - 335, cy + offset * 0.84);
    ctx.lineTo(48, cy + offset * 0.94);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 210, cy + offset * 0.58);
    ctx.lineTo(cx + 335, cy + offset * 0.84);
    ctx.lineTo(size - 48, cy + offset * 0.94);
    ctx.stroke();
  }

  // Perimeter gold SMD micro-capacitors & contact pads
  ctx.fillStyle = '#d8ae56';
  for (let i = 0; i < 24; i++) {
    const p = 74 + i * 38;
    ctx.fillRect(p, 36, 14, 18);
    ctx.fillRect(p, size - 54, 14, 18);
    ctx.fillRect(36, p, 18, 14);
    ctx.fillRect(size - 54, p, 18, 14);
  }

  // Crisp silicon interposer bay outline
  ctx.fillStyle = '#191f2a';
  ctx.fillRect(cx - 290, cy - 230, 580, 460);
  ctx.strokeStyle = 'rgba(229, 178, 84, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx - 290, cy - 230, 580, 460);

  // Subtle corner silkscreen markings
  ctx.fillStyle = 'rgba(229, 178, 84, 0.75)';
  ctx.font = '700 26px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText('TENSOR-AI · FP8', 68, 108);
  ctx.fillText('HBM3e · 128K CTX', size - 325, size - 78);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** 4×4 Tensor Core matrix grid coordinates on the central silicon die. */
const TENSOR_TILES: Array<{ x: number; z: number; idx: number }> = (() => {
  const tiles: Array<{ x: number; z: number; idx: number }> = [];
  let idx = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      tiles.push({
        x: (c - 1.5) * 0.145,
        z: (r - 1.5) * 0.145,
        idx: idx++,
      });
    }
  }
  return tiles;
})();

/** 6 High-Bandwidth Memory (HBM3e) stacks flanking the left & right edges of the Tensor Die. */
const HBM_STACKS: Array<[number, number]> = [
  [-0.44, -0.22],
  [-0.44, 0],
  [-0.44, 0.22],
  [0.44, -0.22],
  [0.44, 0],
  [0.44, 0.22],
];

/** Diamond-cubic molecular crystal vertices & covalent bonds for Prompt #3 ("Molecular Lattice"). */
const LATTICE_ATOMS: Array<[number, number, number]> = [
  [0, 0, 0],
  [0.19, 0.19, 0.19],
  [-0.19, -0.19, 0.19],
  [-0.19, 0.19, -0.19],
  [0.19, -0.19, -0.19],
  [0.32, 0, 0],
  [-0.32, 0, 0],
  [0, 0.32, 0],
  [0, -0.32, 0],
  [0, 0, 0.32],
  [0, 0, -0.32],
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

  const heatSpreaderRef = useRef<THREE.Group | null>(null);
  const pulseMeshRef = useRef<THREE.InstancedMesh | null>(null);
  const tileMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const domeGroupRef = useRef<THREE.Group | null>(null);
  const waveGroupRef = useRef<THREE.Group | null>(null);
  const waveRingRefs = useRef<Array<THREE.Mesh | null>>([]);
  const latticeGroupRef = useRef<THREE.Group | null>(null);
  const holoChamberRef = useRef<THREE.Group | null>(null);
  const outerGimbalRef = useRef<THREE.Mesh | null>(null);

  const bondTransforms = useMemo(() => createBondTransforms(), []);
  const substrateTex = useMemo(() => createChipSubstrateTexture(), []);
  const pulseGeo = useMemo(() => new THREE.SphereGeometry(0.017, 8, 8), []);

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
    const pcbSubstrate = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: substrateTex ?? undefined,
      metalness: 0.32,
      roughness: 0.42,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const hbmBlock = new THREE.MeshStandardMaterial({
      color: '#252c38',
      metalness: 0.72,
      roughness: 0.28,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const hbmBand = new THREE.MeshStandardMaterial({
      color: '#e0b354',
      metalness: 0.86,
      roughness: 0.22,
      emissive: AMBER_GLOW,
      emissiveIntensity: 0.35,
    });
    const siliconDie = new THREE.MeshStandardMaterial({
      color: '#141923',
      metalness: 0.92,
      roughness: 0.14,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const tensorTile = new THREE.MeshStandardMaterial({
      color: '#f5cb73',
      metalness: 0.55,
      roughness: 0.2,
      emissive: AMBER_GLOW,
      emissiveIntensity: 0.78,
      toneMapped: false,
    });
    const heatSpreader = new THREE.MeshStandardMaterial({
      color: '#b8c2ce',
      metalness: 0.88,
      roughness: 0.24,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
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
      opacity: 0.1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    return {
      baseDark,
      brass,
      pcbSubstrate,
      hbmBlock,
      hbmBand,
      siliconDie,
      tensorTile,
      heatSpreader,
      pulseOrb,
      holoSolid,
      holoWire,
      emitterCone,
    };
  }, [substrateTex]);

  useEffect(() => {
    return () => {
      substrateTex?.dispose();
      pulseGeo.dispose();
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [substrateTex, pulseGeo, mats]);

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

    // 1. Cutaway smoothly lifts & fades the metallic vapor-chamber lid to reveal bare Tensor Silicon
    if (heatSpreaderRef.current) {
      heatSpreaderRef.current.position.y = 0.095 + open * 0.42;
      heatSpreaderRef.current.visible = open < 0.94;
    }
    mats.heatSpreader.opacity = 0.28 * (1 - open);

    // 2. Highlight sub-components
    const hl = highlightRef.current;
    for (const id of PART_IDS) {
      const target =
        selectedComponentId === id ? 0.65 : hoveredPart === id ? 0.25 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);
    }

    mats.pcbSubstrate.emissiveIntensity = hl['input-token-layer'] * 0.45;
    mats.hbmBlock.emissiveIntensity = hl['input-token-layer'] * 0.65;
    mats.hbmBand.emissiveIntensity =
      0.35 + hl['input-token-layer'] + cascadeRef.current * 0.8;
    mats.siliconDie.emissiveIntensity = hl['latent-attention-core'] * 0.45;
    mats.tensorTile.emissiveIntensity =
      0.72 +
      (activated ? 0.45 : 0) +
      cascadeRef.current * 1.15 +
      hl['latent-attention-core'];

    // Subtle wave ripple across the 4×4 Tensor Core silicon tiles
    if (isFocused || activated || cascadeRef.current > 0) {
      for (let i = 0; i < TENSOR_TILES.length; i++) {
        const mesh = tileMeshRefs.current[i];
        if (!mesh) continue;
        const tile = TENSOR_TILES[i];
        const pulse =
          1 +
          Math.max(
            0,
            Math.sin(t * 5.2 - (Math.abs(tile.x) + Math.abs(tile.z)) * 7.5),
          ) *
            (0.22 + cascadeRef.current * 0.55);
        mesh.scale.set(1, pulse, 1);
      }
    }

    // 3. Upward luminous inference token orbs rising from the silicon Tensor Die into the apex hologram
    const pulses = pulseMeshRef.current;
    if (pulses) {
      const showPulses = isFocused || activated || cascadeRef.current > 0;
      pulses.visible = showPulses;
      if (showPulses) {
        const speed = cascadeRef.current > 0 ? 1.55 : activated ? 0.85 : 0.42;
        for (let i = 0; i < PULSE_COUNT; i++) {
          const tile = TENSOR_TILES[i % TENSOR_TILES.length];
          const u = ((i / PULSE_COUNT) + t * speed) % 1;
          const x = THREE.MathUtils.lerp(tile.x, tile.x * 0.45, u);
          const y = THREE.MathUtils.lerp(CHIP_Y + 0.08, APEX_Y - 0.1, u);
          const z = THREE.MathUtils.lerp(tile.z * 0.7, tile.z * 0.35, u);
          const s = Math.sin(u * Math.PI) * (0.78 + cascadeRef.current * 0.65);
          scratchObj.position.set(x, y, z);
          scratchObj.scale.setScalar(Math.max(0.001, s));
          scratchObj.updateMatrix();
          pulses.setMatrixAt(i, scratchObj.matrix);
        }
        pulses.instanceMatrix.needsUpdate = true;
      }
    }

    // 4. Apex Holographic Prompt-to-Form Chamber
    if (holoChamberRef.current) {
      holoChamberRef.current.position.y =
        APEX_Y +
        (isFocused && !reducedMotion ? Math.sin(t * 1.8) * 0.028 : 0);
      if (!reducedMotion && (isFocused || activated || cascadeRef.current > 0)) {
        holoChamberRef.current.rotation.y = t * 0.46;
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
            ring.position.y = Math.sin(t * 3.4 - k * 0.72) * 0.09;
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
      {/* Precision Brushed-Dark Silicon Display Stand & Angled Cradle */}
      <mesh position={[0, 0.075, 0]} material={mats.baseDark} castShadow receiveShadow>
        <cylinderGeometry args={[0.84, 0.92, 0.15, 44]} />
      </mesh>
      <mesh position={[0, 0.155, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
        <torusGeometry args={[0.83, 0.016, 10, 48]} />
      </mesh>
      {/* Twin Angled Support Struts Elevating the AI Tensor Superchip */}
      {[-0.44, 0.44].map((sx) => (
        <mesh
          key={`stand-${sx}`}
          position={[sx, 0.44, -0.06]}
          rotation={[0.25, 0, 0]}
          material={mats.baseDark}
          castShadow
        >
          <boxGeometry args={[0.1, 0.62, 0.12]} />
        </mesh>
      ))}

      {/* ============ Sculpted AI Tensor Core Accelerator Superchip ============ */}
      <group position={[0, CHIP_Y, 0]} rotation={[CHIP_TILT_X, 0, 0]}>
        {/* Main Organic PCB Package Substrate + Gold Micro-Bus Traces (Input Token Layer) */}
        <group {...partHandlers('input-token-layer')}>
          {/* Gold-trimmed outer PCB carrier frame */}
          <mesh material={mats.brass} position={[0, -0.015, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.44, 0.055, 1.24]} />
          </mesh>
          <mesh material={mats.pcbSubstrate} position={[0, 0.005, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 0.055, 1.2]} />
          </mesh>

          {/* 4 Corner Brushed Brass Retention Brackets / Socket Bolts */}
          {[
            [-0.63, -0.53],
            [0.63, -0.53],
            [-0.63, 0.53],
            [0.63, 0.53],
          ].map(([bx, bz], i) => (
            <mesh key={`bolt-${i}`} position={[bx, 0.048, bz]} material={mats.brass}>
              <cylinderGeometry args={[0.036, 0.036, 0.035, 12]} />
            </mesh>
          ))}

          {/* 6 Stacked High-Bandwidth Memory (HBM3e) Modules flanking the Tensor Core Die */}
          {HBM_STACKS.map(([hx, hz], idx) => (
            <group key={`hbm-${idx}`} position={[hx, 0.068, hz]}>
              <mesh material={mats.hbmBlock} castShadow>
                <boxGeometry args={[0.145, 0.082, 0.175]} />
              </mesh>
              {/* Stacked DRAM layer gold accent ribs */}
              {[-0.018, 0.016].map((ry) => (
                <mesh key={ry} position={[0, ry, 0]} material={mats.hbmBand}>
                  <boxGeometry args={[0.152, 0.008, 0.182]} />
                </mesh>
              ))}
            </group>
          ))}
        </group>

        {/* Central Mirror-Black Silicon Interposer & 4×4 Glowing Tensor Core Matrix */}
        <group {...partHandlers('latent-attention-core')}>
          {/* CoWoS Silicon Interposer Slab */}
          <mesh position={[0, 0.046, 0]} material={mats.siliconDie} castShadow>
            <boxGeometry args={[0.7, 0.036, 0.7]} />
          </mesh>
          {/* Brass Die Perimeter Bezel */}
          <mesh position={[0, 0.052, 0]} material={mats.brass}>
            <boxGeometry args={[0.64, 0.028, 0.64]} />
          </mesh>
          <mesh position={[0, 0.064, 0]} material={mats.siliconDie}>
            <boxGeometry args={[0.61, 0.022, 0.61]} />
          </mesh>

          {/* 16 Luminous Golden Tensor Core Compute Tiles */}
          {TENSOR_TILES.map((tile) => (
            <mesh
              key={`tile-${tile.idx}`}
              ref={(el) => {
                tileMeshRefs.current[tile.idx] = el;
              }}
              position={[tile.x, 0.082, tile.z]}
              material={mats.tensorTile}
            >
              <boxGeometry args={[0.11, 0.018, 0.11]} />
            </mesh>
          ))}
        </group>

        {/* Translucent Brushed-Metal Vapor Chamber Frame (lifts upward & fades in Cutaway) */}
        <group ref={heatSpreaderRef} position={[0, 0.095, 0]} raycast={noRaycast}>
          <mesh material={mats.heatSpreader}>
            <boxGeometry args={[1.18, 0.035, 0.96]} />
          </mesh>
          <mesh position={[0, 0.02, 0]} material={mats.brass}>
            <boxGeometry args={[1.2, 0.008, 0.98]} />
          </mesh>
        </group>
      </group>

      {/* Luminous Inference Pulses Rising from the Tensor Core Die into the Hologram */}
      <instancedMesh
        ref={pulseMeshRef}
        args={[pulseGeo, mats.pulseOrb, PULSE_COUNT]}
        raycast={noRaycast}
        frustumCulled={false}
      />

      {/* Soft Projection Cone Rising from Chip Center to Holographic Prompt Sculpture */}
      <mesh position={[0, 1.44, 0]} material={mats.emitterCone} raycast={noRaycast}>
        <cylinderGeometry args={[0.46, 0.24, 0.98, 32, 1, true]} />
      </mesh>

      {/* ============ Apex Holographic Prompt-to-Form Projection ============ */}
      <group position={[0, APEX_Y, 0]} {...partHandlers('generative-output-matrix')}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
          <torusGeometry args={[0.56, 0.013, 10, 52]} />
        </mesh>
        <mesh ref={outerGimbalRef} rotation={[0.48, 0.25, 0]} material={mats.brass}>
          <torusGeometry args={[0.51, 0.008, 8, 44]} />
        </mesh>
      </group>

      <group
        ref={holoChamberRef}
        position={[0, APEX_Y, 0]}
        {...partHandlers('generative-output-matrix')}
      >
        {/* Prompt 1: Sculpted Geodesic Architectural Dome */}
        <group ref={domeGroupRef}>
          <mesh position={[0, -0.13, 0]} material={mats.brass}>
            <cylinderGeometry args={[0.34, 0.36, 0.065, 24]} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <mesh
                key={`dome-col-${i}`}
                position={[Math.cos(a) * 0.32, -0.06, Math.sin(a) * 0.32]}
                material={mats.brass}
              >
                <cylinderGeometry args={[0.011, 0.011, 0.085, 8]} />
              </mesh>
            );
          })}
          <mesh position={[0, -0.015, 0]} material={mats.holoSolid}>
            <sphereGeometry args={[0.31, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position={[0, -0.015, 0]} material={mats.holoWire}>
            <sphereGeometry args={[0.335, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          <mesh position={[0, -0.015, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brass}>
            <torusGeometry args={[0.33, 0.014, 8, 36]} />
          </mesh>
          <mesh position={[0, 0.3, 0]} material={mats.holoSolid}>
            <cylinderGeometry args={[0.068, 0.088, 0.052, 16]} />
          </mesh>
        </group>

        {/* Prompt 2: 7-Ring Phase-Locked Harmonic Wave */}
        <group ref={waveGroupRef} visible={false}>
          <mesh material={mats.holoSolid}>
            <octahedronGeometry args={[0.06, 1]} />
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
              <torusGeometry args={[rad, 0.018 - idx * 0.0013, 12, 44]} />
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
              <sphereGeometry args={[idx === 0 ? 0.054 : 0.036, 14, 14]} />
            </mesh>
          ))}
          {bondTransforms.map((bond, idx) => (
            <mesh
              key={`bond-${idx}`}
              position={bond.mid}
              quaternion={bond.quat}
              material={mats.holoSolid}
            >
              <cylinderGeometry args={[0.0085, 0.0085, bond.len, 8]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
