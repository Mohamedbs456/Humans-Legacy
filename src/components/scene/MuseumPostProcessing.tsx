import { Component, type ReactNode } from 'react';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useMuseumStore } from '../../store/useMuseumStore';

class PostFXBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  public state = { failed: false };

  public static getDerivedStateFromError() {
    return { failed: true };
  }

  public componentDidCatch() {
    // Gracefully fall back to non-postprocessed 3D rendering on constrained GPUs
    useMuseumStore.getState().setLowPowerMode(true);
  }

  public render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

/**
 * Lightweight selective post-processing pass.
 * - luminanceThreshold={1.08} ensures ONLY emissive/HDR accents (fusion plasma,
 *   quantum pulses, solar corona/beams, pedestal under-glow) bloom softly.
 * - Automatically disabled in High-Contrast, Reduced-Motion, or Low-Power mode.
 * - Isolated in its own ErrorBoundary so an unsupported GPU FBO never breaks 3D.
 */
export function MuseumPostProcessing() {
  const highContrast = useMuseumStore((s) => s.highContrast);
  const reducedMotion = useMuseumStore((s) => s.reducedMotion);
  const lowPowerMode = useMuseumStore((s) => s.lowPowerMode);

  if (highContrast || reducedMotion || lowPowerMode) {
    return null;
  }

  return (
    <PostFXBoundary>
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={1.08}
          luminanceSmoothing={0.28}
          intensity={0.42}
        />
        <Vignette eskil={false} offset={0.28} darkness={0.34} />
      </EffectComposer>
    </PostFXBoundary>
  );
}
