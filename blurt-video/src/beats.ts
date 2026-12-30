import { random } from "remotion";

export const LINE_1 = "Still typing everything";
export const LINE_2 = "by hand?";

/** Uneven keystrokes read as a person typing rather than a machine. */
const keyTimes = (text: string, start: number, pace: number) => {
  let t = start;
  return text.split("").map((ch, i) => {
    t += pace * (0.6 + random(`${text}-${i}`) * 0.8) + (ch === " " ? 2 : 0);
    return t;
  });
};
export const T1 = keyTimes(LINE_1, 22, 4.4);
export const T2 = keyTimes(LINE_2, 164, 6);

/** Scene 3: the frame recording starts. The key goes down just before. */
export const HOLD_KEY_AT = 135;
export const KEY_PRESS_LEAD = 6;

/** Per-card beats of the scene 5 montage, in frames from the start of each card. */
export const MONTAGE = {
  length: 140,
  click: 8,
  listen: 14,
  process: 58,
  done: 80,
} as const;

/** Beats of scene 4, in scene-local frames. */
export const CLEANUP = {
  words: 44,
  perWord: 14,
  process: 206,
  strike: 226,
  morph: 268,
  done: 290,
} as const;

/** Scene 6. */
export const PRICE_REVEAL = 62;
/** Scene 7: frame the checkmark starts drawing. */
export const CHECK_AT = 88;
/** Scene 8. */
export const OUTRO = { beats: [4, 58, 112], lockup: 180 } as const;
