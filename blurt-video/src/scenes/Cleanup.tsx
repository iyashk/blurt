import { useEffect, useState } from "react";
import { AbsoluteFill, useCurrentFrame, useDelayRender } from "remotion";
import { Caption } from "../components/Kinetic";
import { SceneShell } from "../components/SceneShell";
import {
  C,
  EASE_IN_OUT,
  FONT,
  fontsReady,
  lerp,
  pop,
  SCENES,
  SHADOW,
  tween,
} from "../theme";
import { CLEANUP } from "../beats";

type Word = { raw: string; line: number; final?: string };
const WORDS: Word[] = [
  { raw: "um", line: 0 },
  { raw: "so", line: 0 },
  { raw: "like", line: 0 },
  { raw: "let's", line: 0, final: "Let's" },
  { raw: "meet", line: 0, final: "meet" },
  { raw: "Thursday...", line: 1 },
  { raw: "actually", line: 1 },
  { raw: "Friday", line: 1, final: "Friday" },
  { raw: "at", line: 1, final: "at" },
  { raw: "3", line: 1, final: "3." },
];
const RAW_SIZE = 72;
const FINAL_SIZE = 104;
const CARD = { w: 1320, h: 430 };
const LINE_GAP = 104;

/** Centred x offsets for a row of words, measured with the real font. */
const measureRow = (words: string[], size: number) => {
  const ctx = document.createElement("canvas").getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  ctx.font = `600 ${size}px ${FONT.sans}`;
  ctx.letterSpacing = `${-0.03 * size}px`;
  const space = size * 0.24;
  const widths = words.map((w) => ctx.measureText(w).width);
  const total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
  let x = -total / 2;
  return widths.map((w) => {
    const at = x;
    x += w + space;
    return at;
  });
};

type Layout = { rawX: number[]; finalX: (number | null)[] };
const computeLayout = (): Layout => {
  const rawX = [0, 1].flatMap((line) =>
    measureRow(
      WORDS.filter((w) => w.line === line).map((w) => w.raw),
      RAW_SIZE,
    ),
  );
  const row = measureRow(
    WORDS.flatMap((w) => (w.final ? [w.final] : [])),
    FINAL_SIZE,
  );
  let n = 0;
  return { rawX, finalX: WORDS.map((w) => (w.final ? row[n++] : null)) };
};

const useLayout = () => {
  const [layout, setLayout] = useState<Layout | null>(null);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Measuring transcript"));
  useEffect(() => {
    fontsReady()
      .then(() => {
        setLayout(computeLayout());
        continueRender(handle);
      })
      .catch(cancelRender);
  }, [handle, continueRender, cancelRender]);
  return layout;
};

const Brackets: React.FC<{ inset: number; glow: number }> = ({
  inset,
  glow,
}) => (
  <>
    {[
      { top: inset, left: inset, r: 0 },
      { top: inset, right: inset, r: 90 },
      { bottom: inset, right: inset, r: 180 },
      { bottom: inset, left: inset, r: 270 },
    ].map(({ r, ...pos }) => (
      <svg
        key={r}
        width={64}
        height={64}
        style={{
          position: "absolute",
          ...pos,
          rotate: `${r}deg`,
          overflow: "visible",
          filter: `drop-shadow(0 0 ${8 + glow * 14}px ${C.em(0.8)})`,
        }}
      >
        <path
          d="M2 62 V14 Q2 2 14 2 H62"
          fill="none"
          stroke={C.emerald}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </svg>
    ))}
  </>
);

const Transcript: React.FC<{ frame: number; layout: Layout }> = ({
  frame,
  layout,
}) => {
  let dropped = 0;
  return WORDS.map((w, i) => {
    const said = pop(frame, CLEANUP.words + i * CLEANUP.perWord);
    const rawY = (w.line - 0.5) * LINE_GAP;
    const finalX = layout.finalX[i];
    const base: React.CSSProperties = {
      position: "absolute",
      left: CARD.w / 2,
      top: CARD.h / 2,
      fontFamily: FONT.sans,
      fontWeight: 600,
      letterSpacing: "-0.03em",
      lineHeight: 1,
      whiteSpace: "nowrap",
      transformOrigin: "0 50%",
    };

    if (finalX === null || !w.final) {
      const n = dropped++;
      const strike = tween(
        frame,
        CLEANUP.strike + n * 5,
        CLEANUP.strike + n * 5 + 16,
      );
      const gone = tween(
        frame,
        CLEANUP.morph + n * 2,
        CLEANUP.morph + n * 2 + 18,
      );
      return (
        <div
          key={i}
          style={{
            ...base,
            fontSize: RAW_SIZE,
            color: strike > 0.3 ? C.muted : C.text,
            opacity: said * (1 - gone),
            filter: gone > 0.01 ? `blur(${gone * 10}px)` : undefined,
            transform: `translate(${layout.rawX[i]}px, calc(-50% + ${rawY + (1 - said) * 22 + gone * 26}px))`,
          }}
        >
          {w.raw}
          <div
            style={{
              position: "absolute",
              left: -4,
              right: -4,
              top: "56%",
              height: 6,
              borderRadius: 3,
              backgroundColor: C.emerald,
              boxShadow: `0 0 16px ${C.em(0.7)}`,
              transformOrigin: "0 50%",
              scale: `${strike} 1`,
              opacity: strike > 0 ? 1 : 0,
            }}
          />
        </div>
      );
    }

    const m = tween(
      frame,
      CLEANUP.morph + 6 + i,
      CLEANUP.morph + 44 + i,
      0,
      1,
      EASE_IN_OUT,
    );
    const x = lerp(layout.rawX[i], finalX, m);
    const y = lerp(rawY, 0, m) + (1 - said) * 22;
    const same = w.raw === w.final;
    return [
      { text: w.raw, o: same ? 1 : m < 0.5 ? 1 : 0 },
      ...(same ? [] : [{ text: w.final, o: m < 0.5 ? 0 : 1 }]),
    ].map((v) => (
      <div
        key={`${i}-${v.text}`}
        style={{
          ...base,
          fontSize: FINAL_SIZE,
          color: C.text,
          opacity: said * v.o,
          transform: `translate(${x}px, calc(-50% + ${y}px)) scale(${lerp(RAW_SIZE / FINAL_SIZE, 1, m)})`,
        }}
      >
        {v.text}
      </div>
    ));
  });
};

export const Cleanup: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.cleanup;
  const layout = useLayout();
  const enter = pop(frame, 6);
  const camera = tween(frame, 0, duration, 0, 1, EASE_IN_OUT);
  const scan = tween(
    frame,
    CLEANUP.process,
    CLEANUP.morph + 10,
    0,
    1,
    EASE_IN_OUT,
  );
  const scanning = scan > 0 && scan < 1 ? Math.sin(scan * Math.PI) : 0;
  const lock = pop(frame, CLEANUP.done + 6);
  const flash = lock * (1 - tween(frame, CLEANUP.done + 20, CLEANUP.done + 90));

  return (
    <SceneShell duration={duration} enter="whip-y" exit="whip-x">
      <Caption text="It cleans up every word" at={16} />
      <AbsoluteFill
        style={{
          perspective: 1200,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            width: CARD.w,
            height: CARD.h,
            borderRadius: 32,
            backgroundColor: C.card,
            boxShadow: `0 0 0 1px ${C.hairline}, 0 0 ${150 * flash}px ${C.em(0.4 * flash)}, ${SHADOW}`,
            transform: `translateY(${-10 + Math.sin(frame / 50) * 5}px) scale(${lerp(0.92, 1.03, camera)}) rotateX(${lerp(12, 3, camera)}deg) rotateY(${lerp(-13, 5, camera)}deg)`,
          }}
        >
          {layout ? <Transcript frame={frame} layout={layout} /> : null}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: scan * (CARD.h - 4),
              height: 3,
              opacity: scanning,
              background: `linear-gradient(90deg, transparent, ${C.emerald} 20%, ${C.emerald} 80%, transparent)`,
              boxShadow: `0 0 36px 4px ${C.em(0.55)}`,
            }}
          />
          <Brackets
            inset={lerp(70, -22, enter) + lock * 14}
            glow={scanning + flash}
          />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
