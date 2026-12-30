import { Option } from "lucide-react";
import { C, FONT, lerp } from "../theme";

const W = 330;
const TRAVEL = 22;

/** Mechanical key modelled on the app icon: a cap with a skirt, sitting in a lit well. */
export const Keycap: React.FC<{ press: number }> = ({ press }) => (
  <div style={{ position: "relative", width: W + 70, height: W + 70 }}>
    <div
      style={{
        position: "absolute",
        inset: -110,
        background: `radial-gradient(circle, ${C.em(0.34 * press)}, transparent 66%)`,
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: 74,
        background: "linear-gradient(#0A0B0E, #111319)",
        border: `1px solid ${C.hairline}`,
        boxShadow: `0 50px 100px rgba(0,0,0,0.65), inset 0 6px 24px rgba(0,0,0,0.8), inset 0 0 ${50 * press}px ${C.em(0.35 * press)}`,
      }}
    />
    {/* skirt */}
    <div
      style={{
        position: "absolute",
        left: 27,
        top: 24 + TRAVEL * 0.5,
        width: W + 16,
        height: W + 10,
        borderRadius: 58,
        background: "linear-gradient(#1A1D24, #0B0C10)",
        boxShadow: `0 0 ${lerp(10, 46, press)}px ${C.em(lerp(0.12, 0.75, press))}, 0 0 0 2px ${C.em(lerp(0.12, 0.9, press))}`,
      }}
    />
    {/* cap */}
    <div
      style={{
        position: "absolute",
        left: 45,
        top: 18 + TRAVEL * press,
        width: W - 20,
        height: W - 34,
        borderRadius: 48,
        background: "linear-gradient(165deg, #2A2E37, #15181F 70%)",
        boxShadow: `inset 0 2px 1px ${C.white(0.18)}, inset 0 -3px 6px rgba(0,0,0,0.45), 0 ${lerp(20, 4, press)}px ${lerp(26, 8, press)}px rgba(0,0,0,0.6)`,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 36,
        boxSizing: "border-box",
        color: press > 0.5 ? C.emerald : C.text,
      }}
    >
      <Option size={92} strokeWidth={2.2} style={{ alignSelf: "flex-end" }} />
      <div
        style={{
          fontFamily: FONT.mono,
          fontWeight: 600,
          fontSize: 31,
          letterSpacing: "-0.02em",
        }}
      >
        Right Option
      </div>
    </div>
  </div>
);
