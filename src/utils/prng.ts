/** Deterministic string hash -> 32-bit seed. */
function hashString(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** Mulberry32 PRNG — fast, deterministic, good enough for seat-availability noise. */
function mulberry32(seed: number) {
  let a = seed
  return function random() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Stable pseudo-random float in [0,1) derived from an arbitrary key. */
export function seededRandom(key: string): number {
  return mulberry32(hashString(key))()
}

/** Stable pseudo-random boolean, true with roughly `probability` odds. */
export function seededChance(key: string, probability: number): boolean {
  return seededRandom(key) < probability
}
