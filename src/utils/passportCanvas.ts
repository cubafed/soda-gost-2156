// Generates a shareable 1080x1920 Stories PNG "Паспорт долгожительства по ГОСТ 2156-76"

export interface PassportResult {
  endYear: number;
  yearsLeft: number;
  statusTitle: string;
  heirLine: string;
  wearPercent: number;
  serialCode: string;
}

export function calculateSodaLongevity(params: {
  origin: 'bought' | 'prev_tenants' | 'grandma' | 'eternal';
  bakesPerYear: number;
  storage: 'buckwheat' | 'sink' | 'fridge';
  remainingPercent: number;
}): PassportResult {
  const currentYear = 2026;
  const originBonus =
    params.origin === 'bought'
      ? 6
      : params.origin === 'prev_tenants'
        ? 22
        : params.origin === 'grandma'
          ? 44
          : 78;

  const storageMultiplier =
    params.storage === 'buckwheat' ? 1.55 : params.storage === 'fridge' ? 1.25 : 1.05;

  const gramsLeft = (500 * params.remainingPercent) / 100;
  // Average bake uses ~5g of baking soda; minimum consumption 1.4g/year if 0 bakes
  const yearlyUsage = Math.max(1.4, params.bakesPerYear * 4.8);
  const rawYears = (gramsLeft / yearlyUsage) * storageMultiplier + originBonus * 0.45;
  const yearsLeft = Math.max(4, Math.min(185, Math.round(rawYears)));
  const endYear = currentYear + yearsLeft;

  let statusTitle = 'УВЕРЕННЫЙ ДОЛГОЖИТЕЛЬ КУХНИ';
  let heirLine = 'Ваши дети (2-е поколение)';

  if (yearsLeft >= 110) {
    statusTitle = 'ВЕЧНЫЙ ДВИГАТЕЛЬ КУХНИ (ПЕРЕЖИВЁТ КОЛОНИЗАЦИЮ МАРСА)';
    heirLine = 'Ваши праправнуки (5-е поколение)';
  } else if (yearsLeft >= 60) {
    statusTitle = 'ПЕРЕЖИВЁТ 2 ИПОТЕКИ И 3 РЕДИЗАЙНА INSTAGRAM';
    heirLine = 'Ваши правнуки (4-е поколение)';
  } else if (yearsLeft >= 28) {
    statusTitle = 'СЕМЕЙНАЯ РЕЛИКВИЯ III ПОКОЛЕНИЯ';
    heirLine = 'Ваши внуки (3-е поколение)';
  } else if (yearsLeft >= 12) {
    statusTitle = 'СТАРШЕ ВАШЕГО ХОЛОДИЛЬНИКА И СМАРТФОНА';
    heirLine = 'Ваши дети (2-е поколение)';
  }

  const wearPercent = Math.min(
    99,
    Math.max(
      14,
      Math.round(
        (100 - params.remainingPercent) * 0.55 +
          (params.origin === 'eternal' ? 42 : params.origin === 'grandma' ? 34 : params.origin === 'prev_tenants' ? 20 : 8)
      )
    )
  );

  const serialCode = `№ 2156-${String(endYear).slice(-2)}-${String(wearPercent).padStart(2, '0')}`;

  return {
    endYear,
    yearsLeft,
    statusTitle,
    heirLine,
    wearPercent,
    serialCode,
  };
}

function drawRounded(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line + words[i] + ' ';
    if (ctx.measureText(test).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), x, currY);
  return currY;
}

export function downloadPassportStoryPNG(result: PassportResult) {
  const w = 1080;
  const h = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Triple Rounded Soda Frame (Red -> Yellow -> Orange -> Paper)
  ctx.fillStyle = '#D92B24';
  ctx.fillRect(0, 0, w, h);

  drawRounded(ctx, 56, 56, w - 112, h - 112, 92);
  ctx.fillStyle = '#F7C916';
  ctx.fill();

  drawRounded(ctx, 112, 112, w - 224, h - 224, 68);
  ctx.fillStyle = '#F06418';
  ctx.fill();

  drawRounded(ctx, 128, 128, w - 256, h - 256, 56);
  ctx.fillStyle = '#F5F0E6';
  ctx.fill();

  // Header
  ctx.fillStyle = '#171514';
  ctx.textAlign = 'center';
  ctx.font = '600 28px "IBM Plex Mono", monospace';
  ctx.fillText(`ПАСПОРТ ДОЛГОЖИТЕЛЬСТВА ${result.serialCode}`, w / 2, 260);

  ctx.fillStyle = '#D92B24';
  ctx.fillRect(210, 295, w - 420, 4);

  ctx.fillStyle = '#171514';
  ctx.font = '800 54px "Unbounded", sans-serif';
  ctx.fillText('СОДА ПИЩЕВАЯ', w / 2, 390);
  ctx.font = '600 30px "IBM Plex Mono", monospace';
  ctx.fillText('ГОСТ 2156-76 • СРОК ГОДНОСТИ: ∞', w / 2, 448);

  // Giant Expiration Year
  ctx.fillStyle = '#5C554E';
  ctx.font = '600 28px "IBM Plex Mono", monospace';
  ctx.fillText('ОРИЕНТИРОВОЧНЫЙ ГОД ИСЧЕРПАНИЯ:', w / 2, 620);

  ctx.fillStyle = '#D92B24';
  ctx.font = '900 176px "Unbounded", sans-serif';
  ctx.fillText(String(result.endYear), w / 2, 815);

  ctx.fillStyle = '#171514';
  ctx.font = '700 36px "IBM Plex Mono", monospace';
  ctx.fillText(`ЕЩЁ ${result.yearsLeft} ЛЕТ ВЕРНОЙ СЛУЖБЫ`, w / 2, 885);

  // Status Box
  drawRounded(ctx, 190, 965, w - 380, 250, 24);
  ctx.fillStyle = '#F7C916';
  ctx.fill();
  ctx.strokeStyle = '#171514';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#171514';
  ctx.font = '800 36px "Unbounded", sans-serif';
  wrapText(ctx, `«${result.statusTitle}»`, w / 2, 1055, w - 450, 48);

  // Details table
  ctx.textAlign = 'left';
  const rows = [
    ['НАСЛЕДНИК:', result.heirLine],
    ['ПАТИНА КАРТОНА:', `${result.wearPercent}% (АРХИВНАЯ)`],
    ['СТАНДАРТ:', 'ГОСТ 2156-76 / 500 Г'],
    ['ШТРИХКОД:', '4 607001 890031'],
  ];

  let ry = 1325;
  rows.forEach(([k, v]) => {
    ctx.fillStyle = '#5C554E';
    ctx.font = '600 26px "IBM Plex Mono", monospace';
    ctx.fillText(k, 200, ry);
    ctx.fillStyle = '#171514';
    ctx.font = '700 28px "Golos Text", sans-serif';
    ctx.fillText(v, 500, ry);
    ctx.fillStyle = 'rgba(23,21,20,0.18)';
    ctx.fillRect(200, ry + 22, w - 400, 2);
    ry += 76;
  });

  // Red GOST stamp angled
  ctx.save();
  ctx.translate(770, 1665);
  ctx.rotate((-11 * Math.PI) / 180);
  ctx.strokeStyle = '#D92B24';
  ctx.lineWidth = 7;
  drawRounded(ctx, -145, -52, 290, 104, 14);
  ctx.stroke();
  ctx.fillStyle = '#D92B24';
  ctx.textAlign = 'center';
  ctx.font = '800 28px "IBM Plex Mono", monospace';
  ctx.fillText('ОДОБРЕНО', 0, -6);
  ctx.fillText('ГОСТ 2156-76', 0, 30);
  ctx.restore();

  ctx.fillStyle = '#171514';
  ctx.textAlign = 'center';
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.fillText('SODA-GOST.RU • БСК АРХИВ 1976', w / 2, 1745);

  const link = document.createElement('a');
  link.download = `soda-passport-${result.endYear}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
