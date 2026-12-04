import type { ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { CameraRig, OVERVIEW_CAMERA_POS } from './CameraRig';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { MuseumPostProcessing } from './MuseumPostProcessing';
import { useMuseumStore } from '../../store/useMuseumStore';

interface MuseumCanvasProps {
  children?: ReactNode;
  targetPosition?: [number, number, number];
  targetLookAt?: [number, number, number];
}

export function MuseumCanvas({
  children,
  targetPosition,
  targetLookAt,
}: MuseumCanvasProps) {
  const markWebGLUnavailable = useMuseumStore((s) => s.markWebGLUnavailable);
  const markSceneReady = useMuseumStore((s) => s.markSceneReady);
  const lowPowerMode = useMuseumStore((s) => s.lowPowerMode);
  const highContrast = useMuseumStore((s) => s.highContrast);

  return (
    <WebGLErrorBoundary
      onWebGLError={markWebGLUnavailable}
      fallback={
        <div className="flex h-full w-full items-center justify-center bg-[#0b0e14] p-6 text-center">
          <div className="museum-glass max-w-md rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white">
              3D WebGL Context Unavailable
            </h2>
            <p className="mt-2 text-sm text-[#a7b1c2]">
              Switching to the accessible 2D Museum Catalogue view.
            </p>
          </div>
        </div>
      }
    >
      <div className="relative h-full w-full">
        <Canvas
          shadows
          dpr={lowPowerMode ? [1, 1.25] : [1, 1.75]}
          camera={{
            position: OVERVIEW_CAMERA_POS,
            fov: 43,
            near: 0.1,
            far: 120,
          }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            markSceneReady();
            gl.domElement.addEventListener(
              'webglcontextlost',
              (event) => {
                event.preventDefault();
                useMuseumStore.getState().setLowPowerMode(true);
              },
              false,
            );
          }}
        >
          <color attach="background" args={['#0d1119']} />
          <fog attach="fog" args={['#0d1119', 36, 72]} />

          {/* Procedural Lightformer Environment — zero external HDRI network calls */}
          <Environment resolution={256} frames={1}>
            {/* Overhead skylight oculus softbox */}
            <Lightformer
              form="ring"
              intensity={2.0}
              color="#dceafa"
              scale={11}
              position={[0, 10.5, -1]}
              rotation={[Math.PI / 2, 0, 0]}
            />
            {/* Warm architectural gallery wall reflectors */}
            <Lightformer
              form="rect"
              intensity={1.35}
              color="#f6ebdc"
              scale={[10, 4, 1]}
              position={[-10, 5.5, 4]}
              target={[0, 2.2, -2]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#cfe0f5"
              scale={[10, 4, 1]}
              position={[10, 5.5, 4]}
              target={[0, 2.2, -2]}
            />
            <Lightformer
              form="rect"
              intensity={0.9}
              color="#e9d8bc"
              scale={[12, 2.5, 1]}
              position={[0, 4, -12]}
              target={[0, 2, 0]}
            />
          </Environment>

          {/* Balanced Architectural Gallery Lighting */}
          <ambientLight intensity={0.42} color="#b5c6dc" />
          <hemisphereLight args={['#c2d8f2', '#1b202b', 0.58]} />

          {/* Primary Shadow-Casting Zenith Skylight Key */}
          <directionalLight
            position={[5, 13, 7]}
            intensity={1.75}
            color="#f9f2e7"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-near={1}
            shadow-camera-far={54}
            shadow-camera-left={-18}
            shadow-camera-right={18}
            shadow-camera-top={24}
            shadow-camera-bottom={-22}
            shadow-bias={-0.0004}
          />

          {/* Soft architectural wall-wash fills for West Wing (warm) & East Wing (cool) */}
          <pointLight
            position={[0, 10.2, 2]}
            intensity={22}
            distance={42}
            decay={1.35}
            color="#dde8f6"
          />
          <pointLight
            position={[-9.5, 5.4, -1.5]}
            intensity={11}
            distance={28}
            decay={1.55}
            color="#f5dbb4"
          />
          <pointLight
            position={[9.5, 5.4, -1.5]}
            intensity={11}
            distance={28}
            decay={1.55}
            color="#cde8fa"
          />

          {/* Single-bake Contact Shadows planting all 8 pedestals physically onto terrazzo floor */}
          {!highContrast && !lowPowerMode && (
            <ContactShadows
              frames={1}
              resolution={256}
              opacity={0.54}
              scale={34}
              blur={2.1}
              far={3.6}
              position={[0, 0.014, -1.2]}
              color="#05070b"
            />
          )}

          <CameraRig
            targetPosition={targetPosition}
            targetLookAt={targetLookAt}
          />

          {children}

          <MuseumPostProcessing />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
