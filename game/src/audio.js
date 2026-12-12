// Emberfall audio: every sound is synthesized with WebAudio — bells, hits,
// coins, fanfares and a low ambient drone of the burning tower. No audio
// files, no network. Everything is guarded so a missing/blocked
// AudioContext can never break the game.

let ctx = null;
let master = null;
let ambientNodes = null;
let muted = false;

function ensureCtx() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return ctx;
  } catch {
    return null;
  }
}

export function isMuted() { return muted; }
export function setMuted(value) {
  muted = !!value;
  if (master && ctx) {
    master.gain.setTargetAtTime(muted ? 0 : 0.5, ctx.currentTime, 0.03);
  }
  return muted;
}
export function toggleMute() { return setMuted(!muted); }

/** One oscillator voice with an exponential decay envelope. */
function tone({ freq = 440, freqEnd = null, type = "sine", dur = 0.2, vol = 0.2, delay = 0 }) {
  const ac = ensureCtx();
  if (!ac || !master) return;
  try {
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  } catch { /* audio must never throw into gameplay */ }
}

/** Filtered noise burst — hits, whooshes, fire. */
function noise({ dur = 0.15, vol = 0.2, delay = 0, freq = 1200, q = 0.8, type = "bandpass" }) {
  const ac = ensureCtx();
  if (!ac || !master) return;
  try {
    const t0 = ac.currentTime + delay;
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(gain).connect(master);
    src.start(t0);
  } catch { /* ignore */ }
}

/** A struck bell: inharmonic partials over a fundamental. */
function bell(freq = 392, vol = 0.22, dur = 1.4, delay = 0) {
  const partials = [[1, 1], [2.02, 0.55], [2.74, 0.35], [3.76, 0.2], [5.4, 0.1]];
  for (const [mult, amp] of partials) {
    tone({ freq: freq * mult, type: "sine", dur: dur / (1 + mult * 0.35), vol: vol * amp, delay });
  }
  noise({ dur: 0.04, vol: vol * 0.35, freq: 3200, delay });
}

export const sfx = {
  click() { tone({ freq: 660, freqEnd: 520, type: "triangle", dur: 0.07, vol: 0.12 }); },
  hover() { tone({ freq: 880, type: "sine", dur: 0.04, vol: 0.04 }); },
  cardPlay() {
    noise({ dur: 0.12, vol: 0.14, freq: 2400, q: 0.6 });
    tone({ freq: 520, freqEnd: 780, type: "triangle", dur: 0.1, vol: 0.08 });
  },
  cardDraw() { noise({ dur: 0.07, vol: 0.06, freq: 3000, q: 0.5 }); },
  attack() {
    noise({ dur: 0.14, vol: 0.22, freq: 900, q: 0.7 });
    tone({ freq: 180, freqEnd: 60, type: "sawtooth", dur: 0.16, vol: 0.16 });
  },
  bigHit() {
    noise({ dur: 0.3, vol: 0.3, freq: 500, q: 0.6 });
    tone({ freq: 120, freqEnd: 40, type: "sawtooth", dur: 0.32, vol: 0.24 });
    bell(196, 0.12, 1.0);
  },
  block() {
    tone({ freq: 340, freqEnd: 260, type: "square", dur: 0.09, vol: 0.08 });
    noise({ dur: 0.06, vol: 0.1, freq: 1800 });
  },
  hurt() {
    tone({ freq: 240, freqEnd: 110, type: "sawtooth", dur: 0.2, vol: 0.18 });
    noise({ dur: 0.12, vol: 0.14, freq: 700 });
  },
  enemyDeath() {
    tone({ freq: 420, freqEnd: 55, type: "triangle", dur: 0.45, vol: 0.2 });
    noise({ dur: 0.35, vol: 0.16, freq: 600, type: "lowpass" });
    bell(294, 0.1, 1.2, 0.05);
  },
  gold() {
    tone({ freq: 1320, type: "sine", dur: 0.09, vol: 0.1 });
    tone({ freq: 1760, type: "sine", dur: 0.14, vol: 0.1, delay: 0.06 });
    tone({ freq: 2210, type: "sine", dur: 0.18, vol: 0.07, delay: 0.12 });
  },
  potion() {
    tone({ freq: 500, freqEnd: 900, type: "sine", dur: 0.18, vol: 0.12 });
    noise({ dur: 0.15, vol: 0.05, freq: 1400, delay: 0.03 });
  },
  relic() {
    bell(523, 0.16, 1.6);
    bell(784, 0.12, 1.6, 0.12);
    tone({ freq: 1046, type: "sine", dur: 0.5, vol: 0.08, delay: 0.24 });
  },
  shopBuy() { sfx.gold(); tone({ freq: 784, type: "triangle", dur: 0.12, vol: 0.1, delay: 0.05 }); },
  restHeal() {
    tone({ freq: 392, type: "sine", dur: 0.6, vol: 0.1 });
    tone({ freq: 494, type: "sine", dur: 0.6, vol: 0.09, delay: 0.15 });
    tone({ freq: 587, type: "sine", dur: 0.8, vol: 0.09, delay: 0.3 });
  },
  upgrade() {
    noise({ dur: 0.08, vol: 0.12, freq: 2600 });
    bell(659, 0.14, 1.2, 0.06);
  },
  bossSting() {
    bell(98, 0.3, 2.6);
    bell(147, 0.22, 2.2, 0.25);
    tone({ freq: 65, freqEnd: 49, type: "sawtooth", dur: 1.6, vol: 0.16, delay: 0.1 });
  },
  victory() {
    const notes = [392, 494, 587, 784, 988];
    notes.forEach((f, i) => bell(f, 0.16, 1.8, i * 0.16));
    tone({ freq: 196, type: "triangle", dur: 1.6, vol: 0.1, delay: 0.1 });
  },
  defeat() {
    bell(196, 0.24, 2.8);
    bell(185, 0.2, 2.8, 0.5);
    tone({ freq: 98, freqEnd: 65, type: "sine", dur: 2.2, vol: 0.14, delay: 0.2 });
  },
  turnStart() { tone({ freq: 587, freqEnd: 659, type: "triangle", dur: 0.09, vol: 0.07 }); },
  mapMove() { noise({ dur: 0.09, vol: 0.08, freq: 1100 }); tone({ freq: 440, type: "triangle", dur: 0.08, vol: 0.06 }); },
  eventChoice() { bell(440, 0.1, 1.0); },
  burn() { noise({ dur: 0.22, vol: 0.12, freq: 700, q: 0.5 }); tone({ freq: 300, freqEnd: 520, type: "sawtooth", dur: 0.14, vol: 0.05 }); },
  chill() { tone({ freq: 1560, freqEnd: 2090, type: "sine", dur: 0.16, vol: 0.07 }); noise({ dur: 0.12, vol: 0.05, freq: 4200 }); },
  poison() { tone({ freq: 420, freqEnd: 210, type: "sine", dur: 0.2, vol: 0.09 }); tone({ freq: 630, freqEnd: 315, type: "sine", dur: 0.16, vol: 0.06, delay: 0.07 }); },
  power() { bell(392, 0.13, 1.5); bell(587, 0.1, 1.5, 0.09); },
  draw() { noise({ dur: 0.06, vol: 0.05, freq: 3400, q: 0.5 }); },
  summon() { tone({ freq: 196, freqEnd: 392, type: "triangle", dur: 0.3, vol: 0.12 }); bell(294, 0.08, 1.0, 0.08); },
  eliteSting() { bell(165, 0.2, 1.8); tone({ freq: 82, freqEnd: 73, type: "sawtooth", dur: 0.9, vol: 0.1 }); },
  treasure() { sfx.gold(); bell(659, 0.14, 1.4, 0.1); },
};

/**
 * Ambient loop: a low tower drone, slow bell harmonics and filtered noise
 * like distant fire/water. Started on first user gesture; safe to call
 * repeatedly.
 */
export function startAmbient() {
  const ac = ensureCtx();
  if (!ac || !master || ambientNodes) return;
  try {
    const gain = ac.createGain();
    gain.gain.value = 0.05;
    gain.connect(master);
    const drone = ac.createOscillator();
    drone.type = "sine";
    drone.frequency.value = 73.4; // D2, the tower's resting note
    const drone2 = ac.createOscillator();
    drone2.type = "triangle";
    drone2.frequency.value = 110;
    const droneGain = ac.createGain();
    droneGain.gain.value = 0.5;
    drone.connect(gain);
    drone2.connect(droneGain).connect(gain);
    // Slow breathing LFO on the drone.
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ac.createGain();
    lfoGain.gain.value = 0.02;
    lfo.connect(lfoGain).connect(gain.gain);
    // Fire/water noise bed.
    const len = ac.sampleRate * 2;
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const noiseSrc = ac.createBufferSource();
    noiseSrc.buffer = buffer;
    noiseSrc.loop = true;
    const noiseFilter = ac.createBiquadFilter();
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = 420;
    const noiseGain = ac.createGain();
    noiseGain.gain.value = 0.35;
    noiseSrc.connect(noiseFilter).connect(noiseGain).connect(gain);
    drone.start(); drone2.start(); lfo.start(); noiseSrc.start();
    ambientNodes = { gain, drone, drone2, lfo, noiseSrc };
  } catch { /* ambient is optional */ }
}

export function stopAmbient() {
  if (!ambientNodes) return;
  try {
    for (const n of [ambientNodes.drone, ambientNodes.drone2, ambientNodes.lfo, ambientNodes.noiseSrc]) {
      try { n.stop(); } catch { /* already stopped */ }
    }
    ambientNodes.gain.disconnect();
  } catch { /* ignore */ }
  ambientNodes = null;
}

/** Call from any user gesture so browsers allow audio to start. */
export function unlockAudio() {
  ensureCtx();
  startAmbient();
}

// ------------------------------------------------------- procedural music
// A sparse bell-and-drone score that follows the climb: warm and low in the
// Smouldering Floors, cold and spacious in the Drowned Galleries, high and
// strange in the Belfry of Ash. Notes are scheduled a bar at a time from a
// pentatonic pool per act, with rests left in on purpose — the tower is
// mostly silence, punctuated.
const MOODS = {
  title: { root: 146.83, scale: [1, 1.189, 1.335, 1.498, 1.782, 2], tempo: 2400, vol: 0.05 },
  1: { root: 146.83, scale: [1, 1.122, 1.335, 1.498, 1.782, 2], tempo: 2100, vol: 0.055 },
  2: { root: 130.81, scale: [1, 1.189, 1.335, 1.587, 1.782, 2.378], tempo: 2600, vol: 0.05 },
  3: { root: 174.61, scale: [1, 1.122, 1.26, 1.498, 1.682, 2.245], tempo: 1900, vol: 0.055 },
  boss: { root: 98, scale: [1, 1.059, 1.26, 1.414, 1.587, 2], tempo: 1500, vol: 0.07 },
};

let musicTimer = null;
let musicMood = "title";
let musicStep = 0;

function scheduleBar() {
  const mood = MOODS[musicMood] || MOODS.title;
  if (!ctx || muted) return;
  // A slow walking pattern through the scale with occasional leaps and rests.
  const pattern = [0, 2, 1, 3, 2, 4, 3, 1];
  const idx = pattern[musicStep % pattern.length];
  musicStep += 1;
  if (Math.random() < 0.22) return; // rest — let the drone breathe
  const octave = Math.random() < 0.18 ? 2 : 1;
  const freq = mood.root * mood.scale[idx % mood.scale.length] * octave;
  bell(freq, mood.vol, 2.6);
  if (Math.random() < 0.3) {
    // A soft answering note a fifth below, half a bar later.
    bell(mood.root * 0.75, mood.vol * 0.6, 3.0, mood.tempo / 2000);
  }
  if (musicMood === "boss" && musicStep % 4 === 0) {
    tone({ freq: mood.root / 2, freqEnd: mood.root / 2 * 0.94, type: "sawtooth", dur: 1.1, vol: 0.05 });
  }
}

export function setMusicMood(mood) {
  if (!MOODS[mood] || mood === musicMood) {
    if (mood === musicMood && musicTimer) return;
    if (!MOODS[mood]) return;
  }
  musicMood = mood;
  musicStep = 0;
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  startMusic();
}

export function startMusic() {
  const ac = ensureCtx();
  if (!ac || musicTimer) return;
  const mood = MOODS[musicMood] || MOODS.title;
  scheduleBar();
  musicTimer = setInterval(scheduleBar, mood.tempo);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}

export function currentMood() { return musicMood; }
