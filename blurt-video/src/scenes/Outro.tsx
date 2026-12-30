import { AbsoluteFill, useCurrentFrame } from "remotion";
import { OUTRO } from "../beats";
import { AppIcon, wordmark } from "../components/Brand";
import { Kinetic } from "../components/Kinetic";
import { SceneShell } from "../components/SceneShell";
import { C, FONT, lerp, pop, SCENES, tween } from "../theme";

const BEATS = [
  { text: "Think faster.", at: OUTRO.beats[0], out: 50 },
  { text: "Type less.", at: OUTRO.beats[1], out: 104 },
  { text: "Keep your $15.", at: OUTRO.beats[2], out: 162, accent: "$15." },
];
const LOCKUP = OUTRO.lockup;

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.outro;
  const icon = pop(frame, LOCKUP);
  const word = pop(frame, LOCKUP + 8);
  const url = pop(frame, LOCKUP + 24);

  return (
    <SceneShell duration={duration + 60} enter="none" exit="none">
      {BEATS.map((b) =>
        frame >= b.at && frame < b.out + 20 ? (
          <AbsoluteFill
            key={b.text}
            style={{
              alignItems: "center",
              justifyContent: "center",
              scale: String(
                tween(frame, b.at, b.out + 14, 0.96, 1.06, (n) => n),
              ),
            }}
          >
            <Kinetic
              text={b.text}
              at={b.at}
              out={b.out}
              size={230}
              stagger={4}
              accent={b.accent}
            />
          </AbsoluteFill>
        ) : null,
      )}
      {frame >= LOCKUP ? (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            scale: String(tween(frame, LOCKUP, duration, 1, 1.03, (n) => n)),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 36 }}>
            <div style={{ scale: String(lerp(0.7, 1, icon)), opacity: icon }}>
              <AppIcon size={230} glow={icon} />
            </div>
            <div
              style={{
                ...wordmark,
                fontSize: 200,
                opacity: word,
                translate: `${(1 - word) * -60}px 0`,
              }}
            >
              Blurt
            </div>
          </div>
          <div
            style={{
              marginTop: 60,
              padding: "24px 44px",
              borderRadius: 60,
              border: `1px solid ${C.em(0.4)}`,
              backgroundColor: C.card,
              boxShadow: `0 0 70px ${C.em(0.16)}`,
              fontFamily: FONT.mono,
              fontWeight: 600,
              fontSize: 42,
              letterSpacing: "-0.02em",
              color: C.text,
              opacity: url,
              translate: `0 ${(1 - url) * 30}px`,
            }}
          >
            github.com/iyashk/blurt
          </div>
        </AbsoluteFill>
      ) : null}
    </SceneShell>
  );
};
