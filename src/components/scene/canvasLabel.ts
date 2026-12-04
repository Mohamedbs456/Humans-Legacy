import * as THREE from 'three';

interface CanvasLabelOptions {
  color?: string;
  accent?: string;
  fontSize?: number;
  width?: number;
  height?: number;
  /** Draws a short brass leader line on the left edge pointing at the labelled part. */
  leader?: boolean;
}

/**
 * Procedural in-scene text label (local system fonts only, zero network requests).
 * Returned texture must be disposed by the caller on unmount.
 */
export function createCanvasLabelTexture(
  text: string,
  {
    color = '#efe3c8',
    accent = '#c8b590',
    fontSize = 60,
    width = 512,
    height = 128,
    leader = true,
  }: CanvasLabelOptions = {},
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, width, height);

  let textX = 12;
  if (leader) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(4, height / 2);
    ctx.lineTo(76, height / 2);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(8, height / 2, 7, 0, Math.PI * 2);
    ctx.fill();
    textX = 94;
  }

  ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Consolas, monospace`;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, textX, height / 2 + 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
