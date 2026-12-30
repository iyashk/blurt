import { useCurrentFrame } from "remotion";
import { C, FONT, FPS, lerp, pop } from "../theme";

/**
 * Blurt's floating pill, using the same proportions as PillView in
 * Sources/Blurt/Pill.swift (points, multiplied by `k`). Collapsed, the capsule
 * hugs the dot symmetrically: 5 + 12 + 5.
 */
export type PillMode =
  | "idle"
  | "listening"
  | "cleaning"
  | "installing"
  | "done"
  | "ring";
export type PillState = { at: number; mode: PillMode };

const GEOMETRY: Record<PillMode, { w: number; h: number; pad: number }> = {
  idle: { w: 22, h: 22, pad: 5 },
  done: { w: 22, h: 22, pad: 5 },
  ring: { w: 56, h: 56, pad: 22 },
  listening: { w: 192, h: 40, pad: 16 },
  cleaning: { w: 115, h: 40, pad: 16 },
  installing: { w: 119, h: 40, pad: 16 },
};
const CONTENT_X = 39;
const BARS = 16;

/** Speech-shaped microphone level, 0..1. */
const micLevel = (t: number) => {
  const syllables = Math.abs(Math.sin(t * 7.3) * Math.sin(t * 2.9 + 0.8));
  const phrase = 0.62 + 0.38 * Math.sin(t * 1.7 + 0.4);
  return Math.min(1, 0.45 + syllables * phrase * 0.95);
};

const Waveform: React.FC<{ t: number; k: number }> = ({ t, k }) => (
  <div
    style={{
      width: 96 * k,
      height: 24 * k,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 3 * k,
    }}
  >
    {new Array(BARS).fill(0).map((_, i) => {
      const f = i / (BARS - 1);
      const envelope = Math.pow(Math.sin(Math.PI * (f * 0.9 + 0.05)), 0.9);
      const wobble = 0.35 + 0.65 * Math.abs(Math.sin(t * 6.5 + i * 1.7));
      return (
        <div
          key={i}
          style={{
            width: 3 * k,
            height: (3 + micLevel(t) * envelope * wobble * 21) * k,
            borderRadius: 2 * k,
            backgroundColor: C.white(0.55 + 0.4 * envelope),
          }}
        />
      );
    })}
  </div>
);

const Shimmer: React.FC<{ text: string; t: number; k: number }> = ({
  text,
  t,
  k,
}) => {
  const phase = ((t / 0.9) % 1) * 220 - 60;
  return (
    <span
      style={{
        fontFamily: FONT.sans,
        fontWeight: 600,
        fontSize: 12.5 * k,
        backgroundImage: `linear-gradient(100deg, ${C.muted} ${phase - 35}%, ${C.text} ${phase}%, ${C.muted} ${phase + 35}%)`,
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        color: "transparent",
      }}
    >
      {text}
    </span>
  );
};

const Content: React.FC<{ mode: PillMode; t: number; k: number }> = ({
  mode,
  t,
  k,
}) => {
  if (mode === "cleaning") return <Shimmer text="Cleaning..." t={t} k={k} />;
  if (mode === "installing")
    return <Shimmer text="Installing..." t={t} k={k} />;
  if (mode !== "listening") return null;
  const s = Math.floor(t);
  return (
    <>
      <Waveform t={t} k={k} />
      <span
        style={{
          marginLeft: 11 * k,
          fontFamily: FONT.mono,
          fontWeight: 500,
          fontSize: 12.5 * k,
          color: C.white(0.88),
        }}
      >
        {`${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`}
      </span>
    </>
  );
};

const Glyph: React.FC<{ mode: PillMode; t: number; p: number; k: number }> = ({
  mode,
  t,
  p,
  k,
}) => {
  if (mode === "ring") return null;
  if (mode === "done") {
    return (
      <svg viewBox="0 0 12 12" width={12 * k} height={12 * k}>
        <path
          d="M2.2 6.6 L4.9 9.2 L9.8 3.2"
          fill="none"
          stroke={C.emerald}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - p}
        />
      </svg>
    );
  }
  const breath = mode === "listening" ? 0.5 + 0.5 * Math.sin(t * 5) : 0;
  const pulse = (t * 1.1) % 1;
  const busy = mode === "cleaning" || mode === "installing";
  return (
    <svg
      viewBox="0 0 12 12"
      width={12 * k}
      height={12 * k}
      style={{ overflow: "visible" }}
    >
      {mode === "listening" ? (
        <circle
          cx={6}
          cy={6}
          r={6 * (1 + 0.25 * breath)}
          fill={C.em(0.18 + 0.14 * breath)}
        />
      ) : null}
      {busy ? (
        <circle
          cx={6}
          cy={6}
          r={3 + 4 * pulse}
          fill="none"
          stroke={C.em(0.7 * (1 - pulse))}
          strokeWidth={1.4}
        />
      ) : null}
      <circle cx={6} cy={6} r={busy ? 3 : 4} fill={C.emerald} />
    </svg>
  );
};

export const Pill: React.FC<{ states: PillState[]; k?: number }> = ({
  states,
  k = 2.3,
}) => {
  const frame = useCurrentFrame();
  let i = 0;
  while (i + 1 < states.length && frame >= states[i + 1].at) i++;
  const cur = states[i];
  const prev = states[Math.max(0, i - 1)];
  const p = i === 0 ? 1 : pop(frame, cur.at);
  const a = GEOMETRY[prev.mode];
  const b = GEOMETRY[cur.mode];
  const w = lerp(a.w, b.w, p) * k;
  const h = lerp(a.h, b.h, p) * k;
  const pad = lerp(a.pad, b.pad, p) * k;
  const live = lerp(
    prev.mode === "listening" ? 1 : 0,
    cur.mode === "listening" ? 1 : 0,
    p,
  );

  const layers = [
    { s: prev, opacity: i === 0 ? 0 : Math.max(0, 1 - p * 2.5) },
    { s: cur, opacity: i === 0 ? 1 : Math.max(0, Math.min(1, p * 2 - 0.7)) },
  ];

  return (
    <div
      style={{
        width: w,
        height: h,
        borderRadius: h / 2,
        position: "relative",
        overflow: "hidden",
        backgroundColor: "#0A0B0E",
        boxShadow: `inset 0 0 0 1.5px ${C.white(0.1)}, inset 0 0 0 1.5px ${C.em(0.45 * live)}, 0 14px 44px rgba(0,0,0,0.6), 0 0 ${60 * live}px ${C.em(0.22 * live)}`,
      }}
    >
      {layers.map(({ s, opacity }, n) =>
        opacity > 0.001 ? (
          <div
            key={n}
            style={{
              position: "absolute",
              left: CONTENT_X * k,
              top: 0,
              height: h,
              display: "flex",
              alignItems: "center",
              whiteSpace: "nowrap",
              opacity,
            }}
          >
            <Content mode={s.mode} t={Math.max(0, frame - s.at) / FPS} k={k} />
          </div>
        ) : null,
      )}
      <div
        style={{
          position: "absolute",
          left: pad,
          top: (h - 12 * k) / 2,
          width: 12 * k,
          height: 12 * k,
        }}
      >
        <Glyph
          mode={cur.mode}
          t={Math.max(0, frame - cur.at) / FPS}
          p={p}
          k={k}
        />
      </div>
    </div>
  );
};
