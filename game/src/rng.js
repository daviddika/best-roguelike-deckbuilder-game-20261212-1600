// Emberfall seeded RNG.
//
// Every random decision in a run (map shape, enemy groups, card rewards,
// shop stock, event outcomes, shuffles) flows through one of these streams,
// so a seed string fully determines a run. Streams can be forked by label so
// that, for example, drawing one extra card reward never reshuffles the map
// that was already generated: each subsystem owns an independent stream
// derived from the master seed plus its label.

/**
 * Hash an arbitrary string seed into a 32-bit unsigned integer.
 * Uses FNV-1a for the bulk mixing and a final avalanche step so that
 * neighbouring seeds ("7" and "8", "daily-2026-12-13" and "...-14")
 * produce unrelated streams.
 */
export function hashSeed(str) {
  const s = String(str == null ? "" : str);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i) & 0xff;
    h = Math.imul(h, 0x01000193);
    h ^= (s.charCodeAt(i) >> 8) & 0xff;
    h = Math.imul(h, 0x01000193);
  }
  // MurmurHash3-style finalizer for avalanche.
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * A mulberry32 generator: tiny, fast, and good enough for game shuffling.
 * The whole state is one uint32, which makes fork() and clone() trivial and
 * keeps save/inspection honest.
 */
export class Rng {
  constructor(seed) {
    this.seedLabel = String(seed == null ? "emberfall" : seed);
    this.state = hashSeed(this.seedLabel) || 0x9e3779b9;
    this.calls = 0;
  }

  /** Next float in [0, 1). */
  next() {
    this.calls++;
    let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Float in [min, max). */
  range(min, max) {
    return min + this.next() * (max - min);
  }

  /** Integer in [min, max], both inclusive. */
  int(min, max) {
    if (max < min) [min, max] = [max, min];
    return min + Math.floor(this.next() * (max - min + 1));
  }

  /** True with probability p (0..1). */
  chance(p) {
    return this.next() < p;
  }

  /** Uniformly pick one element; returns undefined for an empty array. */
  pick(arr) {
    if (!arr || arr.length === 0) return undefined;
    return arr[Math.floor(this.next() * arr.length)];
  }

  /**
   * Pick one element weighted by weightFn(item). Falls back to a uniform
   * pick when every weight is zero or negative, so callers never have to
   * special-case an all-zero table.
   */
  weighted(arr, weightFn) {
    if (!arr || arr.length === 0) return undefined;
    let total = 0;
    const weights = new Array(arr.length);
    for (let i = 0; i < arr.length; i++) {
      const w = Math.max(0, Number(weightFn(arr[i], i)) || 0);
      weights[i] = w;
      total += w;
    }
    if (total <= 0) return this.pick(arr);
    let roll = this.next() * total;
    for (let i = 0; i < arr.length; i++) {
      roll -= weights[i];
      if (roll < 0) return arr[i];
    }
    return arr[arr.length - 1];
  }

  /** In-place Fisher-Yates shuffle; returns the same array for chaining. */
  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /** A shuffled copy; the input order is preserved. */
  shuffled(arr) {
    return this.shuffle(arr.slice());
  }

  /** Sample n distinct elements (or fewer if the pool is smaller). */
  sample(arr, n) {
    const copy = arr.slice();
    this.shuffle(copy);
    return copy.slice(0, Math.max(0, Math.min(n, copy.length)));
  }

  /**
   * Derive an independent child stream. The child seed mixes this stream's
   * original label, the fork label, and how many calls this stream has made,
   * so forking twice with the same label at different points still diverges,
   * while replaying the exact same sequence reproduces the exact same child.
   */
  fork(label) {
    const child = new Rng(this.seedLabel + "::" + label + "::" + this.calls);
    // Burn a few values so short labels do not correlate visibly.
    child.next();
    child.next();
    child.next();
    return child;
  }

  /** Roll n dice with the given sides; returns the total. */
  dice(n = 1, sides = 6) {
    let total = 0;
    for (let i = 0; i < n; i++) total += this.int(1, sides);
    return total;
  }

  /** Independent copy with identical future output. */
  clone() {
    const c = new Rng(this.seedLabel);
    c.state = this.state;
    c.calls = this.calls;
    return c;
  }
}

/** Convenience factory mirroring the class constructor. */
export function makeRng(seed) {
  return new Rng(seed);
}

/**
 * The daily seed for a given Date: one shared tower per calendar day.
 * Uses local date parts so the daily flips at the player's midnight.
 */
export function dailySeed(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return "emberfall-daily-" + y + "-" + m + "-" + d;
}

/** A short human-friendly random seed for the "random run" button. */
export function randomSeed() {
  const words = [
    "ash", "bell", "cinder", "ember", "flue", "gloam", "hearth", "iron",
    "kindle", "lantern", "moth", "ninth", "onyx", "pyre", "quench", "roost",
    "soot", "tallow", "umbra", "vesper", "wick", "yonder", "zephyr", "anvil",
  ];
  const a = words[Math.floor(Math.random() * words.length)];
  const b = words[Math.floor(Math.random() * words.length)];
  const n = Math.floor(Math.random() * 900 + 100);
  return a + "-" + b + "-" + n;
}
