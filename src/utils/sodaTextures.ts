import * as THREE from 'three';

export type PackEra = '1996' | '1976';

const COLORS = {
  red: '#D92B24',
  yellow: '#F7C916',
  orange: '#F06418',
  paper: '#F6F2E9',
  pulp: '#DDD4C3',
  black: '#171514',
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// Deterministic pseudo-random for consistent cardboard scuffs
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function applyCardboardGrainAndWear(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  wearFactor: number,
  seed: number
) {
  const rand = mulberry32(seed);

  // Subtle uncoated cardboard fiber speckles
  ctx.save();
  ctx.globalAlpha = 0.045;
  for (let i = 0; i < 1800; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 2 + rand() * 8;
    const ang = rand() * Math.PI;
    ctx.strokeStyle = rand() > 0.5 ? '#7a6c5a' : '#ffffff';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();

  if (wearFactor <= 0.01) return;

  // Exposed pale cardboard edge scuffs proportional to wearFactor
  ctx.save();
  const edgeThickness = 18 + wearFactor * 26;
  const scuffCount = Math.floor(140 * wearFactor);

  for (let i = 0; i < scuffCount; i++) {
    const side = Math.floor(rand() * 4);
    let x = 0;
    let y = 0;
    if (side === 0) {
      x = rand() * w;
      y = rand() * edgeThickness;
    } else if (side === 1) {
      x = rand() * w;
      y = h - rand() * edgeThickness;
    } else if (side === 2) {
      x = rand() * edgeThickness;
      y = rand() * h;
    } else {
      x = w - rand() * edgeThickness;
      y = rand() * h;
    }

    const rx = 4 + rand() * 22 * wearFactor;
    const ry = 2 + rand() * 10 * wearFactor;
    ctx.fillStyle = COLORS.pulp;
    ctx.globalAlpha = 0.25 + rand() * 0.55 * wearFactor;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle crease line across top flap area
  if (wearFactor > 0.2) {
    ctx.strokeStyle = COLORS.pulp;
    ctx.globalAlpha = Math.min(0.65, wearFactor * 0.7);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, h * 0.055);
    ctx.quadraticCurveTo(w * 0.5, h * 0.068, w * 0.92, h * 0.052);
    ctx.stroke();
  }

  // Slight warm archival patina vignette
  const grad = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, w * 0.85);
  grad.addColorStop(0, 'rgba(130, 100, 60, 0)');
  grad.addColorStop(1, `rgba(115, 88, 52, ${0.14 * wearFactor})`);
  ctx.fillStyle = grad;
  ctx.globalAlpha = 1;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

function drawTripleFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  era: PackEra
) {
  // 1. Solid outer red
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, 0, w, h);

  // 2. Thick bright yellow rounded rectangle
  const padY = Math.round(w * 0.065);
  drawRoundedRect(ctx, padY, padY, w - padY * 2, h - padY * 2, Math.round(w * 0.14));
  ctx.fillStyle = COLORS.yellow;
  ctx.fill();

  // 3. Thin inner accent line (1996 = Orange, 1976 = Red)
  const padO = Math.round(w * 0.125);
  drawRoundedRect(ctx, padO, padO, w - padO * 2, h - padO * 2, Math.round(w * 0.1));
  ctx.fillStyle = era === '1996' ? COLORS.orange : COLORS.red;
  ctx.fill();

  // 4. Solid off-white uncoated cardboard center
  const padW = Math.round(w * 0.142);
  drawRoundedRect(ctx, padW, padW, w - padW * 2, h - padW * 2, Math.round(w * 0.085));
  ctx.fillStyle = COLORS.paper;
  ctx.fill();
}

function createFrontCanvas(era: PackEra, wearFactor: number): HTMLCanvasElement {
  const w = 1024;
  const h = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawTripleFrame(ctx, w, h, era);

  // Subtle top tuck-in flap die-cut continuation lines
  ctx.save();
  ctx.strokeStyle = 'rgba(23,21,20,0.22)';
  ctx.lineWidth = 3;
  ctx.strokeRect(w * 0.36, 0, w * 0.28, h * 0.06);
  ctx.restore();

  ctx.fillStyle = COLORS.black;
  ctx.textAlign = 'center';

  if (era === '1996') {
    // Classic ГОСТ 2156-76 / 1996 Konstantin Suzdaltsev redesign
    ctx.font = '700 42px "Golos Text", Arial, sans-serif';
    ctx.fillText('НАТРИЙ', w / 2, h * 0.215);
    ctx.fillText('ДВУУГЛЕКИСЛЫЙ', w / 2, h * 0.252);

    // Diagonal upward tilted "Сода пищевая" (~15.5 deg)
    ctx.save();
    ctx.translate(w / 2, h * 0.495);
    ctx.rotate((-15.5 * Math.PI) / 180);

    // Slight slant transform for authentic italic geometric feel
    ctx.transform(1, 0, -0.14, 1, 0, 0);
    ctx.font = '900 220px "Unbounded", "Arial Black", sans-serif';
    ctx.fillText('Сода', 0, -14);

    ctx.font = '700 84px "Golos Text", Arial, sans-serif';
    ctx.fillText('пищевая', 12, 84);
    ctx.restore();

    // Small classic GOST / quality medals row
    ctx.save();
    ctx.strokeStyle = COLORS.orange;
    ctx.lineWidth = 4;
    const medalY = h * 0.72;
    [-110, 0, 110].forEach((dx, idx) => {
      ctx.beginPath();
      ctx.arc(w / 2 + dx, medalY, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = idx === 1 ? COLORS.red : COLORS.black;
      ctx.font = '700 14px "IBM Plex Mono", monospace';
      ctx.fillText(idx === 0 ? '100' : idx === 1 ? 'БСК' : 'E500', w / 2 + dx, medalY + 5);
    });
    ctx.restore();

    // Bottom GOST stamp
    ctx.fillStyle = COLORS.black;
    ctx.font = '700 44px "IBM Plex Mono", monospace';
    ctx.fillText('ГОСТ 2156-76', w / 2, h * 0.825);

    ctx.font = '600 26px "Golos Text", sans-serif';
    ctx.fillStyle = '#4A433C';
    ctx.fillText('РАЗРЫХЛИТЕЛЬ • Е-500', w / 2, h * 0.865);
  } else {
    // Authentic 1976 Soviet horizontal edition
    ctx.font = '800 58px "Golos Text", Arial, sans-serif';
    ctx.fillText('ПИЩЕВАЯ', w / 2, h * 0.255);

    // Decorative Soviet double rule
    ctx.fillRect(w * 0.24, h * 0.285, w * 0.52, 6);

    ctx.font = '900 185px "Unbounded", "Arial Black", sans-serif';
    ctx.fillText('СОДА', w / 2, h * 0.48);

    ctx.fillRect(w * 0.24, h * 0.525, w * 0.52, 6);

    ctx.font = '700 44px "Golos Text", Arial, sans-serif';
    ctx.fillText('НАТРИЙ', w / 2, h * 0.61);
    ctx.fillText('ДВУУГЛЕКИСЛЫЙ', w / 2, h * 0.65);

    ctx.font = '700 42px "IBM Plex Mono", monospace';
    ctx.fillText('ГОСТ 2156-76', w / 2, h * 0.76);

    ctx.font = '700 32px "IBM Plex Mono", monospace';
    ctx.fillStyle = COLORS.red;
    ctx.fillText('ВЕС 500 Г • ЦЕНА 10 КОП.', w / 2, h * 0.825);
  }

  applyCardboardGrainAndWear(ctx, w, h, wearFactor, 101);
  return canvas;
}

function createBackCanvas(era: PackEra, wearFactor: number): HTMLCanvasElement {
  const w = 1024;
  const h = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawTripleFrame(ctx, w, h, era);

  if (era === '1996') {
    // 3x4 Grid of 12 rounded-square orange line-art icons
    const labels = [
      'ДЛЯ МЫТЬЯ ПОСУДЫ',
      'ДЛЯ ВЫПЕЧКИ',
      'УСТРАНЕНИЕ ЗАПАХОВ',
      'ДЛЯ СТИРКИ',
      'ДЕТСКАЯ ПОСУДА',
      'МЫТЬЁ ФРУКТОВ',
      'МЫТЬЁ ПОЛОВ',
      'ЧИСТКА КОВРОВ',
      'ЧИСТКА КАФЕЛЯ',
      'САНФАЯНС',
      'ХОЛОДИЛЬНИК',
      'УДАЛЕНИЕ ПЯТЕН',
    ];

    const startX = w * 0.19;
    const startY = h * 0.18;
    const colW = (w * 0.62) / 3;
    const rowH = (h * 0.63) / 4;

    ctx.textAlign = 'center';

    labels.forEach((label, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const cx = startX + col * colW + colW / 2;
      const cy = startY + row * rowH + rowH * 0.36;

      // Orange rounded square badge
      drawRoundedRect(ctx, cx - 64, cy - 64, 128, 128, 22);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = COLORS.orange;
      ctx.lineWidth = 6;
      ctx.stroke();

      // Crisp minimalist geometric pictogram inside
      ctx.save();
      ctx.strokeStyle = COLORS.red;
      ctx.fillStyle = COLORS.red;
      ctx.lineWidth = 5;
      ctx.beginPath();
      if (idx % 4 === 0) {
        ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        ctx.moveTo(cx - 18, cy);
        ctx.lineTo(cx + 18, cy);
      } else if (idx % 4 === 1) {
        ctx.moveTo(cx - 32, cy + 14);
        ctx.quadraticCurveTo(cx, cy - 42, cx + 32, cy + 14);
        ctx.closePath();
      } else if (idx % 4 === 2) {
        ctx.moveTo(cx, cy - 34);
        ctx.bezierCurveTo(cx + 28, cy - 4, cx + 26, cy + 32, cx, cy + 32);
        ctx.bezierCurveTo(cx - 26, cy + 32, cx - 28, cy - 4, cx, cy - 34);
      } else {
        ctx.rect(cx - 26, cy - 26, 52, 52);
        ctx.moveTo(cx - 26, cy);
        ctx.lineTo(cx + 26, cy);
        ctx.moveTo(cx, cy - 26);
        ctx.lineTo(cx, cy + 26);
      }
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = COLORS.black;
      ctx.font = '700 17px "Golos Text", Arial, sans-serif';
      const parts = label.split(' ');
      if (parts.length > 1) {
        ctx.fillText(parts[0], cx, cy + 92);
        ctx.fillText(parts.slice(1).join(' '), cx, cy + 114);
      } else {
        ctx.fillText(label, cx, cy + 98);
      }
    });

    ctx.fillStyle = COLORS.black;
    ctx.font = '700 24px "IBM Plex Mono", monospace';
    ctx.fillText('СОВЕТЫ ПО ПРИМЕНЕНИЮ • ГОСТ 2156-76', w / 2, h * 0.855);
  } else {
    // 1976 Soviet text-only back
    ctx.fillStyle = COLORS.black;
    ctx.textAlign = 'center';
    ctx.font = '700 40px "Golos Text", Arial, sans-serif';
    ctx.fillText('ПРИМЕНЯЕТСЯ ПРИ', w / 2, h * 0.29);
    ctx.fillText('ИЗГОТОВЛЕНИИ', w / 2, h * 0.34);
    ctx.fillText('КОНДИТЕРСКИХ ИЗДЕЛИЙ', w / 2, h * 0.39);
    ctx.fillText('И В ХЛЕБОПЕЧЕНИИ', w / 2, h * 0.44);

    ctx.fillStyle = COLORS.red;
    ctx.font = '900 72px "Unbounded", sans-serif';
    ctx.fillText('★', w / 2, h * 0.54);

    ctx.fillStyle = COLORS.black;
    ctx.font = '700 44px "Golos Text", Arial, sans-serif';
    ctx.fillText('НАТРИЙ', w / 2, h * 0.65);
    ctx.fillText('ДВУУГЛЕКИСЛЫЙ', w / 2, h * 0.70);

    ctx.font = '700 34px "IBM Plex Mono", monospace';
    ctx.fillText('СРОК ГОДНОСТИ НЕ ОГРАНИЧЕН', w / 2, h * 0.81);
  }

  applyCardboardGrainAndWear(ctx, w, h, wearFactor, 202);
  return canvas;
}

function drawYellowSideBase(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, 0, w, h);

  const pad = Math.round(w * 0.09);
  drawRoundedRect(ctx, pad, pad, w - pad * 2, h - pad * 2, Math.round(w * 0.16));
  ctx.fillStyle = COLORS.yellow;
  ctx.fill();

  const padIn = Math.round(w * 0.14);
  drawRoundedRect(ctx, padIn, padIn, w - padIn * 2, h - padIn * 2, Math.round(w * 0.11));
  ctx.strokeStyle = COLORS.red;
  ctx.lineWidth = 8;
  ctx.stroke();
}

function createLeftSideCanvas(era: PackEra, wearFactor: number): HTMLCanvasElement {
  const w = 640;
  const h = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawYellowSideBase(ctx, w, h);

  // Vertical rotated manufacturer text
  ctx.save();
  ctx.translate(w / 2, h * 0.41);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = COLORS.black;
  ctx.textAlign = 'center';

  ctx.font = '800 32px "Golos Text", Arial, sans-serif';
  ctx.fillText(
    era === '1996' ? 'ОАО «БАШКИРСКАЯ СОДОВАЯ КОМПАНИЯ»' : 'СТЕРЛИТАМАКСКОЕ ПО «СОДА»',
    0,
    -85
  );
  ctx.font = '600 24px "Golos Text", Arial, sans-serif';
  ctx.fillText('453110, РОССИЯ, РЕСПУБЛИКА БАШКОРТОСТАН,', 0, -38);
  ctx.fillText('Г. СТЕРЛИТАМАК, УЛ. ТЕХНИЧЕСКАЯ, 32', 0, -4);
  ctx.font = '700 26px "IBM Plex Mono", monospace';
  ctx.fillText('НАТРИЙ ДВУУГЛЕКИСЛЫЙ • ГОСТ 2156-76', 0, 56);
  ctx.fillText('ТЕЛ.: (3473) 29-73-96, 29-78-71', 0, 102);
  ctx.restore();

  // Iconic White EAN-13 Barcode Rectangle at bottom
  const bx = w * 0.2;
  const by = h * 0.72;
  const bw = w * 0.6;
  const bh = h * 0.175;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(bx, by, bw, bh);
  ctx.strokeStyle = COLORS.black;
  ctx.lineWidth = 3;
  ctx.strokeRect(bx, by, bw, bh);

  // Draw deterministic EAN-13 bars
  const pattern = '101001101101001011011001010101100110100101101011001010101101001101';
  const barW = (bw - 44) / pattern.length;
  ctx.fillStyle = COLORS.black;
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '1') {
      const isGuard = i < 3 || i > pattern.length - 4 || (i > 30 && i < 36);
      ctx.fillRect(bx + 22 + i * barW, by + 18, barW * 0.92, isGuard ? bh - 56 : bh - 76);
    }
  }
  ctx.font = '700 32px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('4 607001 890031', w / 2, by + bh - 18);

  applyCardboardGrainAndWear(ctx, w, h, wearFactor, 303);
  return canvas;
}

function createRightSideCanvas(era: PackEra, wearFactor: number): HTMLCanvasElement {
  const w = 640;
  const h = 1536;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  drawYellowSideBase(ctx, w, h);

  ctx.save();
  ctx.translate(w / 2, h * 0.45);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = COLORS.black;
  ctx.textAlign = 'center';

  ctx.font = '800 44px "Unbounded", sans-serif';
  ctx.fillText('МАССА НЕТТО 500 Г', 0, -100);

  ctx.font = '700 30px "Golos Text", sans-serif';
  ctx.fillText('СРОК ГОДНОСТИ НЕ ОГРАНИЧЕН', 0, -32);
  ctx.font = '600 24px "Golos Text", sans-serif';
  ctx.fillText('ПРИ СОБЛЮДЕНИИ УСЛОВИЙ ХРАНЕНИЯ', 0, 12);
  ctx.fillText('ХРАНИТЬ В СУХИХ ПОМЕЩЕНИЯХ', 0, 56);

  ctx.font = '700 28px "IBM Plex Mono", monospace';
  ctx.fillStyle = COLORS.red;
  ctx.fillText(
    era === '1976' ? 'ГОСТ 2156-76 • ЦЕНА 10 КОП.' : 'ГИДРОКАРБОНАТ НАТРИЯ E500 (ii)',
    0,
    118
  );
  ctx.restore();

  // Bottom certifications (EAC + 21 PAP)
  ctx.strokeStyle = COLORS.black;
  ctx.fillStyle = COLORS.black;
  ctx.lineWidth = 5;
  ctx.strokeRect(w * 0.24, h * 0.8, 120, 88);
  ctx.font = '900 40px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EAC', w * 0.24 + 60, h * 0.8 + 58);

  ctx.strokeRect(w * 0.54, h * 0.8, 130, 88);
  ctx.font = '700 28px "IBM Plex Mono", monospace';
  ctx.fillText('21 PAP', w * 0.54 + 65, h * 0.8 + 54);

  applyCardboardGrainAndWear(ctx, w, h, wearFactor, 404);
  return canvas;
}

function createTopBottomCanvas(isTop: boolean, wearFactor: number): HTMLCanvasElement {
  const w = 1024;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = COLORS.red;
  ctx.fillRect(0, 0, w, h);

  drawRoundedRect(ctx, 76, 76, w - 152, h - 152, 42);
  ctx.fillStyle = COLORS.paper;
  ctx.fill();

  ctx.fillStyle = COLORS.black;
  ctx.textAlign = 'center';

  if (isTop) {
    ctx.font = '700 32px "IBM Plex Mono", monospace';
    ctx.fillText('ОТКРЫВАТЬ ЗДЕСЬ ▲', w / 2, h * 0.45);
    ctx.font = '600 24px "Golos Text", sans-serif';
    ctx.fillStyle = '#5C554E';
    ctx.fillText('ВЫРУБНОЙ КЛАПАН БЕЗ КЛЕЯ • ГОСТ 2156-76', w / 2, h * 0.58);
  } else {
    ctx.font = '700 34px "IBM Plex Mono", monospace';
    ctx.fillText('ДАТА ИЗГОТОВЛЕНИЯ: 04.1976', w / 2, h * 0.46);
    ctx.fillStyle = COLORS.red;
    ctx.fillText('СРОК ГОДНОСТИ: ∞', w / 2, h * 0.58);
  }

  applyCardboardGrainAndWear(ctx, w, h, wearFactor, isTop ? 505 : 606);
  return canvas;
}

export interface PackMaterialSet {
  materials: THREE.MeshStandardMaterial[];
  flapMaterial: THREE.MeshStandardMaterial;
  dispose: () => void;
}

let cachedMicroBump: THREE.CanvasTexture | null = null;

export function getCardboardMicroBump(): THREE.CanvasTexture {
  if (cachedMicroBump) return cachedMicroBump;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = mulberry32(999);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  // Subtle pulp bumps & paper fibers
  for (let i = 0; i < 6500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = Math.floor(95 + rand() * 75);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2 + rand() * 3, 1 + rand() * 2);
  }
  for (let i = 0; i < 900; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 4 + rand() * 14;
    const a = rand() * Math.PI * 2;
    const v = rand() > 0.5 ? 205 : 60;
    ctx.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 4);
  cachedMicroBump = tex;
  return tex;
}

export function createPackMaterials(era: PackEra, wearFactor: number): PackMaterialSet {
  const bump = getCardboardMicroBump();
  const makeTex = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  };

  const rightTex = makeTex(createRightSideCanvas(era, wearFactor));
  const leftTex = makeTex(createLeftSideCanvas(era, wearFactor));
  const topTex = makeTex(createTopBottomCanvas(true, wearFactor));
  const bottomTex = makeTex(createTopBottomCanvas(false, wearFactor));
  const frontTex = makeTex(createFrontCanvas(era, wearFactor));
  const backTex = makeTex(createBackCanvas(era, wearFactor));

  const roughness = 0.72 + wearFactor * 0.16;
  const bumpScale = 0.009 + wearFactor * 0.012;

  const makeMat = (map: THREE.CanvasTexture) =>
    new THREE.MeshStandardMaterial({
      map,
      bumpMap: bump,
      bumpScale,
      roughness,
      metalness: 0.02,
    });

  // BoxGeometry face order: +x (right), -x (left), +y (top), -y (bottom), +z (front), -z (back)
  const materials = [
    makeMat(rightTex),
    makeMat(leftTex),
    makeMat(topTex),
    makeMat(bottomTex),
    makeMat(frontTex),
    makeMat(backTex),
  ];

  const flapMaterial = new THREE.MeshStandardMaterial({
    map: topTex,
    bumpMap: bump,
    bumpScale,
    roughness,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  return {
    materials,
    flapMaterial,
    dispose: () => {
      [rightTex, leftTex, topTex, bottomTex, frontTex, backTex].forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      flapMaterial.dispose();
    },
  };
}

// Export a downloadable print-ready UV sheet (Front + Back + Left + Right) for Blender
export function downloadPackUVSheet(era: PackEra) {
  const sheet = document.createElement('canvas');
  sheet.width = 2048;
  sheet.height = 1536;
  const ctx = sheet.getContext('2d')!;
  ctx.fillStyle = '#171514';
  ctx.fillRect(0, 0, sheet.width, sheet.height);

  const front = createFrontCanvas(era, 0.12);
  const back = createBackCanvas(era, 0.12);
  const left = createLeftSideCanvas(era, 0.12);
  const right = createRightSideCanvas(era, 0.12);

  // Pack cleanly side-by-side in 2048x1536 atlas
  ctx.drawImage(front, 0, 0, 640, 960);
  ctx.drawImage(back, 640, 0, 640, 960);
  ctx.drawImage(left, 1280, 0, 384, 960);
  ctx.drawImage(right, 1664, 0, 384, 960);

  const top = createTopBottomCanvas(true, 0.12);
  const bottom = createTopBottomCanvas(false, 0.12);
  ctx.drawImage(top, 0, 960, 640, 400);
  ctx.drawImage(bottom, 640, 960, 640, 400);

  ctx.fillStyle = '#F7C916';
  ctx.font = '700 28px "IBM Plex Mono", monospace';
  ctx.fillText(`SODA GOST 2156-76 UV ATLAS (${era}) • BLENDER 4.2+ READY`, 48, 1460);

  const link = document.createElement('a');
  link.download = `soda_gost_uv_atlas_${era}.png`;
  link.href = sheet.toDataURL('image/png');
  link.click();
}
