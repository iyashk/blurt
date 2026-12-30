import { loadFont as loadGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";
import { Easing, interpolate, spring } from "remotion";

const grotesk = loadGrotesk("normal", {
  weights: ["500", "600", "700"],
  subsets: ["latin"],
});
const mono = loadMono("normal", {
  weights: ["500", "600"],
  subsets: ["latin"],
});

export const fontsReady = () =>
  Promise.all([grotesk.waitUntilDone(), mono.waitUntilDone()]);

export const FONT = { sans: grotesk.fontFamily, mono: mono.fontFamily };

export const C = {
  bg: "#07080A",
  card: "#0E1015",
  raised: "#161A22",
  hairline: "rgba(255,255,255,0.08)",
  text: "#F8FAFC",
  muted: "#8B9099",
  faint: "#4A4F58",
  emerald: "#10B981",
  em: (a: number) => `rgba(16,185,129,${a})`,
  white: (a: number) => `rgba(255,255,255,${a})`,
};

export const SHADOW =
  "0 50px 120px rgba(0,0,0,0.6), 0 12px 32px rgba(0,0,0,0.4)";

export const FPS = 60;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** Absolute start frame and length of each scene (2700 frames = 45s @ 60fps). */
export const SCENES = {
  problem: { from: 0, duration: 300 },
  logo: { from: 300, duration: 180 },
  hold: { from: 480, duration: 420 },
  cleanup: { from: 900, duration: 480 },
  everywhere: { from: 1380, duration: 420 },
  pricing: { from: 1800, duration: 360 },
  confirm: { from: 2160, duration: 180 },
  outro: { from: 2340, duration: 360 },
} as const;
export const TOTAL_FRAMES = 2700;

/** Transitions straddle each boundary: scenes leave over the 8 frames either side. */
export const OVERLAP = 8;

export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IN = Easing.bezier(0.64, 0, 0.78, 0);
export const EASE_IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

/** Clamped tween. */
export const tween = (
  frame: number,
  start: number,
  end: number,
  from = 0,
  to = 1,
  easing: (n: number) => number = EASE,
) =>
  interpolate(frame, [start, end], [from, to], {
    easing,
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

/** House spring: crisp and fully damped. */
export const pop = (frame: number, delay = 0) =>
  spring({
    frame: frame - delay,
    fps: FPS,
    config: { damping: 200, stiffness: 180 },
  });

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
