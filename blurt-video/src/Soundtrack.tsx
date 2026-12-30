import { Audio } from "@remotion/media";
import { staticFile } from "remotion";
import {
  CHECK_AT,
  CLEANUP,
  HOLD_KEY_AT,
  KEY_PRESS_LEAD,
  MONTAGE,
  OUTRO,
  PRICE_REVEAL,
  T1,
  T2,
} from "./beats";
import { SCENES as S } from "./theme";

type Cue = { sound: string; at: number; volume: number };

/** The whoosh peaks 0.2s in, so start it early to land on the cut. */
const WHOOSH_LEAD = 12;

const montage = [0, 1, 2].map((i) => S.everywhere.from + i * MONTAGE.length);

/** Every effect is derived from the same constants that drive the animation. */
const CUES: Cue[] = [
  ...[...T1, ...T2].map((t, i) => ({
    sound: `key-${((i * 2) % 3) + 1}`,
    at: Math.ceil(t),
    volume: 0.3 + (i % 4) * 0.04,
  })),
  ...[S.logo, S.cleanup, S.everywhere].map((s) => ({
    sound: "whoosh",
    at: s.from - WHOOSH_LEAD,
    volume: 0.5,
  })),
  ...[S.hold, S.pricing, S.outro].map((s) => ({
    sound: "whoosh",
    at: s.from - WHOOSH_LEAD,
    volume: 0.32,
  })),
  { sound: "impact", at: S.logo.from + 4, volume: 0.4 },
  {
    sound: "press",
    at: S.hold.from + HOLD_KEY_AT - KEY_PRESS_LEAD,
    volume: 0.5,
  },
  { sound: "click", at: S.cleanup.from + CLEANUP.process, volume: 0.4 },
  { sound: "pop", at: S.cleanup.from + CLEANUP.done, volume: 0.3 },
  ...montage.flatMap((from) => [
    { sound: "click", at: from + MONTAGE.click, volume: 0.5 },
    { sound: "pop", at: from + MONTAGE.done, volume: 0.3 },
  ]),
  { sound: "pop", at: S.pricing.from + PRICE_REVEAL, volume: 0.3 },
  { sound: "chime", at: S.confirm.from + CHECK_AT, volume: 0.42 },
  ...OUTRO.beats.map((b) => ({
    sound: "press",
    at: S.outro.from + b,
    volume: 0.28,
  })),
  { sound: "impact", at: S.outro.from + OUTRO.lockup, volume: 0.4 },
];

export const Soundtrack: React.FC = () => (
  <>
    <Audio name="Music" src={staticFile("audio/music.wav")} volume={0.78} />
    {CUES.map(({ sound, at, volume }) => (
      <Audio
        key={`${sound}-${at}`}
        name={`${sound} @${at}`}
        from={at}
        src={staticFile(`audio/${sound}.wav`)}
        volume={volume}
      />
    ))}
  </>
);
