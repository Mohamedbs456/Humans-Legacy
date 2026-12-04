import * as THREE from 'three';

/**
 * Deterministic pseudo-random helper for repeatable procedural stone grain.
 */
function seeded(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Seamless architectural limestone / honed concrete wall panel texture.
 * Renders subtle vertical & horizontal panel seams + micro-mineral grain.
 */
export function createWallPanelTexture(
  repeatX = 10,
  repeatY = 2.5,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#252c38';
  ctx.fillRect(0, 0, size, size);

  const bands = [
    { y: 0, h: 128, fill: '#272f3c' },
    { y: 128, h: 128, fill: '#232a36' },
    { y: 256, h: 128, fill: '#262d39' },
    { y: 384, h: 128, fill: '#222935' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.fill;
    ctx.fillRect(0, b.y, size, b.h);
  }

  for (let i = 0; i < 3200; i++) {
    const x = seeded(i * 3.1) * size;
    const y = seeded(i * 7.7) * size;
    const r = 0.6 + seeded(i * 11.3) * 1.4;
    const bright = seeded(i * 5.9) > 0.5;
    ctx.fillStyle = bright
      ? 'rgba(255,255,255,0.028)'
      : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, y, r, r);
  }

  ctx.strokeStyle = 'rgba(8, 10, 15, 0.72)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 4; row++) {
    const y = row * 128;
    ctx.beginPath();
    ctx.moveTo(0, y + 1.5);
    ctx.lineTo(size, y + 1.5);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 3.5);
    ctx.lineTo(size, y + 3.5);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(8, 10, 15, 0.72)';
    ctx.lineWidth = 3;
    const vOffset = (row % 2) * 128;
    for (let col = 0; col < 2; col++) {
      const vx = (vOffset + col * 256) % size;
      ctx.beginPath();
      ctx.moveTo(vx + 1.5, y);
      ctx.lineTo(vx + 1.5, y + 128);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Polished dark architectural terrazzo stone floor texture with subtle tile seams
 * and natural mineral aggregate flecks.
 */
export function createTerrazzoFloorTexture(
  repeatX = 8,
  repeatY = 12,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#181e28';
  ctx.fillRect(0, 0, size, size);

  const slabs = [
    [0, 0, '#191f2a'],
    [256, 0, '#171d27'],
    [0, 256, '#171c26'],
    [256, 256, '#1a202b'],
  ] as const;
  for (const [x, y, fill] of slabs) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, 256, 256);
  }

  const chipColors = [
    'rgba(200, 181, 144, 0.08)',
    'rgba(148, 163, 184, 0.09)',
    'rgba(255, 255, 255, 0.06)',
    'rgba(9, 12, 18, 0.18)',
  ];
  for (let i = 0; i < 1800; i++) {
    const x = seeded(i * 4.3 + 1) * size;
    const y = seeded(i * 9.1 + 2) * size;
    const w = 1.2 + seeded(i * 13.7) * 3.4;
    const h = 1.0 + seeded(i * 6.3) * 2.6;
    ctx.fillStyle = chipColors[i % chipColors.length];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(seeded(i * 2.7) * Math.PI);
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(7, 9, 14, 0.78)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(1, 1, 254, 254);
  ctx.strokeRect(257, 1, 254, 254);
  ctx.strokeRect(1, 257, 254, 254);
  ctx.strokeRect(257, 257, 254, 254);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Realistic matte architectural concrete surface texture for the Self-Healing Bio-Concrete exhibit.
 */
export function createMatteConcreteTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#8b8f94';
  ctx.fillRect(0, 0, size, size);

  // Fine mineral mottling & cement pores
  for (let i = 0; i < 4200; i++) {
    const x = seeded(i * 2.9 + 5) * size;
    const y = seeded(i * 6.7 + 9) * size;
    const r = 0.8 + seeded(i * 11.1) * 3.2;
    const tone = seeded(i * 4.7);
    if (tone > 0.72) {
      ctx.fillStyle = 'rgba(235, 232, 224, 0.14)';
    } else if (tone < 0.25) {
      ctx.fillStyle = 'rgba(42, 46, 52, 0.2)';
    } else {
      ctx.fillStyle = 'rgba(118, 122, 128, 0.14)';
    }
    ctx.fillRect(x, y, r, r);
  }

  // Subtle cast-formwork tie pits
  ctx.fillStyle = 'rgba(40, 44, 50, 0.35)';
  for (let i = 0; i < 65; i++) {
    const x = seeded(i * 19.3) * size;
    const y = seeded(i * 27.1) * size;
    const rad = 1.2 + seeded(i * 8.3) * 2.2;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Monumental North-Wall 40-Year Gallery Dedication Frieze celebrating the
 * 20th Edition of Nuit de l'Info (2006–2026) and the Next 20 Years (2026–2046).
 */
export function createMuseumInscriptionTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 860;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bg = ctx.createLinearGradient(0, 0, canvas.width, 0);
  bg.addColorStop(0, '#171513');
  bg.addColorStop(0.5, '#141a26');
  bg.addColorStop(1, '#101925');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Dual-tone architectural border (warm brass left -> cool silver-cyan right)
  const borderGrad = ctx.createLinearGradient(28, 0, canvas.width - 28, 0);
  borderGrad.addColorStop(0, 'rgba(229, 178, 88, 0.78)');
  borderGrad.addColorStop(0.5, 'rgba(220, 212, 196, 0.65)');
  borderGrad.addColorStop(1, 'rgba(103, 213, 247, 0.78)');
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Eyebrow: 20th Edition Nuit de l'Info 40-year span
  ctx.fillStyle = '#e8cf9a';
  ctx.font = '700 44px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText(
    "20TH EDITION NUIT DE L'INFO  ·  2006 — 2026 — 2046",
    canvas.width / 2,
    132,
  );

  // Monumental Hero Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '500 176px "Segoe UI", system-ui, -apple-system, sans-serif';
  ctx.fillText('HUMANS LEGACY', canvas.width / 2, 308);

  // Curatorial phrase celebrating 40 years of human achievement across the 2026 Meridian
  ctx.fillStyle = '#e4ebf5';
  ctx.font = 'italic 400 54px Georgia, "Times New Roman", serif';
  ctx.fillText(
    '“Forty years of human ingenuity across the 2026 Meridian —',
    canvas.width / 2,
    478,
  );
  ctx.fillText(
    'from breakthroughs we built to the horizons we dare to engineer.”',
    canvas.width / 2,
    552,
  );

  // Divider above dual-wing legend
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 642);
  ctx.lineTo(canvas.width - 140, 642);
  ctx.stroke();

  // Wing Legend Triad
  ctx.font = '700 38px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillStyle = '#ebb65e';
  ctx.fillText('← 2006–2026 ARCHIVE', 420, 734);

  ctx.fillStyle = '#f8fafc';
  ctx.fillText('THE 2026 MERIDIAN', 1024, 734);

  ctx.fillStyle = '#7cdbf8';
  ctx.fillText('2026–2046 HORIZON →', 1628, 734);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Architectural recessed floor plaque for "THE 2026 MERIDIAN":
 *   ← 2006–2026 ARCHIVE  |  2026  |  2026–2046 HORIZON →
 */
export function createMeridianFloorSignTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#111620';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal gradient trim bar top & bottom
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#e5a93c');
  grad.addColorStop(0.5, '#e8e2d5');
  grad.addColorStop(1, '#67d5f7');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, 10);
  ctx.fillRect(0, canvas.height - 10, canvas.width, 10);

  // Subtle eyebrow
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#b4c0d2';
  ctx.font = '600 40px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText(
    "THE 2026 MERIDIAN  ·  20TH EDITION NUIT DE L'INFO",
    canvas.width / 2,
    92,
  );

  // Main three-part directional floor signage
  ctx.font = '700 66px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillStyle = '#f0bc62';
  ctx.textAlign = 'right';
  ctx.fillText('← 2006–2026 ARCHIVE', 838, 246);

  // Vertical separators flanking central 2026 emblem
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(886, 176);
  ctx.lineTo(886, 314);
  ctx.moveTo(1162, 176);
  ctx.lineTo(1162, 314);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 84px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText('2026', 1024, 246);

  ctx.fillStyle = '#7adbf8';
  ctx.textAlign = 'left';
  ctx.font = '700 66px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText('2026–2046 HORIZON →', 1210, 246);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Clean architectural wing signage ribbon mounted high on the West & East side walls.
 */
export function createWingHeaderTexture(
  wing: 'past' | 'future',
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;

  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 240;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = wing === 'past' ? '#171513' : '#101824';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const accent = wing === 'past' ? '#e5a93c' : '#67d5f7';
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, canvas.width, 8);
  ctx.fillRect(0, canvas.height - 8, canvas.width, 8);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent;
  ctx.font = '700 44px ui-monospace, SFMono-Regular, Consolas, monospace';
  ctx.fillText(
    wing === 'past'
      ? 'WEST WING  ·  THE LAST 20 YEARS (2006–2026)'
      : 'EAST WING  ·  THE NEXT 20 YEARS (2026–2046)',
    canvas.width / 2,
    84,
  );

  ctx.fillStyle = '#dce4f0';
  ctx.font = '400 38px "Segoe UI", system-ui, -apple-system, sans-serif';
  ctx.fillText(
    wing === 'past'
      ? 'Real-World Breakthroughs · Established Science Archive'
      : 'Emerging Frontiers · Established · Plausible · Speculative',
    canvas.width / 2,
    162,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
