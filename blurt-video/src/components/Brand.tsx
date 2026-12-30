import { Img, staticFile } from "remotion";
import { C, FONT } from "../theme";

export const AppIcon: React.FC<{ size: number; glow?: number }> = ({
  size,
  glow = 1,
}) => (
  <div style={{ position: "relative", width: size, height: size }}>
    <div
      style={{
        position: "absolute",
        inset: -size * 0.6,
        background: `radial-gradient(circle, ${C.em(0.3 * glow)}, transparent 62%)`,
      }}
    />
    <Img
      src={staticFile("icon.png")}
      style={{ position: "absolute", width: size, height: size }}
    />
  </div>
);

export const wordmark: React.CSSProperties = {
  fontFamily: FONT.sans,
  fontWeight: 700,
  letterSpacing: "-0.025em",
  color: C.text,
  lineHeight: 1,
};
