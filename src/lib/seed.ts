/**
 * Deterministic pseudo-random number generator (Mulberry32)
 * Used so decorative rotations (-3deg to +3deg) and jagged tear points
 * never jump between renders.
 */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRotation(key: string, maxDeg = 3): number {
  const rng = createSeededRng(hashString(key));
  return Number(((rng() * 2 - 1) * maxDeg).toFixed(2));
}

/**
 * Generates ~28 jagged tear points along a horizontal line (0% to 100% X)
 * for the hero-to-desk clip-path tear transition.
 */
export function generateTearEdgePoints(seed = 2026, count = 28): Array<{ x: number; offset: number }> {
  const rng = createSeededRng(seed);
  const points: Array<{ x: number; offset: number }> = [];
  for (let i = 0; i <= count; i++) {
    const x = (i / count) * 100;
    const isEdge = i === 0 || i === count;
    const offset = isEdge ? 0 : (rng() - 0.5) * 4.5;
    points.push({ x: Number(x.toFixed(2)), offset: Number(offset.toFixed(2)) });
  }
  return points;
}
