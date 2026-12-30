import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CHECK_AT } from "../beats";
import { Kinetic } from "../components/Kinetic";
import { Pill, PillState } from "../components/Pill";
import { PILL_K, PILL_Y } from "../components/PillLayer";
import { SceneShell } from "../components/SceneShell";
import { C, EASE_IN_OUT, FONT, lerp, pop, SCENES, tween } from "../theme";

const states: PillState[] = [
  { at: 0, mode: "idle" },
  { at: 2, mode: "installing" },
  { at: 36, mode: "ring" },
];
const RING = 190;
const CENTER_Y = 440;

export const Confirm: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.confirm;
  const rise = tween(frame, 0, 34, 0, 1, EASE_IN_OUT);
  const ring = tween(frame, 58, 92, 0, 1, EASE_IN_OUT);
  const ringIn = tween(frame, 54, 66);
  const check = tween(frame, CHECK_AT, CHECK_AT + 20);
  const burst = tween(frame, 92, 140);
  const command = pop(frame, 88);

  return (
    <SceneShell duration={duration} enter="none" exit="zoom">
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: lerp(PILL_Y, CENTER_Y, rise),
            translate: "-50% -50%",
            scale: String(lerp(1, 1.5, rise)),
          }}
        >
          <Pill states={states} k={PILL_K} />
        </div>
        <svg
          width={RING * 3}
          height={RING * 3}
          viewBox={`${-RING * 1.5} ${-RING * 1.5} ${RING * 3} ${RING * 3}`}
          style={{
            position: "absolute",
            left: 960 - RING * 1.5,
            top: CENTER_Y - RING * 1.5,
            opacity: ringIn,
          }}
        >
          <circle
            r={96 + burst * 110}
            fill="none"
            stroke={C.emerald}
            strokeWidth={3}
            opacity={burst > 0 ? (1 - burst) * 0.7 : 0}
          />
          <circle r={96} fill="none" stroke={C.em(0.16)} strokeWidth={9} />
          <circle
            r={96}
            fill="none"
            stroke={C.emerald}
            strokeWidth={9}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - ring}
            transform="rotate(-90)"
            opacity={ring > 0.002 ? 1 : 0}
            style={{ filter: `drop-shadow(0 0 18px ${C.em(0.8)})` }}
          />
          <path
            d="M-40 4 L-12 32 L42 -30"
            fill="none"
            stroke={C.emerald}
            strokeWidth={14}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - check}
            opacity={check > 0.002 ? 1 : 0}
          />
        </svg>
        <div style={{ position: "absolute", top: 640, left: 0, right: 0 }}>
          <Kinetic text="Installed in one line." at={66} size={76} />
          <div
            style={{
              marginTop: 34,
              textAlign: "center",
              fontFamily: FONT.mono,
              fontWeight: 500,
              fontSize: 30,
              letterSpacing: "-0.02em",
              color: C.muted,
              fontVariantLigatures: "none",
              opacity: command,
              translate: `0 ${(1 - command) * 18}px`,
            }}
          >
            <span style={{ color: C.emerald }}>$</span> curl -fsSL
            https://getblurt.pages.dev/install.sh | bash
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
