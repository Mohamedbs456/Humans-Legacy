import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExhibitRenderProps } from '../../../types/museum';
import { createFusionPlasmaMaterial } from '../shaders/fusionPlasmaShader';

/* ------------------------------------------------------------------ */
/* Geometry constants (local space — origin sits on the pedestal deck) */
/* Toroidal angle φ is measured from +x toward +z; +z faces the camera. */
/* ------------------------------------------------------------------ */

type FusionPartId = 'rebco-coils' | 'plasma-core' | 'breeding-blanket' | 'diverter-ring';

const PART_IDS: FusionPartId[] = [
  'rebco-coils',
  'plasma-core',
  'breeding-blanket',
  'diverter-ring',
];

const R_Y = 1.35; // reactor mid-plane height
const R0 = 0.82; // major radius

const PLASMA_A = 0.2;
const PLASMA_ELONG = 1.45;

const BLANKET_OUT = 0.4;
const BLANKET_IN = 0.3;
const BLANKET_ELONG = 1.35;

/** Front 120° sector, centred on +z (facing the curator camera). */
const CUT_START = Math.PI / 6;
const CUT_ARC = (2 * Math.PI) / 3;
const MAIN_START = CUT_START + CUT_ARC;
const MAIN_ARC = 2 * Math.PI - CUT_ARC;

const SECTOR_LIFT = 1.0;
const SECTOR_PUSH = 0.35;

const COIL_COUNT = 12;
const COIL_ANGLES = Array.from({ length: COIL_COUNT }, (_, k) => (k * Math.PI * 2) / COIL_COUNT);
const isFrontCoil = (phi: number) => phi > CUT_START + 0.01 && phi < CUT_START + CUT_ARC - 0.01;
const BACK_COIL_ANGLES = COIL_ANGLES.filter((a) => !isFrontCoil(a));
const FRONT_COIL_ANGLES = COIL_ANGLES.filter(isFrontCoil); // 60°, 90°, 120°

const PARTICLE_COUNT = 110;
const SAFETY_FACTOR_Q = 3.2; // poloidal turns per toroidal turn → helical field lines
const DIVERTOR_TILES = 36;
const DIVERTOR_Y = R_Y - 0.35;

const HIGHLIGHT_COLOR = new THREE.Color('#e9c987');
const HEAT_COLOR = new THREE.Color('#ff8a3d');

const scratchObj = new THREE.Object3D();

function createDCoilGeometry(): THREE.ExtrudeGeometry {
  // D-shaped coil cross-section in the radial (x) / vertical (y) plane
  const outer = new THREE.Shape();
  const xo = 0.3;
  const ho = 0.72;
  const wo = 1.08;
  outer.moveTo(xo, -ho);
  outer.lineTo(xo, ho);
  outer.absellipse(xo, 0, wo, ho, Math.PI / 2, -Math.PI / 2, true, 0);

  const hole = new THREE.Path();
  const xi = 0.38;
  const hi = 0.64;
  const wi = 0.92;
  hole.moveTo(xi, -hi);
  hole.lineTo(xi, hi);
  hole.absellipse(xi, 0, wi, hi, Math.PI / 2, -Math.PI / 2, true, 0);
  outer.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 1,
    curveSegments: 28,
  });
  geo.translate(0, 0, -0.035);
  return geo;
}

function createSoftDotTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.6)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface TorusArcProps {
  radius: number;
  tube: number;
  arc: number;
  start: number;
  elongation: number;
  material: THREE.Material;
  castShadow?: boolean;
}

/** Partial torus lying in the XZ plane, starting at toroidal angle `start`. */
function TorusArc({ radius, tube, arc, start, elongation, material, castShadow }: TorusArcProps) {
  return (
    <group rotation={[0, -start, 0]}>
      <mesh
        rotation={[Math.PI / 2, 0, 0]}
        scale={[1, 1, elongation]}
        material={material}
        castShadow={castShadow}
      >
        <torusGeometry args={[radius, tube, 24, Math.max(24, Math.round((arc / (Math.PI * 2)) * 96)), arc]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */

export function FusionReactorExhibit({
  isFocused,
  activated,
  cutaway,
  selectedComponentId,
  reducedMotion,
  onSelectComponent,
}: ExhibitRenderProps) {
  const [hoveredPart, setHoveredPart] = useState<FusionPartId | null>(null);

  useEffect(() => {
    if (!isFocused) setHoveredPart(null);
  }, [isFocused]);

  const openRef = useRef(cutaway ? 1 : 0);
  const actRef = useRef(activated ? 1 : 0);
  const timeRef = useRef(0);
  const highlightRef = useRef<Record<FusionPartId, number>>({
    'rebco-coils': 0,
    'plasma-core': 0,
    'breeding-blanket': 0,
    'diverter-ring': 0,
  });

  const sectorRef = useRef<THREE.Group | null>(null);
  const capsRef = useRef<THREE.Group | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const tilesRef = useRef<THREE.InstancedMesh | null>(null);
  const plasmaLightRef = useRef<THREE.PointLight | null>(null);
  const fillLightRef = useRef<THREE.PointLight | null>(null);

  /* ---------------- Materials ---------------- */
  const mats = useMemo(() => {
    const coil = new THREE.MeshStandardMaterial({
      color: '#a8743f',
      metalness: 0.78,
      roughness: 0.34,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const coilFront = coil.clone();
    coilFront.transparent = true;
    const solenoid = new THREE.MeshStandardMaterial({
      color: '#c27f4a',
      metalness: 0.85,
      roughness: 0.3,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const blanketOuter = new THREE.MeshStandardMaterial({
      color: '#6a727e',
      metalness: 0.75,
      roughness: 0.42,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const blanketInner = new THREE.MeshStandardMaterial({
      color: '#454b55',
      metalness: 0.6,
      roughness: 0.5,
      side: THREE.BackSide,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const sectorOuter = blanketOuter.clone();
    sectorOuter.transparent = true;
    const sectorInner = blanketInner.clone();
    sectorInner.transparent = true;
    const cap = new THREE.MeshStandardMaterial({
      color: '#9a8fb4', // lithium breeding layer cross-section
      metalness: 0.35,
      roughness: 0.55,
      side: THREE.DoubleSide,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const divertor = new THREE.MeshStandardMaterial({
      color: '#50565f',
      metalness: 0.7,
      roughness: 0.45,
      emissive: HEAT_COLOR,
      emissiveIntensity: 0,
    });
    const base = new THREE.MeshStandardMaterial({
      color: '#262c37',
      metalness: 0.7,
      roughness: 0.45,
    });
    const plasma = createFusionPlasmaMaterial();
    const dotTexture = createSoftDotTexture();
    const particles = new THREE.PointsMaterial({
      color: '#ffd29a',
      size: 0.045,
      sizeAttenuation: true,
      map: dotTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    return {
      coil,
      coilFront,
      solenoid,
      blanketOuter,
      blanketInner,
      sectorOuter,
      sectorInner,
      cap,
      divertor,
      base,
      plasma,
      particles,
      dotTexture,
    };
  }, []);

  /* ---------------- Geometries ---------------- */
  const coilGeo = useMemo(() => createDCoilGeometry(), []);

  const particleData = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const phi = new Float32Array(PARTICLE_COUNT);
    const theta0 = new Float32Array(PARTICLE_COUNT);
    const minor = new Float32Array(PARTICLE_COUNT);
    const speed = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Deterministic pseudo-random distribution (stable across reloads)
      const r1 = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const r2 = Math.abs(Math.sin(i * 78.233) * 12345.6789) % 1;
      const r3 = Math.abs(Math.sin(i * 39.425) * 98765.4321) % 1;
      phi[i] = r1 * Math.PI * 2;
      theta0[i] = r2 * Math.PI * 2;
      minor[i] = 0.08 + r3 * 0.1;
      speed[i] = 0.7 + r3 * 0.6;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, R_Y, 0), R0 + 0.4);
    return { geometry, positions, phi, theta0, minor, speed };
  }, []);

  useLayoutEffect(() => {
    const tiles = tilesRef.current;
    if (!tiles) return;
    for (let i = 0; i < DIVERTOR_TILES; i++) {
      const a = (i / DIVERTOR_TILES) * Math.PI * 2;
      scratchObj.position.set(Math.cos(a) * R0, DIVERTOR_Y, Math.sin(a) * R0);
      scratchObj.rotation.set(0, -a, 0);
      scratchObj.scale.set(1, 1, 1);
      scratchObj.updateMatrix();
      tiles.setMatrixAt(i, scratchObj.matrix);
    }
    tiles.instanceMatrix.needsUpdate = true;
    tiles.computeBoundingSphere();
  }, []);

  /* ---------------- Disposal ---------------- */
  useEffect(() => {
    return () => {
      const { dotTexture, ...materials } = mats;
      Object.values(materials).forEach((m) => m.dispose());
      dotTexture?.dispose();
      coilGeo.dispose();
      particleData.geometry.dispose();
    };
  }, [mats, coilGeo, particleData]);

  /* ---------------- Per-frame animation ---------------- */
  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;

    const targetOpen = cutaway ? 1 : 0;
    const targetAct = activated ? 1 : 0;
    openRef.current = reducedMotion ? targetOpen : damp(openRef.current, targetOpen, 4, delta);
    actRef.current = reducedMotion ? targetAct : damp(actRef.current, targetAct, 2.6, delta);
    const motionDelta = reducedMotion ? 0 : delta;
    timeRef.current += motionDelta;

    const open = openRef.current;
    const act = actRef.current;
    const t = timeRef.current;

    // 1. Front 120° sector (vessel + blanket + 3 TF coils) lifts away and fades out
    const sector = sectorRef.current;
    if (sector) {
      sector.position.y = open * SECTOR_LIFT;
      sector.position.z = open * SECTOR_PUSH;
      sector.visible = open < 0.97;
    }
    const sectorOpacity = 1 - open;
    mats.sectorOuter.opacity = sectorOpacity;
    mats.sectorInner.opacity = sectorOpacity;
    mats.coilFront.opacity = sectorOpacity;
    const solid = open < 0.04;
    mats.sectorOuter.depthWrite = solid;
    mats.sectorInner.depthWrite = solid;
    mats.coilFront.depthWrite = solid;

    // Cross-section caps only once the cut is open (prevents coplanar z-fighting when closed)
    if (capsRef.current) capsRef.current.visible = open > 0.02;
    if (fillLightRef.current) fillLightRef.current.intensity = open * 2.2;

    // 2. Highlights
    const hl = highlightRef.current;
    for (const id of PART_IDS) {
      const target = selectedComponentId === id ? 0.42 : hoveredPart === id ? 0.18 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);
    }
    mats.coil.emissiveIntensity = hl['rebco-coils'];
    mats.coilFront.emissiveIntensity = hl['rebco-coils'];
    mats.solenoid.emissiveIntensity = hl['rebco-coils'];
    mats.blanketOuter.emissiveIntensity = hl['breeding-blanket'];
    mats.blanketInner.emissiveIntensity = hl['breeding-blanket'];
    mats.sectorOuter.emissiveIntensity = hl['breeding-blanket'];
    mats.sectorInner.emissiveIntensity = hl['breeding-blanket'];
    mats.cap.emissiveIntensity = hl['breeding-blanket'];
    mats.divertor.emissiveIntensity =
      hl['diverter-ring'] * 0.6 + act * (0.55 + 0.2 * Math.sin(t * 5.3));

    // 3. Plasma shader: standby violet glow → incandescent helical burn
    mats.plasma.uniforms.uTime.value = t;
    mats.plasma.uniforms.uIntensity.value = act;
    mats.plasma.uniforms.uHighlight.value = hl['plasma-core'];
    if (plasmaLightRef.current) {
      plasmaLightRef.current.intensity = act * (3.2 + 0.4 * Math.sin(t * 7));
    }

    // 4. Confined flux particles following helical field lines (integrated → no jumps)
    const points = particlesRef.current;
    if (points) {
      points.visible = act > 0.01;
      mats.particles.opacity = act * 0.95;
      if (points.visible) {
        const { positions, phi, theta0, minor, speed } = particleData;
        const rate = 0.25 + 1.75 * act;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          phi[i] += motionDelta * speed[i] * rate;
          const theta = theta0[i] + phi[i] * SAFETY_FACTOR_Q;
          const R = R0 + minor[i] * Math.cos(theta);
          positions[i * 3] = Math.cos(phi[i]) * R;
          positions[i * 3 + 1] = R_Y + minor[i] * PLASMA_ELONG * Math.sin(theta);
          positions[i * 3 + 2] = Math.sin(phi[i]) * R;
        }
        particleData.geometry.attributes.position.needsUpdate = true;
      }
    }
  });

  /* ---------------- Interaction ---------------- */
  const partHandlers = (id: FusionPartId) => ({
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
    <group name="fusion-reactor-exhibit">
      {/* Lights are always mounted (intensity-only changes avoid shader recompiles) */}
      <pointLight
        ref={plasmaLightRef}
        position={[0, R_Y, 0]}
        intensity={0}
        distance={2.8}
        decay={2}
        color="#ff9550"
      />
      <pointLight
        ref={fillLightRef}
        position={[0, R_Y + 0.7, 1.7]}
        intensity={0}
        distance={4.2}
        decay={2}
        color="#fff1dc"
      />

      {/* ============ Support skirt & platform (not selectable) ============ */}
      <mesh position={[0, 0.3, 0]} material={mats.base} castShadow receiveShadow>
        <cylinderGeometry args={[0.45, 0.62, 0.6, 40]} />
      </mesh>
      <mesh position={[0, 0.6, 0]} material={mats.base} castShadow receiveShadow>
        <cylinderGeometry args={[1.0, 1.0, 0.04, 48]} />
      </mesh>

      {/* ============ REBCO toroidal-field coils, PF rings & solenoid ============ */}
      <group {...partHandlers('rebco-coils')}>
        {BACK_COIL_ANGLES.map((phi) => (
          <group key={phi} position={[0, R_Y, 0]} rotation={[0, -phi, 0]}>
            <mesh geometry={coilGeo} material={mats.coil} castShadow />
          </group>
        ))}
        {[R_Y + 0.8, R_Y - 0.8].map((y) => (
          <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.coil} castShadow>
            <torusGeometry args={[1.05, 0.035, 12, 72]} />
          </mesh>
        ))}
        <mesh position={[0, R_Y, 0]} material={mats.solenoid} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 1.3, 32]} />
        </mesh>
      </group>

      {/* ============ Breeding blanket / vacuum vessel (main 240°) ============ */}
      <group position={[0, R_Y, 0]} {...partHandlers('breeding-blanket')}>
        <TorusArc
          radius={R0}
          tube={BLANKET_OUT}
          arc={MAIN_ARC}
          start={MAIN_START}
          elongation={BLANKET_ELONG}
          material={mats.blanketOuter}
          castShadow
        />
        <TorusArc
          radius={R0}
          tube={BLANKET_IN}
          arc={MAIN_ARC}
          start={MAIN_START}
          elongation={BLANKET_ELONG}
          material={mats.blanketInner}
        />
        {/* Cross-section caps at both cut planes */}
        <group ref={capsRef} visible={false}>
          {[CUT_START, CUT_START + CUT_ARC].map((phi) => (
            <mesh
              key={phi}
              position={[Math.cos(phi) * R0, 0, Math.sin(phi) * R0]}
              rotation={[0, -phi, 0]}
              scale={[1, BLANKET_ELONG, 1]}
              material={mats.cap}
            >
              <ringGeometry args={[BLANKET_IN, BLANKET_OUT, 40]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ============ Removable front sector (blanket + 3 TF coils) ============ */}
      <group ref={sectorRef}>
        <group position={[0, R_Y, 0]} {...partHandlers('breeding-blanket')}>
          <TorusArc
            radius={R0}
            tube={BLANKET_OUT}
            arc={CUT_ARC}
            start={CUT_START}
            elongation={BLANKET_ELONG}
            material={mats.sectorOuter}
            castShadow
          />
          <TorusArc
            radius={R0}
            tube={BLANKET_IN}
            arc={CUT_ARC}
            start={CUT_START}
            elongation={BLANKET_ELONG}
            material={mats.sectorInner}
          />
        </group>
        <group {...partHandlers('rebco-coils')}>
          {FRONT_COIL_ANGLES.map((phi) => (
            <group key={phi} position={[0, R_Y, 0]} rotation={[0, -phi, 0]}>
              <mesh geometry={coilGeo} material={mats.coilFront} castShadow />
            </group>
          ))}
        </group>
      </group>

      {/* ============ Helical D-T plasma core ============ */}
      <group {...partHandlers('plasma-core')}>
        <mesh
          position={[0, R_Y, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[1, 1, PLASMA_ELONG]}
          material={mats.plasma}
          renderOrder={5}
        >
          <torusGeometry args={[R0, PLASMA_A, 32, 128]} />
        </mesh>
      </group>
      <points
        ref={particlesRef}
        geometry={particleData.geometry}
        material={mats.particles}
        visible={false}
        raycast={noRaycast}
        renderOrder={6}
      />

      {/* ============ Divertor: tungsten cassettes + base ring ============ */}
      <group {...partHandlers('diverter-ring')}>
        <instancedMesh
          ref={tilesRef}
          args={[undefined, undefined, DIVERTOR_TILES]}
          material={mats.divertor}
        >
          <boxGeometry args={[0.12, 0.04, 0.06]} />
        </instancedMesh>
        <mesh
          position={[0, DIVERTOR_Y - 0.03, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={mats.divertor}
        >
          <torusGeometry args={[R0, 0.02, 8, 96]} />
        </mesh>
      </group>
    </group>
  );
}
