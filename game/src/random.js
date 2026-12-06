// random.js — a tiny seeded generator (mulberry32) so the bay's clouds,
// gulls, waves and rain look the same on every run with the same seed.
// Screenshots pass ?seed=7; live play seeds from the clock.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A small helper: pick one item from an array with a generator.
export function pick(rng, items) {
  return items[Math.floor(rng() * items.length)];
}

// A value in [min, max) from a generator.
export function range(rng, min, max) {
  return min + rng() * (max - min);
}
