import { useCurrentFrame } from "remotion";
import { C, EASE_IN, FONT, pop, tween } from "../theme";

/** Headline whose words rise in one after another. `accent` words turn emerald. */
export const Kinetic: React.FC<{
  text: string;
  at?: number;
  out?: number;
  size?: number;
  stagger?: number;
  accent?: string;
  style?: React.CSSProperties;
}> = ({ text, at = 0, out, size = 88, stagger = 5, accent, style }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        fontFamily: FONT.sans,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "-0.03em",
        lineHeight: 1.1,
        color: C.text,
        display: "flex",
        justifyContent: "center",
        gap: "0.25em",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      {text.split(" ").map((word, i) => {
        const p = pop(frame, at + i * stagger);
        const o =
          out === undefined
            ? 0
            : tween(frame, out + i * 1.5, out + 12 + i * 1.5, 0, 1, EASE_IN);
        const blur = (1 - p) * 10 + o * 10;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              translate: `0 ${(1 - p) * size * 0.6 - o * size * 0.5}px`,
              opacity: p * (1 - o),
              filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
              color: word === accent ? C.emerald : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/** Scene caption in the shared top-of-frame position. */
export const Caption: React.FC<React.ComponentProps<typeof Kinetic>> = (
  props,
) => (
  <div style={{ position: "absolute", top: 84, left: 0, right: 0 }}>
    <Kinetic {...props} />
  </div>
);
