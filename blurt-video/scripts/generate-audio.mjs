// Synthesizes every sound in the video from scratch (no samples, nothing to license).
// Run: node scripts/generate-audio.mjs
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SR = 48000;
const OUT = fileURLToPath(new URL("../public/audio/", import.meta.url));
const TAU = Math.PI * 2;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

let seed = 7;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 31 - 1;
};
const buffer = (sec) =>
  [0, 1].map(() => new Float32Array(Math.round(sec * SR)));

/** Mix fn(t) into a stereo buffer. pan: -1..1 */
const add = (buf, start, len, fn, pan = 0) => {
  const s = Math.round(start * SR);
  const n = Math.min(Math.round(len * SR), buf[0].length - s);
  const l = Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
  const r = Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
  for (let i = 0; i < n; i++) {
    const v = fn(i / SR);
    buf[0][s + i] += v * l;
    buf[1][s + i] += v * r;
  }
};

/** State-variable filter; cutoff may be a function of time. */
const svf = (type, cutoff, q = 0.7) => {
  let low = 0;
  let band = 0;
  return (x, t) => {
    const fc = Math.min(
      typeof cutoff === "function" ? cutoff(t) : cutoff,
      9000,
    );
    const g = Math.tan((Math.PI * fc) / SR);
    const k = 1 / q;
    const v1 = (band + g * (x - low)) / (1 + g * (g + k));
    const v2 = low + g * v1;
    band = 2 * v1 - band;
    low = 2 * v2 - low;
    return type === "low" ? v2 : type === "band" ? v1 : x - k * v1 - v2;
  };
};

/** Small Freeverb-style reverb, returned as a wet-only buffer. */
const reverb = (buf, feedback = 0.8) =>
  buf.map((ch, side) => {
    const out = new Float32Array(ch.length);
    for (const base of [1557, 1617, 1491, 1422, 1277, 1356]) {
      const d = new Float32Array(base + side * 23);
      let p = 0;
      let damp = 0;
      for (let i = 0; i < ch.length; i++) {
        const y = d[p];
        damp = y * 0.65 + damp * 0.35;
        d[p] = ch[i] + damp * feedback;
        p = (p + 1) % d.length;
        out[i] += y / 6;
      }
    }
    for (const base of [556, 441, 341]) {
      const d = new Float32Array(base + side * 23);
      let p = 0;
      for (let i = 0; i < out.length; i++) {
        const y = d[p];
        const x = out[i];
        out[i] = y - x;
        d[p] = x + y * 0.5;
        p = (p + 1) % d.length;
      }
    }
    return out;
  });
const mixIn = (a, b, g) =>
  a.forEach((ch, c) => ch.forEach((_, i) => (ch[i] += b[c][i] * g)));

const save = (name, buf, peak, drive = 1) => {
  let max = 0;
  for (const ch of buf)
    for (let i = 0; i < ch.length; i++) {
      ch[i] = Math.tanh(ch[i] * drive);
      max = Math.max(max, Math.abs(ch[i]));
    }
  const n = buf[0].length;
  const out = Buffer.alloc(44 + n * 4);
  out.write("RIFF", 0);
  out.writeUInt32LE(36 + n * 4, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(2, 22);
  out.writeUInt32LE(SR, 24);
  out.writeUInt32LE(SR * 4, 28);
  out.writeUInt16LE(4, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(n * 4, 40);
  const fade = Math.min(n, SR * 0.01);
  for (let i = 0; i < n; i++)
    for (const c of [0, 1])
      out.writeInt16LE(
        Math.round(
          (buf[c][i] / max) * peak * Math.min(1, (n - i) / fade) * 32767,
        ),
        44 + i * 4 + c * 2,
      );
  writeFileSync(`${OUT}${name}.wav`, out);
};

// ---------------------------------------------------------------- music
// 120 BPM: every scene boundary (5, 8, 15, 23, 30, 36, 39s) falls on a beat.
const BEAT = 0.5;
const Am = [57, 60, 64, 71];
const F = [53, 60, 64, 69];
const Cmaj = [55, 60, 64, 71];
const G = [55, 59, 62, 69];
const CHORDS = [
  [0, Am, 45],
  [5, F, 41],
  [8, Am, 45],
  [10, F, 41],
  [12, Cmaj, 48],
  [14, G, 43],
  [15, Am, 45],
  [17, F, 41],
  [19, Cmaj, 48],
  [21, G, 43],
  [23, Am, 45],
  [25, F, 41],
  [27, Cmaj, 48],
  [29, G, 43],
  [30, F, 41],
  [32, G, 43],
  [34, Am, 45],
  [36, F, 41],
  [39, Am, 45],
  [40, F, 41],
  [41, G, 43],
  [42, Cmaj, 36],
].map(([at, notes, bass], i, all) => ({
  at,
  notes,
  bass,
  end: all[i + 1]?.[0] ?? 45,
}));

const TOTAL = 45;
const tonal = buffer(TOTAL); // ducked by the kick
const wet = buffer(TOTAL); // reverb send
const drums = buffer(TOTAL);

for (const { at, end, notes, bass } of CHORDS) {
  const len = end - at;
  const open = at < 5 ? 500 : at < 23 ? 1000 : at < 36 ? 1500 : 1200;
  notes.forEach((n, i) => {
    for (const cents of [-7, 6]) {
      const f = midi(n) * 2 ** (cents / 1200);
      const lp = svf("low", open);
      let phase = Math.abs(noise());
      const voice = (t) => {
        phase = (phase + f / SR) % 1;
        const env =
          Math.min(1, t / (at === 0 ? 2 : 0.08)) *
          Math.min(1, Math.max(0, len + 0.25 - t) / 0.35) *
          (at === 42 ? Math.exp(-t * 0.7) : 1);
        return lp(phase * 2 - 1, t) * env * 0.045;
      };
      add(tonal, at, len + 0.25, voice, (i - 1.5) * 0.3 + cents * 0.05);
    }
  });
  if (at >= 5) {
    const f = midi(bass);
    const step = at >= 8 && at < 36 ? BEAT / 2 : len;
    for (let t0 = 0; t0 < len - 0.01; t0 += step)
      add(tonal, at + t0, step, (t) => {
        const env = Math.min(1, t / 0.006) * Math.min(1, (step - t) / 0.03);
        const decay = step < 1 ? Math.exp(-t * 4) : Math.exp(-t * 0.8);
        return (
          (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t)) *
          env *
          decay *
          0.24
        );
      });
  }
}

// Plucked arpeggio with a dotted-eighth echo.
const chordAt = (t) => CHORDS.findLast((c) => c.at <= t + 1e-6);
const pluck = (at, note, gain, pan) => {
  const f = midi(note);
  const voice = (t) =>
    (Math.sin(
      TAU * f * t + 1.6 * Math.exp(-t * 18) * Math.sin(TAU * 2 * f * t),
    ) +
      0.25 * Math.sin(TAU * 2 * f * t) * Math.exp(-t * 8)) *
    Math.min(1, t / 0.003) *
    Math.exp(-t * 7) *
    gain;
  add(tonal, at, 0.8, voice, pan);
  add(wet, at, 0.8, voice, pan);
  [0.375, 0.75].forEach((d, i) => {
    if (at + d < TOTAL - 1)
      add(tonal, at + d, 0.6, (t) => (voice(t) * 0.35) / (i + 1), -pan);
  });
};
const PATTERN = [0, 2, 1, 3, 2, 1, 3, 2];
for (let i = 0; i < 42 / 0.25; i++) {
  const t = i * 0.25;
  if (t < 5 && i % 4) continue; // sparse while the problem is being typed
  if (t >= 36 && t < 39 && i % 2) continue;
  const c = chordAt(t);
  const lift = t >= 23 && t < 36 ? 24 : 12;
  const gain = t < 5 ? 0.06 : t < 23 ? 0.085 : t < 36 ? 0.1 : 0.09;
  pluck(t, c.notes[PATTERN[i % 8]] + lift, gain, i % 2 ? 0.45 : -0.45);
}
[60, 64, 67, 72, 76].forEach((n, i) =>
  pluck(42 + i * 0.07, n + 12, 0.11, (i - 2) * 0.25),
);

const kicks = [];
for (let t = 8; t < 36; t += BEAT) kicks.push(t);
kicks.push(5, 39, 40, 41, 42);
for (const at of kicks)
  add(drums, at, 0.35, (t) => {
    const phase = 48 * t + (110 / 32) * (1 - Math.exp(-t * 32));
    return (
      Math.sin(TAU * phase) * Math.exp(-t * 11) * 0.5 +
      noise() * Math.exp(-t * 400) * 0.08
    );
  });
for (let t = 15; t < 36; t += BEAT / 2) {
  const off = Math.round(t / 0.25) % 2 === 1;
  const hp = svf("high", 7500);
  add(
    drums,
    t,
    0.12,
    (s) =>
      hp(noise(), s) * Math.exp(-s * (off ? 38 : 80)) * (off ? 0.1 : 0.045),
    0.2,
  );
}
for (let t = 23.5; t < 36; t += 1) {
  const bp = svf("band", 1700, 1.2);
  const clap = (s) =>
    bp(noise(), s) *
    Math.exp(-s * 20) *
    (s < 0.024 ? 0.5 + 0.5 * Math.cos(s * TAU * 85) : 1) *
    0.22;
  add(drums, t, 0.25, clap);
  add(wet, t, 0.02, (s) => noise() * 0.08 * Math.exp(-s * 90));
}
// Risers into the logo and the outro.
for (const [at, len] of [
  [3.5, 1.5],
  [37, 2],
]) {
  const bp = svf("band", (t) => 400 * 14 ** (t / len), 1.4);
  add(tonal, at, len, (t) => bp(noise(), t) * (t / len) ** 2.2 * 0.2);
}

mixIn(tonal, reverb(wet, 0.84), 0.55);
kicks.sort((a, b) => a - b);
let k = 0;
for (let i = 0; i < tonal[0].length; i++) {
  const t = i / SR;
  while (k + 1 < kicks.length && kicks[k + 1] <= t) k++;
  const since = t - kicks[k];
  const duck = since >= 0 ? 1 - 0.5 * Math.exp(-since * 9) : 1;
  const tail = t > 43.5 ? Math.max(0, 1 - (t - 43.5) / 1.5) ** 1.5 : 1;
  for (const c of [0, 1])
    tonal[c][i] = (tonal[c][i] * duck + drums[c][i]) * tail;
}
save("music", tonal, 0.8, 1.3);

// ---------------------------------------------------------------- effects
const fx = (name, sec, peak, build, room = 0) => {
  const b = buffer(sec);
  build(b);
  if (room) mixIn(b, reverb(b, 0.78), room);
  save(name, b, peak);
};
const burst = (b, at, freq, q, decay, gain) => {
  const bp = svf("band", freq, q);
  add(b, at, 0.12, (t) => bp(noise(), t) * Math.exp(-t * decay) * gain);
};

// Keyboard ticks, three variants so typing does not machine-gun.
[2600, 3100, 2250].forEach((f, i) =>
  fx(`key-${i + 1}`, 0.12, 0.6, (b) => {
    burst(b, 0, f, 1.5, 220, 1);
    burst(b, 0.004, 380 + i * 40, 2, 90, 0.8);
  }),
);
// The big Right Option key.
fx(
  "press",
  0.3,
  0.85,
  (b) => {
    burst(b, 0, 2100, 1.4, 160, 0.9);
    burst(b, 0.012, 900, 2, 90, 0.9);
    add(
      b,
      0.01,
      0.25,
      (t) =>
        Math.sin(TAU * (95 * t + 1.2 * (1 - Math.exp(-t * 40)))) *
        Math.exp(-t * 26) *
        0.7,
    );
  },
  0.12,
);
fx("click", 0.1, 0.6, (b) => {
  burst(b, 0, 3400, 2, 320, 1);
  burst(b, 0.028, 2500, 2, 320, 0.6);
});
// Whoosh peaks at 0.2s, so cues start 12 frames before the cut.
fx(
  "whoosh",
  0.75,
  0.8,
  (b) => {
    for (const pan of [-1, 1]) {
      const env = (t) => (t < 0.2 ? (t / 0.2) ** 2 : Math.exp(-(t - 0.2) * 8));
      const bp = svf("band", (t) => 350 + 2600 * env(t), 0.9);
      add(b, 0, 0.75, (t) => bp(noise(), t) * env(t), pan * 0.8);
    }
  },
  0.15,
);
fx(
  "pop",
  0.3,
  0.7,
  (b) => {
    add(
      b,
      0,
      0.2,
      (t) =>
        Math.sin(TAU * (520 * t + 9 * (1 - Math.exp(-t * 60)))) *
        Math.min(1, t / 0.002) *
        Math.exp(-t * 28),
    );
  },
  0.2,
);
fx(
  "chime",
  1.8,
  0.7,
  (b) => {
    [
      [0, 76],
      [0.09, 79],
      [0.18, 84],
    ].forEach(([at, n], i) =>
      add(
        b,
        at,
        1.4,
        (t) =>
          (Math.sin(TAU * midi(n) * t) +
            0.2 * Math.sin(TAU * midi(n) * 2.76 * t) * Math.exp(-t * 9)) *
          Math.min(1, t / 0.003) *
          Math.exp(-t * 4.5) *
          0.5,
        (i - 1) * 0.3,
      ),
    );
  },
  0.4,
);
fx(
  "impact",
  1.6,
  0.85,
  (b) => {
    add(
      b,
      0,
      1.4,
      (t) =>
        Math.sin(TAU * (42 * t + 2.2 * (1 - Math.exp(-t * 22)))) *
        Math.exp(-t * 4),
    );
    burst(b, 0, 1200, 0.6, 45, 0.35);
  },
  0.3,
);
