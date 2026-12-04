import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { useMuseumStore } from '../../store/useMuseumStore';

export const OVERVIEW_CAMERA_POS: [number, number, number] = [0, 6.4, 24.4];
export const OVERVIEW_CAMERA_TARGET: [number, number, number] = [0, 1.9, -2.0];

interface CameraRigProps {
  targetPosition?: [number, number, number];
  targetLookAt?: [number, number, number];
}

const TRANSITION_DURATION = 1.15; // seconds for smooth cubic-eased glide

/* Module-level scratch vectors — zero per-frame allocations */
const startPos = new THREE.Vector3();
const endPos = new THREE.Vector3();
const startTarget = new THREE.Vector3();
const endTarget = new THREE.Vector3();

/** Smooth cubic-quintic blend for cinematic museum camera travel. */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Below this width the inspector docks at the bottom, so no lateral re-centering. */
const INSPECTOR_OFFSET_MIN_WIDTH = 640;

/**
 * Balances the projection centre so a focused exhibit + its bottom lectern plaque
 * sit squarely in the open stage between the left curator widget, right inspector,
 * and bottom navigation dock — without moving the orbit pivot.
 */
function InspectorViewOffset() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const hasFocus = useMuseumStore((s) => s.activeExhibitId !== null);
  const mascotMinimized = useMuseumStore((s) => s.mascotMinimized);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const offsetXRef = useRef(0);
  const offsetYRef = useRef(0);

  useEffect(() => {
    return () => {
      if (camera instanceof THREE.PerspectiveCamera) camera.clearViewOffset();
    };
  }, [camera]);

  useFrame((_state, delta) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;

    let targetX = 0;
    let targetY = 0;

    if (hasFocus) {
      // Gentle upward framing shift so the entire pedestal & bottom plaque clear ExhibitDock
      targetY = size.width < INSPECTOR_OFFSET_MIN_WIDTH ? 56 : 34;

      if (size.width >= INSPECTOR_OFFSET_MIN_WIDTH) {
        const rightMargin = 400; // Inspector drawer (384px + 16px gutter)
        const leftMargin = !mascotMinimized && size.width >= 1100 ? 292 : 24;
        // Positive offsetX shifts the projected center to the left by offsetX pixels
        const freeMidpoint = (leftMargin + (size.width - rightMargin)) / 2;
        targetX = Math.max(0, size.width / 2 - freeMidpoint);
      }
    }

    const dt = Math.min(delta, 0.05);
    const nextX = reducedMotion
      ? targetX
      : THREE.MathUtils.damp(offsetXRef.current, targetX, 5, dt);
    const nextY = reducedMotion
      ? targetY
      : THREE.MathUtils.damp(offsetYRef.current, targetY, 5, dt);

    offsetXRef.current = Math.abs(nextX - targetX) < 0.25 ? targetX : nextX;
    offsetYRef.current = Math.abs(nextY - targetY) < 0.25 ? targetY : nextY;

    const w = Math.max(1, Math.round(size.width));
    const h = Math.max(1, Math.round(size.height));
    const view = camera.view;
    const unchanged =
      view?.enabled &&
      view.fullWidth === w &&
      view.fullHeight === h &&
      view.offsetX === offsetXRef.current &&
      view.offsetY === offsetYRef.current;

    if (offsetXRef.current === 0 && offsetYRef.current === 0) {
      if (view?.enabled) camera.clearViewOffset();
      return;
    }
    if (!unchanged) {
      camera.setViewOffset(w, h, offsetXRef.current, offsetYRef.current, w, h);
    }
  });

  return null;
}

export function CameraRig({
  targetPosition = OVERVIEW_CAMERA_POS,
  targetLookAt = OVERVIEW_CAMERA_TARGET,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const isTransitioningRef = useRef(false);
  const elapsedRef = useRef(0);
  const arcLiftRef = useRef(0);
  const crossAisleSweepZRef = useRef(0);
  const { camera } = useThree();

  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const cameraResetCounter = useMuseumStore((s) => s.cameraResetCounter);

  useEffect(() => {
    endPos.set(...targetPosition);
    endTarget.set(...targetLookAt);

    if (reducedMotion) {
      camera.position.copy(endPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(endTarget);
        controlsRef.current.update();
      }
      isTransitioningRef.current = false;
      return;
    }

    startPos.copy(camera.position);
    if (controlsRef.current) {
      startTarget.copy(controlsRef.current.target);
    } else {
      startTarget.set(...OVERVIEW_CAMERA_TARGET);
    }

    // Subtle upward arc clearance proportional to travel distance so camera never clips a pedestal
    const travelDist = startPos.distanceTo(endPos);
    const isCrossAisle = startTarget.x * endTarget.x < -4;
    arcLiftRef.current = isCrossAisle
      ? 0.45
      : Math.min(1.6, travelDist * 0.085);
    // When comparing across the 2026 Meridian, sweep gently back along the open aisle
    // so camera never passes directly above the interpolated target (zero polar-angle snap).
    crossAisleSweepZRef.current = isCrossAisle ? 2.6 : 0;
    elapsedRef.current = 0;
    isTransitioningRef.current =
      travelDist > 0.02 || startTarget.distanceTo(endTarget) > 0.02;
  }, [
    targetPosition[0],
    targetPosition[1],
    targetPosition[2],
    targetLookAt[0],
    targetLookAt[1],
    targetLookAt[2],
    cameraResetCounter,
    reducedMotion,
    camera,
  ]);

  useFrame((_state, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isTransitioningRef.current) return;

    const clampedDelta = Math.min(delta, 0.05);
    elapsedRef.current = Math.min(
      TRANSITION_DURATION,
      elapsedRef.current + clampedDelta,
    );

    const progress = elapsedRef.current / TRANSITION_DURATION;
    const eased = easeInOutCubic(progress);

    camera.position.lerpVectors(startPos, endPos, eased);
    const arcSin = Math.sin(Math.PI * eased);
    camera.position.y += arcSin * arcLiftRef.current;
    camera.position.z += arcSin * crossAisleSweepZRef.current;
    controls.target.lerpVectors(startTarget, endTarget, eased);
    controls.update();

    if (progress >= 1) {
      camera.position.copy(endPos);
      controls.target.copy(endTarget);
      controls.update();
      isTransitioningRef.current = false;
    }
  });

  return (
    <>
      <InspectorViewOffset />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.07}
        enablePan={false}
        minDistance={2.2}
        maxDistance={27.5}
        minPolarAngle={0.22}
        maxPolarAngle={Math.PI / 2 - 0.04}
        onStart={() => {
          // Immediately yield camera control & exit guided tour whenever the visitor drags or zooms
          isTransitioningRef.current = false;
          const st = useMuseumStore.getState();
          if (st.tourStep !== null || st.tourAutoPlay) {
            st.exitGuidedTour(false);
          }
        }}
      />
    </>
  );
}
