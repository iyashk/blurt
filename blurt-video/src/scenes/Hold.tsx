import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Keycap } from "../components/Keycap";
import { Caption } from "../components/Kinetic";
import { HOLD_KEY_AT, KEY_PRESS_LEAD } from "../beats";
import { SceneShell } from "../components/SceneShell";
import { Caret, Window } from "../components/Window";
import { C, EASE_IN_OUT, pop, SCENES, tween } from "../theme";

const MESSAGES = [
  { who: "Maya", time: "2:41 PM", text: "Launch notes look great." },
  { who: "Dev", time: "2:42 PM", text: "Can we do a quick sync this week?" },
  { who: "Maya", time: "2:42 PM", text: "Yes please. What day works for you?" },
];

const Chat: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ display: "flex", height: "100%" }}>
    <div
      style={{
        width: 250,
        borderRight: `1px solid ${C.hairline}`,
        padding: "26px 18px",
        fontSize: 23,
        fontWeight: 500,
        color: C.muted,
      }}
    >
      {["general", "launch", "design", "bugs", "random"].map((c) => (
        <div
          key={c}
          style={{
            padding: "10px 14px",
            borderRadius: 10,
            color: c === "launch" ? C.text : undefined,
            backgroundColor: c === "launch" ? C.white(0.07) : undefined,
          }}
        >
          # {c}
        </div>
      ))}
    </div>
    <div
      style={{
        flex: 1,
        padding: "30px 34px",
        display: "flex",
        flexDirection: "column",
        gap: 28,
      }}
    >
      {MESSAGES.map((m, i) => {
        const p = pop(frame, 24 + i * 14);
        return (
          <div
            key={i}
            style={{
              display: "flex",
              gap: 18,
              opacity: p,
              translate: `0 ${(1 - p) * 24}px`,
            }}
          >
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 14,
                backgroundColor: C.white(0.09),
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 600,
                fontSize: 25,
              }}
            >
              {m.who[0]}
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 600 }}>
                {m.who}
                <span
                  style={{ color: C.muted, fontWeight: 500, marginLeft: 12 }}
                >
                  {m.time}
                </span>
              </div>
              <div style={{ fontSize: 28, fontWeight: 500, marginTop: 4 }}>
                {m.text}
              </div>
            </div>
          </div>
        );
      })}
      <div
        style={{
          marginTop: "auto",
          height: 84,
          borderRadius: 16,
          border: `1px solid ${C.em(0.45)}`,
          backgroundColor: C.white(0.03),
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          gap: 12,
          fontSize: 27,
          color: C.faint,
        }}
      >
        <Caret frame={frame} height={36} />
        Message #launch
      </div>
    </div>
  </div>
);

export const Hold: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.hold;
  const enter = pop(frame, 10);
  const camera = tween(frame, 0, duration, 0, 1, EASE_IN_OUT);
  const press = pop(frame, HOLD_KEY_AT - KEY_PRESS_LEAD);
  const key = pop(frame, 58);

  return (
    <SceneShell duration={duration} enter="zoom" exit="whip-y">
      <Caption text="Hold one key. Talk like a human." at={14} stagger={7} />
      <AbsoluteFill style={{ perspective: 1200 }}>
        <div
          style={{
            position: "absolute",
            left: 170,
            top: 245,
            opacity: enter,
            transform: `translateY(${(1 - enter) * 160}px) scale(${0.9 + camera * 0.1}) rotateX(${9 - camera * 5}deg) rotateY(${17 - camera * 8}deg)`,
          }}
        >
          <Window title="Slack" width={1150} height={600}>
            <Chat frame={frame} />
          </Window>
        </div>
        <div
          style={{
            position: "absolute",
            left: 1330,
            top: 400,
            opacity: key,
            transform: `translateY(${(1 - key) * 220}px) rotateX(${16 - camera * 6}deg) rotateY(${-20 + camera * 8}deg) scale(${1 + camera * 0.06 - press * 0.02})`,
          }}
        >
          <Keycap press={press} />
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
