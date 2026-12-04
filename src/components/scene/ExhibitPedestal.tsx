import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import type { ExhibitConfig } from '../../types/museum';
import { getExhibitYearLabel } from '../../data/exhibits';
import { useMuseumStore } from '../../store/useMuseumStore';

interface ExhibitPedestalProps {
  config: ExhibitConfig;
  children?: ReactNode;
}

const STATUS_DOT_COLOR: Record<ExhibitConfig['status'], string> = {
  'established-science': '#34d399',
  'plausible-extrapolation': '#fbbf24',
  'imaginative-speculation': '#38bdf8',
};

const STATUS_SHORT_LABEL: Record<ExhibitConfig['status'], string> = {
  'established-science': 'ESTABLISHED SCIENCE',
  'plausible-extrapolation': 'PLAUSIBLE EXTRAPOLATION',
  'imaginative-speculation': 'IMAGINATIVE SPECULATION',
};

function createPlaqueTexture(config: ExhibitConfig): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isPast = config.wing === 'past';
  const trimHex = isPast ? '#e5a93c' : '#67d5f7';
  const borderRgba = isPast
    ? 'rgba(229, 169, 60, 0.58)'
    : 'rgba(103, 213, 247, 0.55)';

  // Smoked obsidian museum glass plate
  ctx.fillStyle = isPast ? '#121114' : '#0e141f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top curated wing accent bar
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 0, canvas.width, 10);

  // Inner metallic hairline border
  ctx.strokeStyle = borderRgba;
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

  // Status dot
  ctx.beginPath();
  ctx.arc(58, 88, 12, 0, Math.PI * 2);
  ctx.fillStyle = STATUS_DOT_COLOR[config.status];
  ctx.fill();

  // Bay & Year & Honesty Status header (clamped so it never clips frame border)
  ctx.fillStyle = isPast ? '#eab863' : '#96d9f2';
  ctx.font = '600 30px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText(
    `BAY ${config.bayCode} · ${getExhibitYearLabel(config)} · ${STATUS_SHORT_LABEL[config.status]}`,
    88,
    99,
    892,
  );

  // Exhibit Title
  ctx.fillStyle = '#f3f6fb';
  ctx.font = '600 52px "Segoe UI", system-ui, -apple-system, sans-serif';
  ctx.fillText(config.title, 48, 188, 928);

  // Subtitle
  ctx.fillStyle = '#a3b0c4';
  ctx.font = '400 28px "Segoe UI", system-ui, -apple-system, sans-serif';
  ctx.fillText(config.subtitle, 48, 250, 928);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function ExhibitPedestal({ config, children }: ExhibitPedestalProps) {
  const [hovered, setHovered] = useState(false);
  const spotLightRef = useRef<THREE.SpotLight | null>(null);
  const spotTargetRef = useRef<THREE.Object3D | null>(null);

  const activeExhibitId = useMuseumStore((s) => s.activeExhibitId);
  const focusExhibit = useMuseumStore((s) => s.focusExhibit);
  const exitGuidedTour = useMuseumStore((s) => s.exitGuidedTour);
  const announce = useMuseumStore((s) => s.announce);

  const isFocused = activeExhibitId === config.id;
  const isPast = config.wing === 'past';

  // Wing architectural trim palettes: warm brass/amber (Past) vs. cool silver/ice-cyan (Future)
  const collarColor = isPast ? '#cfa968' : '#bdd0e0';
  const lowerTrimColor = isPast ? '#b89454' : '#7ba0bc';
  const underglowColor = isPast ? '#e5a93c' : '#67d5f7';
  const frameIdleColor = isPast ? '#8f7852' : '#6e8396';
  const frameActiveColor = isPast ? '#e4c486' : '#a9d7f0';

  const plaqueTexture = useMemo(() => createPlaqueTexture(config), [config]);

  useEffect(() => {
    if (spotLightRef.current && spotTargetRef.current) {
      spotLightRef.current.target = spotTargetRef.current;
    }
  }, []);

  useEffect(() => {
    return () => {
      plaqueTexture?.dispose();
    };
  }, [plaqueTexture]);

  const handleFocus = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    exitGuidedTour(true);
    focusExhibit(config.id);
    announce(`Focused on ${config.title}, ${getExhibitYearLabel(config)}.`);
  };

  return (
    <group
      position={config.pedestalPosition}
      rotation={[0, config.pedestalRotationY ?? 0, 0]}
      name={`pedestal-${config.id}`}
    >
      {/* Dedicated aimed museum gallery spotlight (zero shadow overhead, high contrast) */}
      <object3D ref={spotTargetRef} position={[0, 2.1, 0]} />
      <spotLight
        ref={spotLightRef}
        position={[0, 7.1, 2.0]}
        angle={0.44}
        penumbra={0.68}
        intensity={isFocused ? 22 : 12}
        distance={13}
        decay={1.65}
        color={
          isFocused
            ? isPast
              ? '#fff4df'
              : '#eef7ff'
            : isPast
              ? '#f2e6d4'
              : '#dcebf8'
        }
      />

      {/* Focused-only subtle rim back-accent (keeps total active WebGL lights lean for 60 FPS) */}
      {(isFocused || hovered) && (
        <pointLight
          position={[0, 3.3, -1.65]}
          intensity={isFocused ? 2.4 : 1.1}
          distance={5.5}
          decay={2}
          color={isPast ? '#f0c684' : '#85cef2'}
        />
      )}

      {/* Floor perimeter halo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <ringGeometry args={[1.68, 1.88, 52]} />
        <meshBasicMaterial
          color={underglowColor}
          transparent
          opacity={isFocused ? 0.52 : hovered ? 0.34 : 0.16}
        />
      </mesh>

      {/* Stepped lower honed basalt plinth base */}
      <mesh position={[0, 0.11, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.64, 1.76, 0.22, 40]} />
        <meshStandardMaterial
          color="#181e28"
          roughness={0.62}
          metalness={0.28}
        />
      </mesh>

      {/* Recessed luminous under-glow shadow-gap ring (wing-colored bloom accent) */}
      <mesh position={[0, 0.23, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.56, 0.018, 10, 52]} />
        <meshStandardMaterial
          color={underglowColor}
          emissive={underglowColor}
          emissiveIntensity={isFocused ? 1.5 : hovered ? 1.1 : 0.72}
          toneMapped={false}
          roughness={0.2}
        />
      </mesh>

      {/* Main honed architectural stone plinth column (reaches y = 1.1) */}
      <mesh
        position={[0, 0.67, 0]}
        receiveShadow
        castShadow
        onClick={handleFocus}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <cylinderGeometry args={[1.38, 1.5, 0.86, 40]} />
        <meshStandardMaterial
          color={isFocused ? '#283140' : hovered ? '#242d3b' : '#202734'}
          roughness={0.48}
          metalness={0.28}
        />
      </mesh>

      {/* Lower wing inlay reveal ring */}
      <mesh position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.48, 0.014, 10, 52]} />
        <meshStandardMaterial
          color={lowerTrimColor}
          roughness={0.32}
          metalness={0.84}
        />
      </mesh>

      {/* Upper brushed architectural collar ring */}
      <mesh position={[0, 1.09, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.39, 0.03, 14, 52]} />
        <meshStandardMaterial
          color={collarColor}
          roughness={0.24}
          metalness={0.88}
          emissive={isFocused ? underglowColor : collarColor}
          emissiveIntensity={isFocused ? 0.5 : 0.12}
        />
      </mesh>

      {/* Low museum protective glass balustrade ring (non-blocking raycast) */}
      <mesh position={[0, 1.21, 0]} raycast={() => null}>
        <cylinderGeometry args={[1.39, 1.39, 0.22, 44, 1, true]} />
        <meshStandardMaterial
          color={isPast ? '#dfcfb4' : '#b8d0e8'}
          roughness={0.08}
          metalness={0.15}
          transparent
          opacity={0.13}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh
        position={[0, 1.32, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <torusGeometry args={[1.39, 0.008, 8, 52]} />
        <meshStandardMaterial
          color={collarColor}
          roughness={0.18}
          metalness={0.75}
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Top recessed platform deck */}
      <mesh position={[0, 1.105, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.33, 40]} />
        <meshStandardMaterial
          color="#141a24"
          roughness={0.36}
          metalness={0.42}
        />
      </mesh>

      {/* Angled 3D architectural lectern plaque mounted on plinth front (+Z faces the 2026 Meridian) */}
      <group
        position={[0, 0.52, 1.66]}
        rotation={[-0.42, 0, 0]}
        onClick={handleFocus}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[1.76, 0.58, 0.045]} />
          <meshStandardMaterial
            color={hovered || isFocused ? frameActiveColor : frameIdleColor}
            roughness={0.32}
            metalness={0.82}
          />
        </mesh>

        {plaqueTexture && (
          <mesh position={[0, 0, 0.025]}>
            <planeGeometry args={[1.68, 0.52]} />
            <meshBasicMaterial map={plaqueTexture} toneMapped={false} />
          </mesh>
        )}
      </group>

      {/* Exhibit content mount point starts cleanly at y = 1.1 */}
      <group position={[0, 1.1, 0]}>{children}</group>
    </group>
  );
}
