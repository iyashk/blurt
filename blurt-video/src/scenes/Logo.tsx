import { AbsoluteFill, useCurrentFrame } from "remotion";
import { AppIcon, wordmark } from "../components/Brand";
import { SceneShell } from "../components/SceneShell";
import { C, FONT, lerp, pop, SCENES, SHADOW, tween } from "../theme";

export const Logo: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.logo;
  const icon = pop(frame, 4);
  const word = pop(frame, 24);
  const pill = pop(frame, 52);
  const label = tween(frame, 66, 92);

  return (
    <SceneShell duration={duration} enter="whip-x" exit="zoom">
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          scale: String(tween(frame, 0, duration, 1, 1.05, (n) => n)),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", height: 270 }}>
          <div style={{ scale: String(lerp(0.7, 1, icon)) }}>
            <AppIcon size={270} glow={0.4 + 0.6 * icon} />
          </div>
          <div
            style={{
              width: 560 * word,
              overflow: "hidden",
              padding: "30px 0",
            }}
          >
            <div
              style={{
                ...wordmark,
                fontSize: 220,
                width: 560,
                paddingLeft: 34,
                boxSizing: "border-box",
                opacity: word,
                translate: `${(1 - word) * -160}px 0`,
              }}
            >
              Blurt
            </div>
          </div>
        </div>
        <div
          style={{
            marginTop: 54,
            width: lerp(84, 660, pill),
            height: 84,
            borderRadius: 42,
            opacity: tween(frame, 48, 56),
            scale: String(lerp(0.4, 1, pop(frame, 46))),
            background: `linear-gradient(${C.white(0.07)}, ${C.white(0.025)})`,
            border: `1px solid ${C.white(0.12)}`,
            boxShadow: SHADOW,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 33,
              top: 32,
              width: 18,
              height: 18,
              borderRadius: 9,
              backgroundColor: C.emerald,
              boxShadow: `0 0 22px ${C.em(0.8)}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 78,
              top: 0,
              lineHeight: "80px",
              whiteSpace: "nowrap",
              fontFamily: FONT.sans,
              fontWeight: 600,
              fontSize: 41,
              letterSpacing: "-0.02em",
              color: C.text,
              opacity: label,
              translate: `${(1 - label) * -24}px 0`,
            }}
          >
            Free macOS voice dictation
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
