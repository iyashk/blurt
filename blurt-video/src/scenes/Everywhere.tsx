import { Mic, MousePointer2 } from "lucide-react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Kinetic";
import { SceneShell } from "../components/SceneShell";
import { Caret, Window } from "../components/Window";
import { C, EASE_IN_OUT, FONT, pop, SCENES, tween } from "../theme";
import { MONTAGE as M } from "../beats";

const W = 1000;
const H = 540;
const GAP = 1240;

/** Pasted text lands all at once, with a brief emerald wash. */
const Paste: React.FC<{
  t: number;
  children: React.ReactNode;
  delay?: number;
}> = ({ t, children, delay = 0 }) => {
  const p = pop(t, M.done + delay);
  const wash = p * (1 - tween(t, M.done + delay + 8, M.done + delay + 40));
  return (
    <div
      style={{
        opacity: p,
        translate: `0 ${(1 - p) * 20}px`,
        borderRadius: 12,
        margin: "0 -16px",
        padding: "4px 16px",
        backgroundColor: C.em(0.2 * wash),
      }}
    >
      {children}
    </div>
  );
};

const Spoken: React.FC<{ t: number; text: string }> = ({ t, text }) => {
  const words = text.split(" ");
  const live = t >= M.listen && t < M.process;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        height: 88,
        borderTop: `1px solid ${C.hairline}`,
        display: "flex",
        alignItems: "center",
        gap: 18,
        padding: "0 40px",
        fontFamily: FONT.mono,
        fontWeight: 500,
        fontSize: 29,
        letterSpacing: "-0.02em",
        color: C.muted,
      }}
    >
      <Mic size={32} color={live ? C.emerald : C.faint} />
      <div style={{ whiteSpace: "pre" }}>
        {words.map((w, i) => (
          <span
            key={i}
            style={{
              opacity: tween(
                t,
                M.listen + 4 + (i * 32) / words.length,
                M.listen + 12 + (i * 32) / words.length,
              ),
            }}
          >
            {`${i ? " " : "“"}${w}${i === words.length - 1 ? "”" : ""}`}
          </span>
        ))}
      </div>
    </div>
  );
};

const content: React.CSSProperties = {
  padding: "36px 48px",
  fontSize: 46,
  fontWeight: 500,
  letterSpacing: "-0.02em",
  lineHeight: 1.4,
};

const ListCard: React.FC<{ t: number }> = ({ t }) => (
  <Window title="Notes" width={W} height={H}>
    <div style={content}>
      <div style={{ fontWeight: 700, fontSize: 52, marginBottom: 14 }}>
        Groceries
      </div>
      {t < M.done ? <Caret frame={t + 60} height={52} width={4} /> : null}
      {["Eggs", "Milk"].map((item, i) => (
        <Paste key={item} t={t} delay={i * 5}>
          <span
            style={{
              color: C.emerald,
              fontFamily: FONT.mono,
              marginRight: 22,
            }}
          >
            {i + 1}.
          </span>
          {item}
        </Paste>
      ))}
    </div>
    <Spoken t={t} text="one eggs two milk" />
  </Window>
);

const LONG =
  "I just wanted to quickly follow up and see whether you might have had a chance to look over the draft that I sent on Monday.";
const SHORT = "Did you get a chance to review Monday's draft?";

const CommandCard: React.FC<{ t: number }> = ({ t }) => {
  const select = tween(t, 2, 16, 0, 1, EASE_IN_OUT);
  const swap = tween(t, M.done - 8, M.done);
  return (
    <Window title="Mail" width={W} height={H}>
      <div style={content}>
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            opacity: 1 - swap,
            filter: swap > 0 ? `blur(${swap * 10}px)` : undefined,
          }}
        >
          <span
            style={{
              backgroundImage: `linear-gradient(${C.em(0.3)}, ${C.em(0.3)})`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${select * 100}% 100%`,
            }}
          >
            {LONG}
          </span>
        </div>
        <Paste t={t}>{SHORT}</Paste>
      </div>
      <Spoken t={t} text="make this shorter" />
    </Window>
  );
};

const CodeCard: React.FC<{ t: number }> = ({ t }) => (
  <Window title="AI prompt" width={W} height={H}>
    <div style={{ ...content, fontSize: 52 }}>
      <div
        style={{
          fontFamily: FONT.mono,
          fontSize: 26,
          color: C.faint,
          marginBottom: 34,
        }}
      >
        ~/dev/blurt
      </div>
      {t < M.done ? <Caret frame={t + 60} height={56} width={4} /> : null}
      <Paste t={t}>
        Update{" "}
        <span
          style={{
            fontFamily: FONT.mono,
            fontSize: 47,
            color: C.emerald,
            backgroundColor: C.em(0.1),
            boxShadow: `inset 0 0 0 1px ${C.em(0.3)}`,
            borderRadius: 12,
            padding: "4px 14px",
          }}
        >
          `BlurtCore.swift`
        </span>
      </Paste>
    </div>
    <Spoken t={t} text="update blurt core dot swift" />
  </Window>
);

const CARDS = [
  { title: "Smart Lists", Card: ListCard },
  { title: "Command Mode", Card: CommandCard },
  { title: "Code Style", Card: CodeCard },
];

/** Pointer glides to each card just before the camera lands on it, then clicks. */
const Pointer: React.FC<{ frame: number }> = ({ frame }) => {
  // The scene outlives its last card by the transition overlap, so clamp.
  const index = Math.min(CARDS.length - 1, Math.floor(frame / M.length));
  const local = frame - index * M.length;
  const arrive = tween(frame, 0, M.click, 1, 0);
  const leave =
    index < 2
      ? tween(local, M.length - 22, M.length - 2, 0, 1, EASE_IN_OUT)
      : 0;
  const settle = index > 0 ? tween(local, 0, 26, 1, 0) : 0;
  const x = 1270 + arrive * 300 + leave * 330 + settle * 330;
  const y = 610 + arrive * 200 - Math.sin(leave * Math.PI) * 60;
  const press = Math.max(0, 1 - Math.abs(local - M.click) / 6);
  const ripple = tween(local, M.click, M.click + 26);
  return (
    <div style={{ position: "absolute", left: x, top: y }}>
      <div
        style={{
          position: "absolute",
          left: -50,
          top: -50,
          width: 100,
          height: 100,
          borderRadius: 50,
          border: `3px solid ${C.emerald}`,
          scale: String(ripple),
          opacity: ripple > 0 ? 1 - ripple : 0,
        }}
      />
      <MousePointer2
        size={62}
        fill={C.text}
        color={C.bg}
        strokeWidth={1.4}
        style={{
          position: "absolute",
          left: -10,
          top: -10,
          transformOrigin: "20% 20%",
          scale: String(1 - press * 0.18),
          filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.6))",
        }}
      />
    </div>
  );
};

export const Everywhere: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.everywhere;
  const position =
    tween(frame, M.length - 12, M.length + 20, 0, 1, EASE_IN_OUT) +
    tween(frame, 2 * M.length - 12, 2 * M.length + 20, 0, 1, EASE_IN_OUT);

  return (
    <SceneShell duration={duration} enter="whip-x" exit="zoom">
      {CARDS.map(({ title }, i) => (
        <Caption
          key={title}
          text={title}
          at={i * M.length + 4}
          out={i < 2 ? (i + 1) * M.length - 12 : undefined}
          size={96}
        />
      ))}
      <AbsoluteFill style={{ perspective: 1200 }}>
        {CARDS.map(({ title, Card }, i) => {
          const d = i - position;
          const away = Math.min(1, Math.abs(d));
          if (Math.abs(d) > 1.6) return null;
          const t = frame - i * M.length;
          return (
            <div
              key={title}
              style={{
                position: "absolute",
                left: (1920 - W) / 2,
                top: 268,
                zIndex: 10 - Math.round(away * 10),
                filter:
                  away > 0.01 ? `brightness(${1 - away * 0.6})` : undefined,
                transform: `translateX(${d * GAP}px) translateZ(${-away * 260}px) rotateX(5deg) rotateY(${-d * 26 + (i % 2 ? 7 : -7) * (1 - away) * (1 - tween(t, 0, M.length, 0, 0.6, (n) => n))}deg)`,
              }}
            >
              <Card t={t} />
            </div>
          );
        })}
      </AbsoluteFill>
      <Pointer frame={frame} />
    </SceneShell>
  );
};
