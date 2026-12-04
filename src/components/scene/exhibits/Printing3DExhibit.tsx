import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExhibitRenderProps, PrintModel } from '../../../types/museum';
import { useMuseumStore } from '../../../store/useMuseumStore';

type PrintPartId = 'hotend-nozzle' | 'corexy-gantry' | 'filament-system';

const PART_IDS: PrintPartId[] = [
  'hotend-nozzle',
  'corexy-gantry',
  'filament-system',
];

const FRAME_W = 1.34;
const FRAME_H = 1.72;
const FRAME_D = 1.18;
const BED_Y = 0.28;
const LAYER_COUNT = 28;
const PRINT_TOTAL_H = 0.84;
const LAYER_H = PRINT_TOTAL_H / LAYER_COUNT;

const HIGHLIGHT_COLOR = new THREE.Color('#f3d082');
const NOZZLE_GLOW = new THREE.Color('#ff7b29');

/** Crisp calibrated PEI build-plate grid texture. */
function createPeiBedTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#20252e';
  ctx.fillRect(0, 0, size, size);

  // Fine calibration grid
  ctx.strokeStyle = 'rgba(229, 169, 60, 0.24)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 8; i++) {
    const p = (i / 8) * size;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();
  }

  // Center crosshair & border frame
  ctx.strokeStyle = 'rgba(229, 169, 60, 0.58)';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, size - 20, size - 20);
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 118, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Crisp angled front OLED printer status screen texture. */
function createPrinterOledTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#0c1118';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(229, 169, 60, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

  ctx.fillStyle = '#e5a93c';
  ctx.font = '700 28px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText('COREXY PRO · 2015–2025', 24, 48);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 32px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText('NOZZLE 220°C   BED 60°C', 24, 104);

  ctx.fillStyle = '#34d399';
  ctx.font = '600 26px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText('● INPUT SHAPING  0.16 mm', 24, 156);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Involute 14-tooth planetary gear slice with spoke weight-reduction cutouts. */
function createGearLayerGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const teeth = 14;
  const rInner = 0.26;
  const rOuter = 0.345;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const p0x = Math.cos(a0) * rInner;
    const p0y = Math.sin(a0) * rInner;
    const p1x = Math.cos(a0 + step * 0.2) * rOuter;
    const p1y = Math.sin(a0 + step * 0.2) * rOuter;
    const p2x = Math.cos(a0 + step * 0.52) * rOuter;
    const p2y = Math.sin(a0 + step * 0.52) * rOuter;
    const p3x = Math.cos(a0 + step * 0.72) * rInner;
    const p3y = Math.sin(a0 + step * 0.72) * rInner;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(p1x, p1y);
    shape.lineTo(p2x, p2y);
    shape.lineTo(p3x, p3y);
  }
  shape.closePath();

  // Central shaft bore
  const bore = new THREE.Path();
  bore.absarc(0, 0, 0.085, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // 5 circular weight-reduction cutouts
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(a) * 0.175, Math.sin(a) * 0.175, 0.042, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: LAYER_H * 0.9,
    bevelEnabled: false,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** Architectural hollow lattice cube slice with corner structural pillars. */
function createLatticeLayerGeometry(): THREE.ExtrudeGeometry {
  const s = 0.285;
  const inner = 0.195;
  const shape = new THREE.Shape();
  shape.moveTo(-s, -s);
  shape.lineTo(s, -s);
  shape.lineTo(s, s);
  shape.lineTo(-s, s);
  shape.closePath();

  const hole = new THREE.Path();
  hole.moveTo(-inner, -inner);
  hole.lineTo(inner, -inner);
  hole.lineTo(inner, inner);
  hole.lineTo(-inner, inner);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: LAYER_H * 0.92,
    bevelEnabled: false,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** Sculpted 10-flute spiral architectural vase ring slice. */
function createVaseLayerGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const flutes = 10;
  const segs = 40;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const r = 0.28 + Math.sin(a * flutes) * 0.032;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.215, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: LAYER_H * 0.92,
    bevelEnabled: false,
  });
  geo.rotateX(-Math.PI / 2);
  return geo;
}

/** 3 sweeping PTFE Bowden tubes arcing cleanly from rear multi-color spool hub into the toolhead bay. */
function createBowdenTubes(): THREE.TubeGeometry[] {
  const spoolXs = [-0.34, 0, 0.34];
  return spoolXs.map((sx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx, 1.36, -FRAME_D / 2 - 0.16),
      new THREE.Vector3(sx * 0.72, 1.9, -FRAME_D / 2 + 0.16),
      new THREE.Vector3(sx * 0.24, 1.78, -0.06),
      new THREE.Vector3(sx * 0.06, 1.48, 0.0),
    ]);
    return new THREE.TubeGeometry(curve, 22, 0.0105, 8, false);
  });
}

const PRINT_LAYER_SPECS = Array.from({ length: LAYER_COUNT }, (_, idx) => {
  const u = idx / (LAYER_COUNT - 1);
  const vaseScale = 0.7 + Math.sin(u * Math.PI * 0.96) * 0.45 + (1 - u) * 0.07;
  return {
    idx,
    u,
    y: BED_Y + 0.025 + idx * LAYER_H,
    vaseScale,
    vaseRot: idx * 0.115,
    gearRot: idx * 0.032,
    cubeRot: idx % 4 === 0 ? Math.PI / 4 : 0,
  };
});

export function Printing3DExhibit({
  isFocused,
  cutaway,
  selectedComponentId,
  reducedMotion,
  onSelectComponent,
}: ExhibitRenderProps) {
  const [hoveredPart, setHoveredPart] = useState<PrintPartId | null>(null);
  const printModel = useMuseumStore((s) => s.printModel);
  const printProgress = useMuseumStore((s) => s.printProgress);
  const printPlaying = useMuseumStore((s) => s.printPlaying);

  useEffect(() => {
    if (!isFocused) setHoveredPart(null);
  }, [isFocused]);

  const openRef = useRef(cutaway ? 1 : 0);
  const progressRef = useRef(printProgress);
  const storeSyncAccumRef = useRef(0);
  const pathAngleRef = useRef(0);
  const highlightRef = useRef<Record<PrintPartId, number>>({
    'hotend-nozzle': 0,
    'corexy-gantry': 0,
    'filament-system': 0,
  });

  useEffect(() => {
    progressRef.current = printProgress;
  }, [printProgress]);

  const frontDoorRef = useRef<THREE.Mesh | null>(null);
  const leftWallRef = useRef<THREE.Mesh | null>(null);
  const rightWallRef = useRef<THREE.Mesh | null>(null);
  const gantryBridgeRef = useRef<THREE.Group | null>(null);
  const toolheadRef = useRef<THREE.Group | null>(null);
  const hotBeadRef = useRef<THREE.Mesh | null>(null);
  const layerMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const spoolRefs = useRef<Array<THREE.Group | null>>([]);

  /* ---------------- Geometries, Textures & Materials ---------------- */
  const peiTex = useMemo(() => createPeiBedTexture(), []);
  const oledTex = useMemo(() => createPrinterOledTexture(), []);
  const vaseGeo = useMemo(() => createVaseLayerGeometry(), []);
  const gearGeo = useMemo(() => createGearLayerGeometry(), []);
  const latticeGeo = useMemo(() => createLatticeLayerGeometry(), []);
  const bowdenGeos = useMemo(() => createBowdenTubes(), []);

  const activeLayerGeo: Record<PrintModel, THREE.ExtrudeGeometry> = useMemo(
    () => ({
      vase: vaseGeo,
      gear: gearGeo,
      cube: latticeGeo,
    }),
    [vaseGeo, gearGeo, latticeGeo],
  );

  const mats = useMemo(() => {
    const aluFrame = new THREE.MeshStandardMaterial({
      color: '#aeb8c4',
      metalness: 0.86,
      roughness: 0.25,
    });
    const darkChassis = new THREE.MeshStandardMaterial({
      color: '#191e27',
      metalness: 0.68,
      roughness: 0.38,
    });
    const spoolFlange = new THREE.MeshStandardMaterial({
      color: '#252c38',
      metalness: 0.45,
      roughness: 0.48,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const glassPanel = new THREE.MeshStandardMaterial({
      color: '#c4d4e4',
      metalness: 0.12,
      roughness: 0.08,
      transparent: true,
      opacity: 0.15,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const peiBed = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: peiTex ?? undefined,
      metalness: 0.34,
      roughness: 0.54,
    });
    const gantryRail = new THREE.MeshStandardMaterial({
      color: '#e0e7f0',
      metalness: 0.94,
      roughness: 0.14,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const toolheadBody = new THREE.MeshStandardMaterial({
      color: '#28303e',
      metalness: 0.72,
      roughness: 0.32,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const nozzle = new THREE.MeshStandardMaterial({
      color: '#d89d45',
      metalness: 0.9,
      roughness: 0.2,
      emissive: NOZZLE_GLOW,
      emissiveIntensity: 0.85,
      toneMapped: false,
    });
    const filamentAmber = new THREE.MeshStandardMaterial({
      color: '#e5a03c',
      metalness: 0.18,
      roughness: 0.3,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const filamentIvory = new THREE.MeshStandardMaterial({
      color: '#eae4d7',
      metalness: 0.14,
      roughness: 0.34,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const filamentTeal = new THREE.MeshStandardMaterial({
      color: '#2fb0a7',
      metalness: 0.18,
      roughness: 0.32,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const bowdenTube = new THREE.MeshStandardMaterial({
      color: '#dce4ee',
      metalness: 0.1,
      roughness: 0.3,
      transparent: true,
      opacity: 0.68,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const hotBead = new THREE.MeshBasicMaterial({
      color: '#ff9c48',
      toneMapped: false,
    });
    return {
      aluFrame,
      darkChassis,
      spoolFlange,
      glassPanel,
      peiBed,
      gantryRail,
      toolheadBody,
      nozzle,
      filamentAmber,
      filamentIvory,
      filamentTeal,
      bowdenTube,
      hotBead,
    };
  }, [peiTex]);

  useEffect(() => {
    return () => {
      peiTex?.dispose();
      oledTex?.dispose();
      vaseGeo.dispose();
      gearGeo.dispose();
      latticeGeo.dispose();
      bowdenGeos.forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [peiTex, oledTex, vaseGeo, gearGeo, latticeGeo, bowdenGeos, mats]);

  const activePrintMat =
    printModel === 'vase'
      ? mats.filamentAmber
      : printModel === 'gear'
        ? mats.filamentIvory
        : mats.filamentTeal;

  /* ---------------- Per-Frame Live Layer Extrusion ---------------- */
  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;

    const targetOpen = cutaway ? 1 : 0;
    openRef.current = reducedMotion
      ? targetOpen
      : damp(openRef.current, targetOpen, 4.8, delta);
    const open = openRef.current;

    if (frontDoorRef.current) {
      frontDoorRef.current.position.y = 0.98 + open * 0.65;
      frontDoorRef.current.visible = open < 0.92;
    }
    if (leftWallRef.current) leftWallRef.current.visible = open < 0.85;
    if (rightWallRef.current) rightWallRef.current.visible = open < 0.85;
    mats.glassPanel.opacity = 0.15 * (1 - open);

    const hl = highlightRef.current;
    for (const id of PART_IDS) {
      const target =
        selectedComponentId === id ? 0.65 : hoveredPart === id ? 0.25 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);
    }
    mats.gantryRail.emissiveIntensity = hl['corexy-gantry'];
    mats.toolheadBody.emissiveIntensity = Math.max(
      hl['hotend-nozzle'],
      hl['corexy-gantry'] * 0.5,
    );
    mats.nozzle.emissiveIntensity =
      (printPlaying ? 1.5 : 0.7) + hl['hotend-nozzle'];
    mats.bowdenTube.emissiveIntensity = hl['filament-system'];
    mats.spoolFlange.emissiveIntensity = hl['filament-system'] * 0.6;

    if (printPlaying && !reducedMotion) {
      progressRef.current = Math.min(1, progressRef.current + delta * 0.11);
      pathAngleRef.current += delta * 9.5;

      storeSyncAccumRef.current += delta;
      if (storeSyncAccumRef.current >= 0.085 || progressRef.current >= 1) {
        storeSyncAccumRef.current = 0;
        useMuseumStore.getState().setPrintProgress(progressRef.current);
      }
    }

    const p = progressRef.current;
    const visibleLayers = Math.round(p * LAYER_COUNT);
    const topIdx = Math.max(0, Math.min(LAYER_COUNT - 1, visibleLayers - 1));

    for (let i = 0; i < LAYER_COUNT; i++) {
      const mesh = layerMeshRefs.current[i];
      if (!mesh) continue;
      mesh.visible = i < visibleLayers;
    }

    const topSpec = PRINT_LAYER_SPECS[topIdx];
    const nozzleY =
      visibleLayers > 0 ? topSpec.y + LAYER_H + 0.145 : BED_Y + 0.2;

    let nx = 0;
    let nz = 0;
    if (
      printPlaying &&
      visibleLayers > 0 &&
      visibleLayers <= LAYER_COUNT &&
      !reducedMotion
    ) {
      const a = pathAngleRef.current;
      const traceR =
        printModel === 'vase'
          ? 0.27 * topSpec.vaseScale
          : printModel === 'gear'
            ? 0.29
            : 0.26;
      if (printModel === 'cube') {
        const sideT = ((a / (Math.PI * 2)) % 1) * 4;
        const side = Math.floor(sideT);
        const f = sideT - side;
        if (side === 0) {
          nx = -traceR + f * traceR * 2;
          nz = -traceR;
        } else if (side === 1) {
          nx = traceR;
          nz = -traceR + f * traceR * 2;
        } else if (side === 2) {
          nx = traceR - f * traceR * 2;
          nz = traceR;
        } else {
          nx = -traceR;
          nz = traceR - f * traceR * 2;
        }
      } else {
        nx = Math.cos(a) * traceR;
        nz = Math.sin(a) * traceR;
      }
    } else {
      nx = p >= 0.99 ? -0.38 : 0.24;
      nz = p >= 0.99 ? -0.34 : -0.18;
    }

    if (gantryBridgeRef.current) {
      gantryBridgeRef.current.position.y = damp(
        gantryBridgeRef.current.position.y,
        nozzleY,
        12,
        delta,
      );
      gantryBridgeRef.current.position.z = damp(
        gantryBridgeRef.current.position.z,
        nz,
        14,
        delta,
      );
    }
    if (toolheadRef.current) {
      toolheadRef.current.position.x = damp(
        toolheadRef.current.position.x,
        nx,
        14,
        delta,
      );
    }
    if (hotBeadRef.current) {
      hotBeadRef.current.visible = printPlaying && p > 0.01 && p < 0.99;
    }

    if (printPlaying && !reducedMotion) {
      const activeSpoolIdx =
        printModel === 'vase' ? 0 : printModel === 'gear' ? 1 : 2;
      const spool = spoolRefs.current[activeSpoolIdx];
      if (spool) spool.rotation.x += delta * 1.4;
    }
  });

  const partHandlers = (id: PrintPartId) => ({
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
    <group name="printing-3d-exhibit">
      {/* ============ Flagship Enclosed CoreXY Printer Chassis ============ */}
      <mesh
        position={[0, 0.11, 0]}
        material={mats.darkChassis}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[FRAME_W, 0.22, FRAME_D]} />
      </mesh>
      {/* Front Angled OLED Touchscreen Console */}
      <group position={[0, 0.12, FRAME_D / 2 + 0.025]} rotation={[-0.28, 0, 0]}>
        <mesh material={mats.aluFrame}>
          <boxGeometry args={[0.56, 0.2, 0.032]} />
        </mesh>
        {oledTex && (
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.51, 0.165]} />
            <meshBasicMaterial map={oledTex} toneMapped={false} />
          </mesh>
        )}
      </group>

      {/* Top Anodized Extrusion Collar */}
      {[
        [0, FRAME_H, FRAME_D / 2 - 0.03, FRAME_W, 0.06, 0.06],
        [0, FRAME_H, -FRAME_D / 2 + 0.03, FRAME_W, 0.06, 0.06],
        [-FRAME_W / 2 + 0.03, FRAME_H, 0, 0.06, 0.06, FRAME_D],
        [FRAME_W / 2 - 0.03, FRAME_H, 0, 0.06, 0.06, FRAME_D],
      ].map(([x, y, z, w, h, d], i) => (
        <mesh
          key={`top-rail-${i}`}
          position={[x, y, z]}
          material={mats.aluFrame}
          castShadow
        >
          <boxGeometry args={[w, h, d]} />
        </mesh>
      ))}
      {/* 4 Brushed Aluminum Corner Columns */}
      {[
        [-FRAME_W / 2 + 0.03, -FRAME_D / 2 + 0.03],
        [FRAME_W / 2 - 0.03, -FRAME_D / 2 + 0.03],
        [-FRAME_W / 2 + 0.03, FRAME_D / 2 - 0.03],
        [FRAME_W / 2 - 0.03, FRAME_D / 2 - 0.03],
      ].map(([cx, cz], i) => (
        <mesh
          key={`col-${i}`}
          position={[cx, FRAME_H / 2 + 0.08, cz]}
          material={mats.aluFrame}
          castShadow
        >
          <boxGeometry args={[0.055, FRAME_H - 0.12, 0.055]} />
        </mesh>
      ))}

      {/* Twin Rear Vertical Z-Axis Leadscrews */}
      {[-0.36, 0.36].map((zx) => (
        <mesh
          key={`zscrew-${zx}`}
          position={[zx, 0.96, -FRAME_D / 2 + 0.1]}
          material={mats.gantryRail}
          {...partHandlers('corexy-gantry')}
        >
          <cylinderGeometry args={[0.015, 0.015, FRAME_H - 0.3, 12]} />
        </mesh>
      ))}

      {/* Translucent Acrylic Enclosure Doors */}
      <mesh
        ref={frontDoorRef}
        position={[0, 0.98, FRAME_D / 2 - 0.02]}
        material={mats.glassPanel}
        raycast={noRaycast}
      >
        <planeGeometry args={[FRAME_W - 0.12, FRAME_H - 0.28]} />
      </mesh>
      <mesh
        ref={leftWallRef}
        position={[-FRAME_W / 2 + 0.02, 0.98, 0]}
        rotation={[0, Math.PI / 2, 0]}
        material={mats.glassPanel}
        raycast={noRaycast}
      >
        <planeGeometry args={[FRAME_D - 0.12, FRAME_H - 0.28]} />
      </mesh>
      <mesh
        ref={rightWallRef}
        position={[FRAME_W / 2 - 0.02, 0.98, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        material={mats.glassPanel}
        raycast={noRaycast}
      >
        <planeGeometry args={[FRAME_D - 0.12, FRAME_H - 0.28]} />
      </mesh>

      {/* Calibrated Textured PEI Magnetic Heated Build Plate */}
      <mesh position={[0, BED_Y, 0]} material={mats.peiBed} receiveShadow>
        <boxGeometry args={[0.98, 0.04, 0.98]} />
      </mesh>
      <mesh position={[0, BED_Y - 0.022, 0]}>
        <boxGeometry args={[1.01, 0.01, 1.01]} />
        <meshStandardMaterial
          color="#d49635"
          emissive="#e08e36"
          emissiveIntensity={printPlaying ? 0.65 : 0.22}
          roughness={0.35}
        />
      </mesh>

      {/* ============ 28 Live Stacked Horizontal Extruded Layers ============ */}
      <group name="printed-layers">
        {PRINT_LAYER_SPECS.map((spec) => (
          <mesh
            key={`layer-${spec.idx}`}
            ref={(el) => {
              layerMeshRefs.current[spec.idx] = el;
            }}
            position={[0, spec.y, 0]}
            rotation={[
              0,
              printModel === 'vase'
                ? spec.vaseRot
                : printModel === 'gear'
                  ? spec.gearRot
                  : spec.cubeRot,
              0,
            ]}
            scale={
              printModel === 'vase'
                ? [spec.vaseScale, 1, spec.vaseScale]
                : [1, 1, 1]
            }
            geometry={activeLayerGeo[printModel]}
            material={activePrintMat}
            castShadow
            receiveShadow
          />
        ))}
      </group>

      {/* ============ CoreXY Motion Gantry & Sculpted Toolhead ============ */}
      {[-FRAME_W / 2 + 0.1, FRAME_W / 2 - 0.1].map((rx) => (
        <mesh
          key={`side-guide-${rx}`}
          position={[rx, 0.98, 0]}
          material={mats.gantryRail}
          {...partHandlers('corexy-gantry')}
        >
          <cylinderGeometry args={[0.014, 0.014, FRAME_H - 0.34, 10]} />
        </mesh>
      ))}

      <group ref={gantryBridgeRef} position={[0, BED_Y + 0.52, 0]}>
        {/* Twin Horizontal Linear Chrome Rails + End-Carriage Blocks */}
        {[-0.032, 0.032].map((rz) => (
          <mesh
            key={`xrail-${rz}`}
            position={[0, 0.06, rz]}
            rotation={[0, 0, Math.PI / 2]}
            material={mats.gantryRail}
            {...partHandlers('corexy-gantry')}
          >
            <cylinderGeometry args={[0.013, 0.013, FRAME_W - 0.14, 10]} />
          </mesh>
        ))}
        {[-FRAME_W / 2 + 0.1, FRAME_W / 2 - 0.1].map((bx) => (
          <mesh
            key={`endblock-${bx}`}
            position={[bx, 0.06, 0]}
            material={mats.darkChassis}
            {...partHandlers('corexy-gantry')}
          >
            <boxGeometry args={[0.06, 0.07, 0.12]} />
          </mesh>
        ))}

        {/* Articulated Printhead with Heatsink Fins, Cooling Ducts & Glowing Hotend */}
        <group ref={toolheadRef} position={[0, 0, 0]}>
          <mesh
            position={[0, 0.055, 0]}
            material={mats.toolheadBody}
            castShadow
            {...partHandlers('hotend-nozzle')}
          >
            <boxGeometry args={[0.17, 0.18, 0.16]} />
          </mesh>
          {/* Twin Angled Part-Cooling Shroud Ducts */}
          {[-0.072, 0.072].map((dx) => (
            <mesh
              key={`duct-${dx}`}
              position={[dx, -0.05, 0.02]}
              rotation={[0, 0, dx > 0 ? 0.35 : -0.35]}
              material={mats.darkChassis}
              {...partHandlers('hotend-nozzle')}
            >
              <boxGeometry args={[0.034, 0.085, 0.075]} />
            </mesh>
          ))}
          {/* Stacked Aluminum Heatsink Cooling Fins */}
          {[-0.045, -0.062, -0.079].map((fy) => (
            <mesh
              key={`fin-${fy}`}
              position={[0, fy, 0]}
              material={mats.aluFrame}
              {...partHandlers('hotend-nozzle')}
            >
              <cylinderGeometry args={[0.042, 0.042, 0.008, 16]} />
            </mesh>
          ))}
          {/* Glowing High-Flow Extrusion Nozzle Cone */}
          <mesh
            position={[0, -0.118, 0]}
            rotation={[Math.PI, 0, 0]}
            material={mats.nozzle}
            {...partHandlers('hotend-nozzle')}
          >
            <coneGeometry args={[0.026, 0.062, 16]} />
          </mesh>
          {/* Freshly Extruded Molten Polymer Bead */}
          <mesh
            ref={hotBeadRef}
            position={[0, -0.152, 0]}
            material={mats.hotBead}
            visible={false}
            raycast={noRaycast}
          >
            <sphereGeometry args={[0.017, 8, 8]} />
          </mesh>
        </group>
      </group>

      {/* ============ Multi-Color Filament Spools (Flanged) & PTFE Feed Tubes ============ */}
      <group {...partHandlers('filament-system')}>
        <mesh
          position={[0, 1.32, -FRAME_D / 2 - 0.17]}
          rotation={[0, 0, Math.PI / 2]}
          material={mats.aluFrame}
        >
          <cylinderGeometry args={[0.022, 0.022, 0.98, 12]} />
        </mesh>

        {[
          { x: -0.34, mat: mats.filamentAmber },
          { x: 0, mat: mats.filamentIvory },
          { x: 0.34, mat: mats.filamentTeal },
        ].map((sp, idx) => (
          <group
            key={`spool-${idx}`}
            ref={(el) => {
              spoolRefs.current[idx] = el;
            }}
            position={[sp.x, 1.32, -FRAME_D / 2 - 0.17]}
          >
            {/* Wound colored filament roll */}
            <mesh rotation={[0, 0, Math.PI / 2]} material={sp.mat} castShadow>
              <cylinderGeometry args={[0.195, 0.195, 0.095, 24]} />
            </mesh>
            {/* Left & Right Spool Side Flanges */}
            {[-0.056, 0.056].map((fx) => (
              <mesh
                key={fx}
                position={[fx, 0, 0]}
                rotation={[0, 0, Math.PI / 2]}
                material={mats.spoolFlange}
              >
                <cylinderGeometry args={[0.23, 0.23, 0.016, 24]} />
              </mesh>
            ))}
          </group>
        ))}

        {bowdenGeos.map((geo, idx) => (
          <mesh
            key={`bowden-${idx}`}
            geometry={geo}
            material={mats.bowdenTube}
          />
        ))}
      </group>
    </group>
  );
}
