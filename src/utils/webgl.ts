/**
 * Safe WebGL / WebGL2 availability check before mounting the 3D Canvas.
 * Never throws in SSR, headless, or restricted browser environments.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }

  try {
    if (
      typeof window.WebGL2RenderingContext === 'undefined' &&
      typeof window.WebGLRenderingContext === 'undefined'
    ) {
      return false;
    }
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');

    return Boolean(gl);
  } catch {
    return false;
  }
}
