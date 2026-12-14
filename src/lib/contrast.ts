interface Rgb {
  r: number;
  g: number;
  b: number;
}

const PAPER_HEX = '#F4F0E6';
const INK_HEX = '#1B1B1F';

export function hexToRgb(hex: string): Rgb {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: Rgb): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function mixHex(hexA: string, hexB: string, weightB: number): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightB));
  return rgbToHex({
    r: a.r * (1 - w) + b.r * w,
    g: a.g * (1 - w) + b.g * w,
    b: a.b * (1 - w) + b.b * w,
  });
}

function channelLum(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * channelLum(r) + 0.7152 * channelLum(g) + 0.0722 * channelLum(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export function pickReadableText(bgHex: string): {
  text: string;
  ratio: number;
} {
  const paperRatio = contrastRatio(bgHex, PAPER_HEX);
  const inkRatio = contrastRatio(bgHex, INK_HEX);
  return paperRatio >= inkRatio
    ? { text: PAPER_HEX, ratio: paperRatio }
    : { text: INK_HEX, ratio: inkRatio };
}

/**
 * Computes the peel ground (cover colour mixed ~20% with ink, darkened further
 * if needed so paper or ink achieves >= 4.5:1 WCAG AA contrast) and returns
 * contrast-verified text, grid-line, tag, and heading colours.
 */
export function resolvePeelPalette(baseGround: string, accent: string) {
  const isBrightLime = baseGround.trim().toUpperCase() === '#C8F031';
  let mixWeight = isBrightLime ? 0 : 0.2;
  let ground = isBrightLime ? baseGround : mixHex(baseGround, INK_HEX, mixWeight);
  let picked = pickReadableText(ground);

  while (picked.ratio < 4.5 && mixWeight < 0.95) {
    mixWeight += 0.08;
    ground = mixHex(baseGround, INK_HEX, mixWeight);
    picked = pickReadableText(ground);
  }

  const text = picked.text;
  const rgb = hexToRgb(text);
  const gridLine = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.14)`;

  const tagBg = accent;
  const tagText = pickReadableText(tagBg).text;
  const headingColor =
    contrastRatio(ground, accent) >= 4.5 ? accent : text;

  return {
    ground,
    text,
    ratio: Number(picked.ratio.toFixed(2)),
    gridLine,
    tagBg,
    tagText,
    headingColor,
  };
}
