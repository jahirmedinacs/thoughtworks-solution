/** Seeded PRNG (mulberry32): the same seed gives the same sequence on every worker and every machine. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An independent stream per spec file, so adding a test in one file never changes another file's sample. */
export function seededStream(seed: number, name: string): () => number {
  let hash = 0x811c9dc5; // FNV-1a
  for (const char of name) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
  return mulberry32((seed ^ hash) >>> 0);
}

/** Picks n distinct items without touching the source (partial Fisher-Yates). */
export function sample<T>(items: readonly T[], n: number, rand: () => number): T[] {
  const pool = [...items];
  const count = Math.min(n, pool.length);
  for (let i = 0; i < count; i++) {
    const j = i + Math.floor(rand() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  return pool.slice(0, count);
}

/** Every item when `all` (nightly, PICK_ALL=1), otherwise a seeded sample of n. */
export const pickFrom = <T>(items: readonly T[], n: number, rand: () => number, all: boolean): T[] =>
  all ? [...items] : sample(items, n, rand);
