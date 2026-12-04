import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { ExhibitRenderProps, NanobotStage } from '../../../types/museum';
import { useMuseumStore } from '../../../store/useMuseumStore';
import { createCanvasLabelTexture } from '../canvasLabel';

type NanobotPartId =
  | 'biosensor-array'
  | 'micro-propulsion'
  | 'repair-payload'
  | 'vessel-tissue';

const PART_IDS: NanobotPartId[] = [
  'biosensor-array',
  'micro-propulsion',
  'repair-payload',
  'vessel-tissue',
];

const CHAMBER_Y = 1.48;
const CHAMBER_RADIUS = 1.06;
const CHAMBER_HEIGHT = 2.08;

const VESSEL_LEN = 1.66;
const VESSEL_OUT_R = 0.52;
const VESSEL_IN_R = 0.44;

const RBC_COUNT = 24;
const BOT_COUNT = 8;
const STAGE_AUTO_DURATION = 2.0; // crisp 2s per stage during Play mode

const HIGHLIGHT_COLOR = new THREE.Color('#e9c987');
const DAMAGED_COLOR = new THREE.Color('#f43f5e');
const REPAIRING_COLOR = new THREE.Color('#2dd4bf');
const HEALTHY_COLOR = new THREE.Color('#a6455d');
const REPAIR_GLOW = new THREE.Color('#34d399');
const SENSOR_CYAN = new THREE.Color('#38bdf8');
const STANDBY_DIM = new THREE.Color('#1d4054');

/* Module-level scratch objects — zero allocations in useFrame */
const scratchObj = new THREE.Object3D();
const scratchColor = new THREE.Color();
const scratchTarget = new THREE.Vector3();

function seeded(n: number): number {
  const x = Math.sin(n * 17.31 + 41.7) * 43758.5453;
  return x - Math.floor(x);
}

/** Smooth biconcave erythrocyte disc profile via LatheGeometry. */
function createRedBloodCellGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const r = Math.sin(t * Math.PI) * 0.068;
    // Biconcave dimple near center
    const y = Math.cos(t * Math.PI) * (0.011 + 0.02 * Math.sin(t * Math.PI) ** 2);
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  return new THREE.LatheGeometry(pts, 16);
}

/** Helical micro-propeller geometry for each nanobot tail. */
function createPropellerGeometry(): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const turns = 2.2;
  const segs = 22;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const a = u * turns * Math.PI * 2;
    const r = 0.017 * (1 - u * 0.35);
    pts.push(new THREE.Vector3(-0.075 - u * 0.085, Math.cos(a) * r, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 24, 0.0045, 6, false);
}

interface BotSeed {
  laneY: number;
  laneZ: number;
  phase: number;
  speed: number;
  dockPos: [number, number, number];
}

const BOT_SEEDS: BotSeed[] = Array.from({ length: BOT_COUNT }, (_, i) => {
  const angle = (i / BOT_COUNT) * Math.PI * 2;
  const row = i % 2;
  const dockR = 0.14 + row * 0.1;
  return {
    laneY: -0.18 + ((i * 0.13) % 0.36),
    laneZ: -0.18 + (((i + 3) * 0.11) % 0.36),
    phase: i / BOT_COUNT,
    speed: 0.19 + (i % 3) * 0.045,
    dockPos: [
      Math.cos(angle) * dockR * 1.3,
      -VESSEL_IN_R + 0.15 + row * 0.07,
      Math.sin(angle) * dockR * 0.9,
    ],
  };
});

interface LesionCell {
  pos: [number, number, number];
  scale: number;
}

const LESION_CELLS: LesionCell[] = [
  { pos: [0, -VESSEL_IN_R + 0.025, 0], scale: 0.095 },
  { pos: [-0.14, -VESSEL_IN_R + 0.032, 0.05], scale: 0.075 },
  { pos: [0.13, -VESSEL_IN_R + 0.03, -0.05], scale: 0.08 },
  { pos: [-0.07, -VESSEL_IN_R + 0.035, -0.09], scale: 0.068 },
  { pos: [0.08, -VESSEL_IN_R + 0.035, 0.085], scale: 0.072 },
  { pos: [0.22, -VESSEL_IN_R + 0.045, 0.03], scale: 0.058 },
  { pos: [-0.22, -VESSEL_IN_R + 0.045, -0.03], scale: 0.056 },
];

export function MedicalNanobotsExhibit({
  isFocused,
  cutaway,
  selectedComponentId,
  reducedMotion,
  onSelectComponent,
}: ExhibitRenderProps) {
  const [hoveredPart, setHoveredPart] = useState<NanobotPartId | null>(null);

  const nanobotStage = useMuseumStore((s) => s.nanobotStage);
  const nanobotPlaying = useMuseumStore((s) => s.nanobotPlaying);
  const nanobotReplayCounter = useMuseumStore((s) => s.nanobotReplayCounter);

  useEffect(() => {
    if (!isFocused) setHoveredPart(null);
  }, [isFocused]);

  // Auto-advance stages cleanly while playing (2s per stage: 1 -> 2 -> 3)
  useEffect(() => {
    if (!nanobotPlaying) return;
    if (nanobotStage >= 3) {
      const endTimer = window.setTimeout(() => {
        useMuseumStore.getState().setNanobotPlaying(false);
      }, STAGE_AUTO_DURATION * 1000);
      return () => window.clearTimeout(endTimer);
    }

    const timer = window.setTimeout(() => {
      const st = useMuseumStore.getState();
      if (!st.nanobotPlaying) return;
      const next = (st.nanobotStage + 1) as NanobotStage;
      st.setNanobotStage(next);
    }, STAGE_AUTO_DURATION * 1000);

    return () => window.clearTimeout(timer);
  }, [nanobotPlaying, nanobotStage, nanobotReplayCounter]);

  const openRef = useRef(cutaway ? 1 : 0);
  const timeRef = useRef(0);
  const navElapsedRef = useRef(0);
  const initializedRef = useRef(false);
  const healProgressRef = useRef(nanobotStage === 3 ? 1 : nanobotStage === 2 ? 0.5 : 0);
  const dockBlendRef = useRef(nanobotStage === 2 ? 1 : 0);
  const powerLevelRef = useRef(nanobotStage === 3 ? 0.15 : 1);

  // Reset right-side injection sweep whenever entering Stage 1 or clicking Play/Replay
  useEffect(() => {
    if (nanobotStage === 1) {
      navElapsedRef.current = 0;
    }
  }, [nanobotStage, nanobotReplayCounter]);
  const highlightRef = useRef<Record<NanobotPartId, number>>({
    'biosensor-array': 0,
    'micro-propulsion': 0,
    'repair-payload': 0,
    'vessel-tissue': 0,
  });

  const chamberGlassRef = useRef<THREE.Mesh | null>(null);
  const frontVesselRef = useRef<THREE.Mesh | null>(null);
  const rbcRef = useRef<THREE.InstancedMesh | null>(null);
  const botRefs = useRef<Array<THREE.Group | null>>([]);
  const propRefs = useRef<Array<THREE.Mesh | null>>([]);
  const pulseRingRefs = useRef<Array<THREE.Mesh | null>>([]);
  const fillLightRef = useRef<THREE.PointLight | null>(null);
  const labelsGroupRef = useRef<THREE.Group | null>(null);

  /* ---------------- Materials ---------------- */
  const mats = useMemo(() => {
    const frame = new THREE.MeshStandardMaterial({
      color: '#252d3a',
      metalness: 0.78,
      roughness: 0.36,
    });
    const brassRing = new THREE.MeshStandardMaterial({
      color: '#c8b590',
      metalness: 0.85,
      roughness: 0.28,
    });
    const chamberGlass = new THREE.MeshStandardMaterial({
      color: '#a8d5e5',
      metalness: 0.15,
      roughness: 0.08,
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const vesselOuter = new THREE.MeshStandardMaterial({
      color: '#6e2135',
      metalness: 0.12,
      roughness: 0.52,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const vesselFront = new THREE.MeshStandardMaterial({
      color: '#822940',
      metalness: 0.1,
      roughness: 0.45,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const vesselInner = new THREE.MeshStandardMaterial({
      color: '#9b364f',
      metalness: 0.08,
      roughness: 0.6,
      side: THREE.BackSide,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const lesion = new THREE.MeshStandardMaterial({
      color: '#f43f5e',
      metalness: 0.12,
      roughness: 0.44,
      emissive: '#f43f5e',
      emissiveIntensity: 0.85,
    });
    const rbc = new THREE.MeshStandardMaterial({
      color: '#c92a42',
      metalness: 0.08,
      roughness: 0.36,
      emissive: '#590f1d',
      emissiveIntensity: 0.22,
    });
    const botChassis = new THREE.MeshStandardMaterial({
      color: '#d4dce8',
      metalness: 0.9,
      roughness: 0.22,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const biosensor = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      metalness: 0.35,
      roughness: 0.2,
      emissive: SENSOR_CYAN,
      emissiveIntensity: 1.25,
      toneMapped: false,
    });
    const propeller = new THREE.MeshStandardMaterial({
      color: '#b8c4d4',
      metalness: 0.92,
      roughness: 0.25,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const payload = new THREE.MeshStandardMaterial({
      color: '#2dd4bf',
      metalness: 0.45,
      roughness: 0.22,
      emissive: REPAIR_GLOW,
      emissiveIntensity: 0.4,
      toneMapped: false,
    });
    const repairPulse = new THREE.MeshBasicMaterial({
      color: '#34d399',
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
      side: THREE.DoubleSide,
    });

    return {
      frame,
      brassRing,
      chamberGlass,
      vesselOuter,
      vesselFront,
      vesselInner,
      lesion,
      rbc,
      botChassis,
      biosensor,
      propeller,
      payload,
      repairPulse,
    };
  }, []);

  /* ---------------- Geometries ---------------- */
  const rbcGeo = useMemo(() => createRedBloodCellGeometry(), []);
  const propGeo = useMemo(() => createPropellerGeometry(), []);

  const rbcSeeds = useMemo(
    () =>
      Array.from({ length: RBC_COUNT }, (_, i) => ({
        phase: seeded(i * 3.7),
        r: 0.08 + seeded(i * 7.1) * (VESSEL_IN_R - 0.18),
        theta: seeded(i * 11.3) * Math.PI * 2,
        speed: 0.12 + seeded(i * 5.9) * 0.08,
        tumble: seeded(i * 13.7) * Math.PI * 2,
      })),
    [],
  );

  const stageLabels = useMemo(() => {
    const items = [
      { key: 'lesion', text: 'TARGET TISSUE ZONE', pos: [0.58, -0.52, 0.24] as [number, number, number] },
      { key: 'swarm', text: 'NANOBOT SWARM (8×)', pos: [0.58, 0.46, 0.24] as [number, number, number] },
    ];
    return items.map((it) => {
      const texture = createCanvasLabelTexture(it.text, {
        width: 640,
        height: 128,
        fontSize: 44,
        accent: '#2dd4bf',
        color: '#dffcf6',
      });
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
      return { ...it, texture, material };
    });
  }, []);

  /* ---------------- Disposal ---------------- */
  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
      rbcGeo.dispose();
      propGeo.dispose();
      stageLabels.forEach((l) => {
        l.texture?.dispose();
        l.material.dispose();
      });
    };
  }, [mats, rbcGeo, propGeo, stageLabels]);

  /* ---------------- Per-Frame Simulation ---------------- */
  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;

    const targetOpen = cutaway ? 1 : 0;
    openRef.current = reducedMotion
      ? targetOpen
      : damp(openRef.current, targetOpen, 4.2, delta);

    const targetDock = nanobotStage === 2 ? 1 : 0;
    const targetHeal = nanobotStage === 3 ? 1 : nanobotStage === 2 ? 0.52 : 0;
    const targetPower = nanobotStage === 3 ? 0.14 : nanobotStage === 2 ? 1.25 : 0.85;

    dockBlendRef.current = reducedMotion
      ? targetDock
      : damp(dockBlendRef.current, targetDock, 6.2, delta);
    healProgressRef.current = reducedMotion
      ? targetHeal
      : damp(healProgressRef.current, targetHeal, 4.8, delta);
    powerLevelRef.current = reducedMotion
      ? targetPower
      : damp(powerLevelRef.current, targetPower, 5.5, delta);

    if (!reducedMotion && (isFocused || nanobotPlaying)) {
      timeRef.current += delta;
      if (nanobotStage === 1) {
        navElapsedRef.current += delta;
      }
    }

    const open = openRef.current;
    const dock = dockBlendRef.current;
    const heal = healProgressRef.current;
    const power = powerLevelRef.current;
    const t = timeRef.current;

    // 60 FPS rule: once initialized, keep unfocused/idle bio-chamber ultra-lightweight
    const settledIdle =
      initializedRef.current &&
      !isFocused &&
      !nanobotPlaying &&
      Math.abs(open - targetOpen) < 0.005 &&
      Math.abs(dock - targetDock) < 0.005 &&
      Math.abs(heal - targetHeal) < 0.005;
    if (settledIdle) return;
    initializedRef.current = true;

    // 1. Bio-containment glass slides up & fades in Cutaway mode
    if (chamberGlassRef.current) {
      chamberGlassRef.current.position.y = open * 0.72;
      chamberGlassRef.current.visible = open < 0.96;
    }
    mats.chamberGlass.opacity = 0.17 * (1 - open);
    if (frontVesselRef.current) {
      frontVesselRef.current.visible = open < 0.65;
    }
    mats.vesselFront.opacity = 0.24 * (1 - Math.min(1, open * 1.5));

    if (fillLightRef.current) {
      fillLightRef.current.intensity = 1.4 + open * 1.8;
    }
    if (labelsGroupRef.current) {
      labelsGroupRef.current.visible = open > 0.06;
    }
    const labelAlpha = THREE.MathUtils.smoothstep(open, 0.35, 1);
    for (const l of stageLabels) l.material.opacity = labelAlpha;

    // 2. Sub-component hover / selection highlights
    const hl = highlightRef.current;
    for (const id of PART_IDS) {
      const target =
        selectedComponentId === id ? 0.55 : hoveredPart === id ? 0.22 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);
    }
    mats.vesselOuter.emissiveIntensity = hl['vessel-tissue'];
    mats.vesselFront.emissiveIntensity = hl['vessel-tissue'];
    mats.vesselInner.emissiveIntensity = hl['vessel-tissue'];
    mats.propeller.emissiveIntensity = hl['micro-propulsion'];
    mats.botChassis.emissiveIntensity =
      Math.max(hl['biosensor-array'], hl['micro-propulsion'], hl['repair-payload']) * 0.55;

    // Biosensor glow dims cleanly in Stage 3 (powered down)
    mats.biosensor.emissive.copy(STANDBY_DIM).lerp(SENSOR_CYAN, Math.min(1, power));
    mats.biosensor.emissiveIntensity =
      hl['biosensor-array'] + power * (nanobotStage === 2 ? 1.5 : 0.95);
    mats.payload.emissiveIntensity =
      hl['repair-payload'] +
      (nanobotStage === 2 ? 1.65 + 0.45 * Math.sin(t * 6.5) : power * 0.3);

    // 3. Lesion tissue color transition: Inflamed Crimson -> Repairing Teal -> Healthy Rose
    if (heal < 0.55) {
      scratchColor.copy(DAMAGED_COLOR).lerp(REPAIRING_COLOR, heal / 0.55);
    } else {
      scratchColor
        .copy(REPAIRING_COLOR)
        .lerp(HEALTHY_COLOR, (heal - 0.55) / 0.45);
    }
    mats.lesion.color.copy(scratchColor);
    mats.lesion.emissive.copy(scratchColor);
    const lesionPulse =
      nanobotStage === 1
        ? 0.85 + 0.35 * Math.sin(t * 4.2)
        : nanobotStage === 2
          ? 1.15 + 0.4 * Math.sin(t * 7.0)
          : 0.14;
    mats.lesion.emissiveIntensity = lesionPulse + hl['vessel-tissue'] * 0.5;

    // 4. Gently flowing Red Blood Cells (laminar bloodstream flow right-to-left +X -> -X)
    const rbc = rbcRef.current;
    if (rbc) {
      for (let i = 0; i < RBC_COUNT; i++) {
        const s = rbcSeeds[i];
        const u = (s.phase + t * s.speed) % 1;
        const x = VESSEL_LEN * 0.47 - u * VESSEL_LEN * 0.94;
        const y = Math.sin(s.theta + t * 0.35) * s.r;
        const z = Math.cos(s.theta + t * 0.35) * s.r;
        const edgeScale = Math.min(1, Math.sin(u * Math.PI) * 3.2);
        scratchObj.position.set(x, y, z);
        scratchObj.rotation.set(
          s.tumble + t * 0.9,
          s.tumble * 0.7 + t * 0.5,
          t * 0.6,
        );
        scratchObj.scale.setScalar(Math.max(0.001, edgeScale));
        scratchObj.updateMatrix();
        rbc.setMatrixAt(i, scratchObj.matrix);
      }
      rbc.instanceMatrix.needsUpdate = true;
    }

    // 5. Autonomous Nanobot Swarm Choreography:
    //    Stage 1 (Navigate): Emerge smoothly from nowhere on the right (+X -> -X)
    //    Stage 2 (Repair):   Converge & dock over the lesion with healing pulses
    //    Stage 3 (Restored): Power down calmly and drift leftward along flow
    const navT = reducedMotion ? 1.35 : navElapsedRef.current;
    const rightEntryX = VESSEL_LEN * 0.52;
    const leftExitX = -VESSEL_LEN * 0.48;

    for (let i = 0; i < BOT_COUNT; i++) {
      const seed = BOT_SEEDS[i];
      const bot = botRefs.current[i];
      if (!bot) continue;

      const stagger = i * 0.085;
      let cruiseX = rightEntryX;
      let botScale = 1;

      if (nanobotStage === 1) {
        const localT = navT - stagger;
        if (localT <= 0) {
          // Not yet injected — hidden off at the right mouth
          cruiseX = rightEntryX;
          botScale = 0.0001;
        } else if (nanobotPlaying) {
          // Crisp 2s injection sweep from right (+X) arriving across the lesion center
          const u = Math.min(1, localT / 1.45);
          const easedU = 1 - Math.pow(1 - u, 2.2);
          const targetX = seed.dockPos[0] + 0.08;
          cruiseX = THREE.MathUtils.lerp(rightEntryX, targetX, easedU);
          botScale = THREE.MathUtils.smoothstep(u, 0, 0.16);
        } else {
          // Continuous right-to-left stream when manually inspecting Stage 1
          const u = (localT * 0.52) % 1;
          cruiseX = THREE.MathUtils.lerp(rightEntryX, leftExitX, u);
          const fadeIn = THREE.MathUtils.smoothstep(u, 0, 0.14);
          const fadeOut = 1 - THREE.MathUtils.smoothstep(u, 0.86, 1);
          botScale = Math.max(0.0001, Math.min(fadeIn, fadeOut));
        }
      } else if (nanobotStage === 3) {
        // Powered down: gently disengage & drift leftward
        const u = (seed.phase + t * seed.speed * 0.38) % 1;
        cruiseX = THREE.MathUtils.lerp(rightEntryX * 0.9, leftExitX, u);
        const fadeIn = THREE.MathUtils.smoothstep(u, 0, 0.12);
        const fadeOut = 1 - THREE.MathUtils.smoothstep(u, 0.88, 1);
        botScale = Math.max(0.0001, Math.min(fadeIn, fadeOut));
      } else {
        // Stage 2: fully materialized while converging onto dockPos
        cruiseX = seed.dockPos[0];
        botScale = 1;
      }

      const cruiseY = seed.laneY + Math.sin(t * 2.2 + i) * 0.035;
      const cruiseZ = seed.laneZ + Math.cos(t * 1.9 + i) * 0.035;

      // Docked repair hover position above lesion zone
      const hoverY = seed.dockPos[1] + Math.sin(t * 4.0 + i * 1.2) * 0.018;
      scratchTarget.set(seed.dockPos[0], hoverY, seed.dockPos[2]);

      bot.position.set(
        THREE.MathUtils.lerp(cruiseX, scratchTarget.x, dock),
        THREE.MathUtils.lerp(cruiseY, scratchTarget.y, dock),
        THREE.MathUtils.lerp(cruiseZ, scratchTarget.z, dock),
      );

      // Face left (-X, yaw = PI) so nose biosensor leads from the right; pitch down onto lesion in Stage 2
      const finalScale = THREE.MathUtils.lerp(botScale, 1, dock);
      bot.scale.setScalar(Math.max(0.0001, finalScale));
      const targetPitch = dock * -0.82;
      const targetYaw = Math.PI + dock * (Math.atan2(-seed.dockPos[2], -seed.dockPos[0]) * 0.28);
      bot.rotation.set(0, targetYaw, targetPitch);

      // Spin helical micro-propeller (slower when powered down in Stage 3)
      const prop = propRefs.current[i];
      if (prop && !reducedMotion) {
        prop.rotation.x += delta * (nanobotStage === 3 ? 2.5 : 16);
      }
    }

    // 6. Stage 2 Coherent Cellular Repair Pulses radiating onto lesion
    const pulseActive = dock > 0.25 && nanobotStage === 2;
    mats.repairPulse.opacity = pulseActive ? 0.72 * dock : 0;
    for (let k = 0; k < 3; k++) {
      const ring = pulseRingRefs.current[k];
      if (!ring) continue;
      ring.visible = pulseActive;
      if (pulseActive) {
        const phase = (t * 0.85 + k / 3) % 1;
        const s = 0.25 + phase * 1.35;
        ring.scale.set(s, s, 1);
        ring.position.y = -VESSEL_IN_R + 0.055 + (1 - phase) * 0.08;
      }
    }
  });

  const partHandlers = (id: NanobotPartId) => ({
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
    <group name="medical-nanobots-exhibit">
      {/* Soft localized bio-containment illumination */}
      <pointLight
        ref={fillLightRef}
        position={[0, CHAMBER_Y + 0.5, 1.4]}
        intensity={1.4}
        distance={4.2}
        decay={2}
        color="#d8faf4"
      />

      {/* ============ Bio-Containment Pedestal Base & Top Instrument Cap ============ */}
      <mesh position={[0, 0.22, 0]} material={mats.frame} castShadow receiveShadow>
        <cylinderGeometry args={[1.04, 1.12, 0.44, 40]} />
      </mesh>
      <mesh position={[0, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brassRing}>
        <torusGeometry args={[1.05, 0.022, 12, 56]} />
      </mesh>
      <mesh position={[0, 2.55, 0]} material={mats.frame} castShadow>
        <cylinderGeometry args={[1.08, 1.06, 0.14, 40]} />
      </mesh>
      <mesh position={[0, 2.48, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.brassRing}>
        <torusGeometry args={[1.05, 0.02, 12, 56]} />
      </mesh>
      {/* Slim vertical containment structural posts positioned clear of front sightline */}
      {[Math.PI * 0.22, Math.PI * 0.78, -Math.PI * 0.22, -Math.PI * 0.78].map((a) => (
        <mesh
          key={a}
          position={[Math.cos(a) * 1.05, CHAMBER_Y, Math.sin(a) * 1.05]}
          material={mats.frame}
        >
          <cylinderGeometry args={[0.024, 0.024, CHAMBER_HEIGHT, 10]} />
        </mesh>
      ))}

      {/* Translucent Bio-Containment Glass Cylinder (retracts upward in Cutaway) */}
      <mesh
        ref={chamberGlassRef}
        position={[0, CHAMBER_Y, 0]}
        material={mats.chamberGlass}
        raycast={noRaycast}
      >
        <cylinderGeometry args={[CHAMBER_RADIUS, CHAMBER_RADIUS, CHAMBER_HEIGHT - 0.04, 44, 1, true]} />
      </mesh>

      {/* ============ Vascular Cross-Section Assembly ============ */}
      <group position={[0, CHAMBER_Y, 0]}>
        {/* Blood Vessel Outer & Inner Cross-Section (back 230° solid, front 130° translucent window) */}
        <group {...partHandlers('vessel-tissue')}>
          {/* Main Rear Curved Vessel Wall */}
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.vesselOuter}>
            <cylinderGeometry
              args={[VESSEL_OUT_R, VESSEL_OUT_R, VESSEL_LEN, 36, 1, true, Math.PI * 0.36, Math.PI * 1.28]}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={mats.vesselInner}>
            <cylinderGeometry
              args={[VESSEL_IN_R, VESSEL_IN_R, VESSEL_LEN, 36, 1, true, Math.PI * 0.36, Math.PI * 1.28]}
            />
          </mesh>
          {/* Translucent Front Viewing Window (fades away in Cutaway) */}
          <mesh
            ref={frontVesselRef}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.vesselFront}
          >
            <cylinderGeometry
              args={[VESSEL_OUT_R, VESSEL_OUT_R, VESSEL_LEN, 28, 1, true, -Math.PI * 0.36, Math.PI * 0.72]}
            />
          </mesh>
          {/* Left & Right Cross-Section End-Rings */}
          {[-VESSEL_LEN / 2, VESSEL_LEN / 2].map((xEnd) => (
            <mesh
              key={xEnd}
              position={[xEnd, 0, 0]}
              rotation={[0, xEnd > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
              material={mats.vesselOuter}
            >
              <ringGeometry args={[VESSEL_IN_R, VESSEL_OUT_R, 36]} />
            </mesh>
          ))}

          {/* Highlighted Damaged -> Regenerating -> Restored Endothelial Tissue Zone */}
          {LESION_CELLS.map((cell, idx) => (
            <mesh
              key={`lesion-${idx}`}
              position={cell.pos}
              scale={[1.25, 0.55, 1.1]}
              material={mats.lesion}
            >
              <icosahedronGeometry args={[cell.scale, 1]} />
            </mesh>
          ))}
        </group>

        {/* Stage 2 Radial Repair Pulse Rings */}
        {[0, 1, 2].map((k) => (
          <mesh
            key={`pulse-${k}`}
            ref={(el) => {
              pulseRingRefs.current[k] = el;
            }}
            position={[0, -VESSEL_IN_R + 0.06, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            material={mats.repairPulse}
            visible={false}
            raycast={noRaycast}
            renderOrder={6}
          >
            <ringGeometry args={[0.16, 0.21, 36]} />
          </mesh>
        ))}

        {/* Instanced Flowing Red Blood Cells */}
        <instancedMesh
          ref={rbcRef}
          args={[rbcGeo, mats.rbc, RBC_COUNT]}
          raycast={noRaycast}
          frustumCulled={false}
        />

        {/* ============ 8 Interactive Autonomous Medical Nanobots ============ */}
        {BOT_SEEDS.map((_, idx) => (
          <group
            key={`nanobot-${idx}`}
            ref={(el) => {
              botRefs.current[idx] = el;
            }}
          >
            {/* Main metallic capsule hull */}
            <mesh
              rotation={[0, 0, Math.PI / 2]}
              material={mats.botChassis}
              {...partHandlers('repair-payload')}
            >
              <capsuleGeometry args={[0.032, 0.064, 6, 12]} />
            </mesh>

            {/* Central Targeted Cellular Repair Payload Emitter Ring */}
            <mesh
              rotation={[0, Math.PI / 2, 0]}
              material={mats.payload}
              {...partHandlers('repair-payload')}
            >
              <torusGeometry args={[0.036, 0.009, 8, 20]} />
            </mesh>

            {/* Front Biomarker Optical Biosensor Array */}
            <mesh
              position={[0.064, 0, 0]}
              material={mats.biosensor}
              {...partHandlers('biosensor-array')}
            >
              <sphereGeometry args={[0.022, 12, 12]} />
            </mesh>

            {/* Rear Rotating Helical Flagellar Micro-Propeller */}
            <mesh
              ref={(el) => {
                propRefs.current[idx] = el;
              }}
              geometry={propGeo}
              material={mats.propeller}
              {...partHandlers('micro-propulsion')}
            />
          </group>
        ))}

        {/* Cutaway Architectural Labels */}
        <group ref={labelsGroupRef} visible={false}>
          {stageLabels.map((l) => (
            <Billboard key={l.key} position={l.pos}>
              <mesh material={l.material} renderOrder={10} raycast={noRaycast}>
                <planeGeometry args={[0.64, 0.13]} />
              </mesh>
            </Billboard>
          ))}
        </group>
      </group>
    </group>
  );
}
