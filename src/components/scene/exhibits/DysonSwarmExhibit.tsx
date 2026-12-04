import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Billboard } from '@react-three/drei';
import * as THREE from 'three';
import type { ExhibitRenderProps } from '../../../types/museum';
import {
  DYSON_SATELLITE_COUNT,
  DYSON_SATELLITES,
  DYSON_SHELLS,
  keplerAngularSpeed,
} from '../../../data/dysonSwarm';
import {
  createCoronaMaterial,
  createPhotosphereMaterial,
} from '../shaders/solarCoronaShader';
import { createCanvasLabelTexture } from '../canvasLabel';

type DysonPartId =
  | 'solar-core'
  | 'collector-array'
  | 'orbital-relay'
  | 'thermal-radiators';

const PART_IDS: DysonPartId[] = [
  'solar-core',
  'collector-array',
  'orbital-relay',
  'thermal-radiators',
];

const CENTER_Y = 1.88;
const SWARM_SCALE = 1.38;
const STAR_RADIUS = 0.34;
const CORONA_RADIUS = 0.56;
const RELAY_BASE_RADIUS = 1.32;
const RELAY_EXPLODE_OFFSET = 0.24;
const RELAY_SPEED = 0.16;

const HIGHLIGHT_COLOR = new THREE.Color('#e9c987');
const BEAM_COLOR = new THREE.Color('#5eead4');
const LOCKED_BEAM_COLOR = new THREE.Color('#38bdf8');
const RADIATOR_GLOW = new THREE.Color('#fb923c');

/* Module-level scratch objects — zero allocations in useFrame */
const scratchPos = new THREE.Vector3();
const scratchRelayPos = new THREE.Vector3();
const scratchMid = new THREE.Vector3();
const scratchDir = new THREE.Vector3();
const scratchQuat = new THREE.Quaternion();
const scratchStarWorld = new THREE.Vector3();
const UP_AXIS = new THREE.Vector3(0, 1, 0);

/** Compute a point on an inclined Keplerian orbital ring in exhibit-local space (around CENTER_Y). */
function computeOrbitalPoint(
  radius: number,
  angle: number,
  inclination: number,
  node: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const x0 = Math.cos(angle) * radius;
  const z0 = Math.sin(angle) * radius;
  // Tilt by inclination around X
  const y1 = -z0 * Math.sin(inclination);
  const z1 = z0 * Math.cos(inclination);
  // Rotate by ascending node around Y
  const cosN = Math.cos(node);
  const sinN = Math.sin(node);
  out.set(x0 * cosN + z1 * sinN, y1, -x0 * sinN + z1 * cosN);
  return out;
}

export function DysonSwarmExhibit({
  isFocused,
  activated,
  cutaway,
  selectedComponentId,
  selectedSatelliteIndex,
  reducedMotion,
  onSelectComponent,
  onSelectSatellite,
}: ExhibitRenderProps) {
  const [hoveredPart, setHoveredPart] = useState<DysonPartId | null>(null);
  const [hoveredSat, setHoveredSat] = useState<number | null>(null);

  useEffect(() => {
    if (!isFocused) {
      setHoveredPart(null);
      setHoveredSat(null);
    }
  }, [isFocused]);

  const openRef = useRef(cutaway ? 1 : 0);
  const actRef = useRef(activated ? 1 : 0);
  const timeRef = useRef(0);
  const initializedRef = useRef(false);
  const idleTickRef = useRef(0);
  const highlightRef = useRef<Record<DysonPartId, number>>({
    'solar-core': 0,
    'collector-array': 0,
    'orbital-relay': 0,
    'thermal-radiators': 0,
  });

  const centerGroupRef = useRef<THREE.Group | null>(null);
  const starLightRef = useRef<THREE.PointLight | null>(null);
  const relayGroupRef = useRef<THREE.Group | null>(null);
  const satRefs = useRef<Array<THREE.Group | null>>([]);
  const beamRefs = useRef<Array<THREE.Mesh | null>>([]);
  const shellRingRefs = useRef<Array<THREE.Mesh | null>>([]);
  const shellPlaneRefs = useRef<Array<THREE.Mesh | null>>([]);
  const labelsGroupRef = useRef<THREE.Group | null>(null);

  /* ---------------- Materials ---------------- */
  const mats = useMemo(() => {
    const photosphere = createPhotosphereMaterial();
    const corona = createCoronaMaterial(STAR_RADIUS / CORONA_RADIUS);
    const base = new THREE.MeshStandardMaterial({
      color: '#232935',
      metalness: 0.72,
      roughness: 0.42,
    });
    const collectorBody = new THREE.MeshStandardMaterial({
      color: '#273449',
      metalness: 0.78,
      roughness: 0.24,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const collectorSelected = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      metalness: 0.55,
      roughness: 0.2,
      emissive: '#38bdf8',
      emissiveIntensity: 0.9,
    });
    const collectorGoldRim = new THREE.MeshStandardMaterial({
      color: '#d4a84b',
      metalness: 0.85,
      roughness: 0.28,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const relayHub = new THREE.MeshStandardMaterial({
      color: '#c8d0dc',
      metalness: 0.84,
      roughness: 0.28,
      emissive: HIGHLIGHT_COLOR,
      emissiveIntensity: 0,
    });
    const relayDish = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      metalness: 0.5,
      roughness: 0.25,
      emissive: '#38bdf8',
      emissiveIntensity: 0.25,
    });
    const radiator = new THREE.MeshStandardMaterial({
      color: '#3a3438',
      metalness: 0.65,
      roughness: 0.48,
      emissive: RADIATOR_GLOW,
      emissiveIntensity: 0,
    });
    const orbitTrack = new THREE.MeshBasicMaterial({
      color: '#6fb8df',
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    const orbitPlane = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beamDefault = new THREE.MeshBasicMaterial({
      color: BEAM_COLOR,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const beamLocked = new THREE.MeshBasicMaterial({
      color: LOCKED_BEAM_COLOR,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    return {
      photosphere,
      corona,
      base,
      collectorBody,
      collectorSelected,
      collectorGoldRim,
      relayHub,
      relayDish,
      radiator,
      orbitTrack,
      orbitPlane,
      beamDefault,
      beamLocked,
    };
  }, []);

  /* ---------------- Geometries ---------------- */
  const hexMirrorGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(0.068, 0.068, 0.012, 6);
    geo.rotateX(Math.PI / 2); // face local +Z so lookAt(star) aims the mirror face
    return geo;
  }, []);

  const hexRimGeo = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.07, 0.007, 6, 6);
    return geo;
  }, []);

  const beamGeo = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 8, 1, true), []);

  /* ---------------- Exploded-Orbit Shell Labels ---------------- */
  const shellLabels = useMemo(() => {
    return DYSON_SHELLS.map((shell) => {
      const texture = createCanvasLabelTexture(
        `SHELL ${shell.id} · ${shell.au.toFixed(1)} AU`,
        { width: 640, height: 128, fontSize: 48, accent: '#38bdf8', color: '#dff4ff' },
      );
      const material = new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: 0,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });
      return { shell, texture, material };
    });
  }, []);

  /* ---------------- Disposal ---------------- */
  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
      hexMirrorGeo.dispose();
      hexRimGeo.dispose();
      beamGeo.dispose();
      shellLabels.forEach((l) => {
        l.texture?.dispose();
        l.material.dispose();
      });
    };
  }, [mats, hexMirrorGeo, hexRimGeo, beamGeo, shellLabels]);

  /* ---------------- Per-frame animation ---------------- */
  useFrame((_state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = THREE.MathUtils.damp;

    const targetOpen = cutaway ? 1 : 0;
    const targetAct = activated ? 1 : 0;
    openRef.current = reducedMotion
      ? targetOpen
      : damp(openRef.current, targetOpen, 4.0, delta);
    actRef.current = reducedMotion
      ? targetAct
      : damp(actRef.current, targetAct, 3.2, delta);

    // 60 FPS rule: throttle unfocused idle orbital updates to gentle low-cost ticks
    const isUnfocusedIdle =
      initializedRef.current &&
      !isFocused &&
      !activated &&
      selectedSatelliteIndex === null &&
      Math.abs(openRef.current - targetOpen) < 0.005 &&
      Math.abs(actRef.current - targetAct) < 0.005;

    if (isUnfocusedIdle) {
      idleTickRef.current = (idleTickRef.current + 1) % 3;
      if (idleTickRef.current !== 0) return;
      if (!reducedMotion) timeRef.current += delta * 1.2;
    } else if (!reducedMotion) {
      timeRef.current += delta;
    }
    initializedRef.current = true;

    const open = openRef.current;
    const act = actRef.current;
    const t = timeRef.current;

    // 1. Highlights
    const hl = highlightRef.current;
    for (const id of PART_IDS) {
      const target =
        selectedComponentId === id ? 0.45 : hoveredPart === id ? 0.2 : 0;
      hl[id] = reducedMotion ? target : damp(hl[id], target, 9, delta);
    }

    // 2. Solar photosphere & corona shader uniforms
    mats.photosphere.uniforms.uTime.value = t;
    mats.photosphere.uniforms.uActivity.value = act;
    mats.photosphere.uniforms.uHighlight.value = hl['solar-core'];
    mats.corona.uniforms.uTime.value = t;
    mats.corona.uniforms.uActivity.value = act;
    mats.corona.uniforms.uHighlight.value = hl['solar-core'];

    if (starLightRef.current) {
      starLightRef.current.intensity = 2.4 + act * 1.4;
    }

    mats.collectorBody.emissiveIntensity = hl['collector-array'];
    mats.collectorGoldRim.emissiveIntensity = hl['collector-array'] + act * 0.2;
    mats.relayHub.emissiveIntensity = hl['orbital-relay'];
    mats.relayDish.emissiveIntensity =
      0.25 + hl['orbital-relay'] * 0.6 + act * 1.1;
    mats.radiator.emissiveIntensity =
      hl['thermal-radiators'] * 0.5 + act * (0.65 + 0.12 * Math.sin(t * 2.5));

    // 3. Orbital shell rings, inclination discs, and exploded labels
    mats.orbitTrack.opacity = 0.24 + open * 0.36;
    mats.orbitPlane.opacity = open * 0.085;
    if (labelsGroupRef.current) labelsGroupRef.current.visible = open > 0.05;
    const labelOpacity = THREE.MathUtils.smoothstep(open, 0.35, 1);

    for (let s = 0; s < DYSON_SHELLS.length; s++) {
      const shell = DYSON_SHELLS[s];
      const scaleFactor = (shell.radius + open * shell.explodeOffset) / shell.radius;
      const ring = shellRingRefs.current[s];
      if (ring) ring.scale.setScalar(scaleFactor);
      const plane = shellPlaneRefs.current[s];
      if (plane) {
        plane.visible = open > 0.02;
        plane.scale.setScalar(scaleFactor);
      }
      shellLabels[s].material.opacity = labelOpacity;
    }

    if (centerGroupRef.current) {
      centerGroupRef.current.getWorldPosition(scratchStarWorld);
    }

    // 4. Orbital relay station position (equatorial outer orbit)
    const relayRadius = RELAY_BASE_RADIUS + open * RELAY_EXPLODE_OFFSET;
    const relayAngle = 0.55 + t * RELAY_SPEED;
    scratchRelayPos.set(
      Math.cos(relayAngle) * relayRadius,
      0.08 * Math.sin(relayAngle * 2),
      Math.sin(relayAngle) * relayRadius,
    );
    if (relayGroupRef.current) {
      relayGroupRef.current.position.copy(scratchRelayPos);
      relayGroupRef.current.lookAt(scratchStarWorld);
    }

    // 5. Update 18 Keplerian collector satellites + coherent power-beaming rays
    const showAnyBeams = act > 0.01 || selectedSatelliteIndex !== null;
    mats.beamDefault.opacity = act * (0.38 + 0.1 * Math.sin(t * 4.5));
    mats.beamLocked.opacity = 0.85 + 0.15 * Math.sin(t * 6.0);

    for (let i = 0; i < DYSON_SATELLITE_COUNT; i++) {
      const sat = DYSON_SATELLITES[i];
      const shell = DYSON_SHELLS[sat.shellIndex];
      const r = shell.radius + open * shell.explodeOffset;
      const omega = keplerAngularSpeed(shell.radius);
      const angle = sat.phase + t * omega;

      computeOrbitalPoint(r, angle, shell.inclination, shell.node, scratchPos);

      const satGroup = satRefs.current[i];
      if (satGroup) {
        satGroup.position.copy(scratchPos);
        satGroup.lookAt(scratchStarWorld);
      }

      const beam = beamRefs.current[i];
      if (beam) {
        const isLocked = selectedSatelliteIndex === i;
        const shouldShow =
          showAnyBeams && (isLocked || (act > 0.01 && (i % 2 === 0 || selectedSatelliteIndex === null)));

        beam.visible = shouldShow;
        if (shouldShow) {
          scratchMid.addVectors(scratchPos, scratchRelayPos).multiplyScalar(0.5);
          scratchDir.subVectors(scratchRelayPos, scratchPos);
          const dist = scratchDir.length();
          scratchDir.normalize();
          scratchQuat.setFromUnitVectors(UP_AXIS, scratchDir);

          beam.position.copy(scratchMid);
          beam.quaternion.copy(scratchQuat);
          const thickness = isLocked ? 0.013 : 0.0045 * act;
          beam.scale.set(thickness, dist, thickness);
        }
      }
    }
  });

  /* ---------------- Interaction handlers ---------------- */
  const partHandlers = (id: DysonPartId) => ({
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
    <group name="dyson-swarm-exhibit">
      {/* Architectural pedestal mounting stem & gravity ring */}
      <mesh position={[0, 0.06, 0]} material={mats.base} castShadow receiveShadow>
        <cylinderGeometry args={[0.82, 0.96, 0.12, 36]} />
      </mesh>
      <mesh position={[0, 0.48, 0]} material={mats.base} castShadow>
        <cylinderGeometry args={[0.075, 0.16, 0.84, 20]} />
      </mesh>
      <mesh position={[0, 0.91, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.collectorGoldRim}>
        <torusGeometry args={[0.28, 0.018, 12, 36]} />
      </mesh>

      {/* Heliocentric orbital assembly centred at CENTER_Y (uniform scale for monumental presence) */}
      <group ref={centerGroupRef} position={[0, CENTER_Y, 0]} scale={SWARM_SCALE}>
        {/* Star light illuminating collector mirrors */}
        <pointLight
          ref={starLightRef}
          position={[0, 0, 0]}
          intensity={2.8}
          distance={7.5}
          decay={2}
          color="#ffcf88"
        />

        {/* ============ Solar Core + Corona Halo ============ */}
        <group {...partHandlers('solar-core')}>
          <mesh material={mats.photosphere}>
            <sphereGeometry args={[STAR_RADIUS, 40, 40]} />
          </mesh>
          <mesh material={mats.corona} raycast={noRaycast} renderOrder={4}>
            <sphereGeometry args={[CORONA_RADIUS, 32, 32]} />
          </mesh>
        </group>

        {/* ============ 3 Inclined Keplerian Orbital Shells ============ */}
        {DYSON_SHELLS.map((shell, idx) => (
          <group
            key={shell.id}
            rotation={[0, -shell.node, 0]}
          >
            <group rotation={[shell.inclination, 0, 0]}>
              <mesh
                ref={(el) => {
                  shellRingRefs.current[idx] = el;
                }}
                rotation={[Math.PI / 2, 0, 0]}
                material={mats.orbitTrack}
                raycast={noRaycast}
              >
                <torusGeometry args={[shell.radius, 0.005, 8, 72]} />
              </mesh>

              {/* Translucent inclination plane shown in Exploded Orbits mode */}
              <mesh
                ref={(el) => {
                  shellPlaneRefs.current[idx] = el;
                }}
                rotation={[-Math.PI / 2, 0, 0]}
                material={mats.orbitPlane}
                visible={false}
                raycast={noRaycast}
              >
                <ringGeometry args={[shell.radius * 0.78, shell.radius, 64]} />
              </mesh>
            </group>
          </group>
        ))}

        {/* Exploded Shell Labels */}
        <group ref={labelsGroupRef} visible={false}>
          {shellLabels.map((item, idx) => {
            const r = item.shell.radius + item.shell.explodeOffset;
            return (
              <Billboard
                key={item.shell.id}
                position={[r * 0.78, 0.42 - idx * 0.34, 0.25]}
              >
                <mesh material={item.material} renderOrder={10} raycast={noRaycast}>
                  <planeGeometry args={[0.62, 0.12]} />
                </mesh>
              </Billboard>
            );
          })}
        </group>

        {/* ============ 18 Interactive Hexagonal Collector Satellites ============ */}
        {DYSON_SATELLITES.map((sat) => {
          const isLocked = selectedSatelliteIndex === sat.index;
          const isHovered = hoveredSat === sat.index;
          return (
            <group
              key={sat.code}
              ref={(el) => {
                satRefs.current[sat.index] = el;
              }}
              scale={isLocked ? 1.4 : isHovered ? 1.22 : 1}
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                onSelectSatellite(sat.index);
                onSelectComponent('collector-array');
              }}
              onPointerOver={(e: ThreeEvent<PointerEvent>) => {
                if (!isFocused) return;
                e.stopPropagation();
                setHoveredSat(sat.index);
                setHoveredPart('collector-array');
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={(e: ThreeEvent<PointerEvent>) => {
                if (!isFocused) return;
                e.stopPropagation();
                setHoveredSat((cur) => (cur === sat.index ? null : cur));
                setHoveredPart((cur) => (cur === 'collector-array' ? null : cur));
                document.body.style.cursor = 'auto';
              }}
            >
              <mesh
                geometry={hexMirrorGeo}
                material={isLocked ? mats.collectorSelected : mats.collectorBody}
              />
              <mesh geometry={hexRimGeo} material={mats.collectorGoldRim} />
            </group>
          );
        })}

        {/* ============ Coherent Power-Beaming Filaments ============ */}
        {DYSON_SATELLITES.map((sat) => {
          const isLocked = selectedSatelliteIndex === sat.index;
          return (
            <mesh
              key={`beam-${sat.code}`}
              ref={(el) => {
                beamRefs.current[sat.index] = el;
              }}
              geometry={beamGeo}
              material={isLocked ? mats.beamLocked : mats.beamDefault}
              visible={false}
              raycast={noRaycast}
              renderOrder={6}
            />
          );
        })}

        {/* ============ Orbital Power Relay Station + Thermal Radiators ============ */}
        <group ref={relayGroupRef}>
          <group {...partHandlers('orbital-relay')}>
            {/* Main octagonal relay bus */}
            <mesh material={mats.relayHub} castShadow>
              <cylinderGeometry args={[0.065, 0.08, 0.18, 8]} />
            </mesh>
            {/* Coherent optical/microwave collector dish */}
            <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]} material={mats.relayDish}>
              <coneGeometry args={[0.11, 0.06, 16, 1, true]} />
            </mesh>
            <mesh position={[0, 0, 0.12]} material={mats.relayDish}>
              <sphereGeometry args={[0.028, 12, 12]} />
            </mesh>
          </group>

          {/* Finned infrared thermal radiator wings */}
          <group {...partHandlers('thermal-radiators')}>
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.19, 0, -0.02]}>
                <mesh material={mats.radiator}>
                  <boxGeometry args={[0.24, 0.012, 0.11]} />
                </mesh>
                <mesh position={[0, 0.032, 0]} material={mats.radiator}>
                  <boxGeometry args={[0.2, 0.008, 0.085]} />
                </mesh>
                <mesh position={[0, -0.032, 0]} material={mats.radiator}>
                  <boxGeometry args={[0.2, 0.008, 0.085]} />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      </group>
    </group>
  );
}
