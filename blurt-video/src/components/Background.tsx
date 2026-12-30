import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Obsidian base, one drifting emerald glow, and fine grain so the gradient never bands. */
export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const x = 50 + Math.sin(frame / 210) * 9;
  const y = 48 + Math.cos(frame / 260) * 7;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 1050px 720px at ${x}% ${y}%, ${C.em(0.14)}, ${C.em(0.05)} 45%, transparent 75%)`,
        }}
      />
      <Img
        src={staticFile("grain.png")}
        style={{ position: "absolute", mixBlendMode: "overlay", opacity: 0.12 }}
      />
    </AbsoluteFill>
  );
};
