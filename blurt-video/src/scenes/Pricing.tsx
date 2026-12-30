import { AbsoluteFill, useCurrentFrame } from "remotion";
import { PRICE_REVEAL } from "../beats";
import { AppIcon } from "../components/Brand";
import { SceneShell } from "../components/SceneShell";
import {
  C,
  EASE_IN_OUT,
  FONT,
  lerp,
  pop,
  SCENES,
  SHADOW,
  tween,
} from "../theme";

const card: React.CSSProperties = {
  height: 500,
  boxSizing: "border-box",
  borderRadius: 36,
  padding: "52px 56px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  fontFamily: FONT.sans,
};
const label: React.CSSProperties = {
  fontSize: 44,
  fontWeight: 600,
  letterSpacing: "-0.02em",
  height: 72,
  display: "flex",
  alignItems: "center",
  gap: 20,
};
const price: React.CSSProperties = {
  fontSize: 190,
  fontWeight: 700,
  letterSpacing: "-0.025em",
  lineHeight: 1,
  position: "relative",
};
const unit: React.CSSProperties = {
  fontSize: 60,
  fontWeight: 600,
  letterSpacing: "-0.03em",
  marginLeft: 22,
};

export const Pricing: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.pricing;
  const left = pop(frame, 8);
  const right = pop(frame, PRICE_REVEAL);
  const strike = tween(frame, 84, 108);
  const detail = pop(frame, 112);
  const camera = tween(frame, 0, duration, 0, 1, EASE_IN_OUT);

  return (
    <SceneShell duration={duration} enter="zoom" exit="zoom">
      <AbsoluteFill
        style={{
          perspective: 1200,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 40,
            transformStyle: "preserve-3d",
            transform: `translateY(-30px) scale(${lerp(0.96, 1.03, camera)})`,
          }}
        >
          <div
            style={{
              ...card,
              width: 680,
              color: C.muted,
              backgroundColor: C.card,
              border: `1px solid ${C.hairline}`,
              boxShadow: SHADOW,
              opacity: left * lerp(1, 0.62, right),
              transform: `translateX(${lerp(420, 0, right) - (1 - left) * 120}px) rotateY(${lerp(0, 9, right) - camera * 3}deg)`,
            }}
          >
            <div style={label}>Paid dictation apps</div>
            <div style={{ whiteSpace: "nowrap" }}>
              <span style={price}>
                $15
                <span
                  style={{
                    position: "absolute",
                    left: -8,
                    right: -8,
                    top: "54%",
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: C.muted,
                    transformOrigin: "0 50%",
                    scale: `${strike} 1`,
                  }}
                />
              </span>
              <span style={unit}>/ month</span>
            </div>
            <div style={{ height: 34 }} />
          </div>
          <div
            style={{
              ...card,
              width: 900,
              color: C.text,
              background: `linear-gradient(160deg, ${C.em(0.1)}, transparent 55%), ${C.card}`,
              border: `1.5px solid ${C.em(0.55)}`,
              boxShadow: `0 0 ${100 + Math.sin(frame / 22) * 16}px ${C.em(0.24 * right)}, ${SHADOW}`,
              opacity: right,
              transform: `translateX(${(1 - right) * 420}px) scale(${lerp(0.9, 1, right)}) rotateY(${lerp(-26, -7, right) + camera * 3}deg)`,
            }}
          >
            <div style={{ ...label, fontSize: 52, fontWeight: 700 }}>
              <AppIcon size={72} glow={0.5} />
              Blurt
            </div>
            <div style={{ whiteSpace: "nowrap" }}>
              <span style={{ ...price, color: C.emerald }}>$0</span>
              <span style={{ ...unit, fontSize: 96, letterSpacing: "-0.04em" }}>
                forever
              </span>
            </div>
            <div
              style={{
                fontFamily: FONT.mono,
                fontWeight: 500,
                fontSize: 25.5,
                height: 34,
                letterSpacing: "-0.02em",
                whiteSpace: "nowrap",
                color: C.white(0.72),
                opacity: detail,
                translate: `0 ${(1 - detail) * 16}px`,
              }}
            >
              Your own Groq key · ~8 hrs/day free · Zero servers
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
