import { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { EASE, EASE_IN, OVERLAP, tween } from "../theme";

type Move = "whip-x" | "whip-y" | "zoom" | "none";

const ENTER = 28;

/**
 * Camera move into and out of a scene. Whips get a directional blur
 * proportional to their actual per-frame velocity.
 */
export const SceneShell: React.FC<{
  duration: number;
  enter: Move;
  exit: Move;
  children: React.ReactNode;
}> = ({ duration, enter, exit, children }) => {
  const frame = useCurrentFrame();
  const id = `whip-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const inAt = (f: number) => tween(f, 0, ENTER, 1, 0, EASE);
  const outAt = (f: number) =>
    tween(f, duration - OVERLAP, duration + OVERLAP, 0, 1, EASE_IN);

  const offset = (axis: "whip-x" | "whip-y", f: number) => {
    const travel = axis === "whip-x" ? 2100 : 1250;
    return (
      (enter === axis ? inAt(f) * travel : 0) -
      (exit === axis ? outAt(f) * travel : 0)
    );
  };
  const x = offset("whip-x", frame);
  const y = offset("whip-y", frame);
  const blurX = Math.min(
    70,
    Math.abs(offset("whip-x", frame + 0.5) - offset("whip-x", frame - 0.5)) *
      0.28,
  );
  const blurY = Math.min(
    50,
    Math.abs(offset("whip-y", frame + 0.5) - offset("whip-y", frame - 0.5)) *
      0.28,
  );

  const zoomIn = enter === "zoom" ? inAt(frame) : 0;
  const zoomOut = exit === "zoom" ? outAt(frame) : 0;
  const zoomBlur = zoomIn * 14 + zoomOut * 18;

  const whipping = blurX > 0.4 || blurY > 0.4;
  const filter = whipping
    ? `url(#${id})`
    : zoomBlur > 0.2
      ? `blur(${zoomBlur}px)`
      : undefined;

  return (
    <AbsoluteFill>
      {whipping ? (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter
            id={id}
            colorInterpolationFilters="sRGB"
            x="-15%"
            y="-15%"
            width="130%"
            height="130%"
          >
            <feGaussianBlur stdDeviation={`${blurX} ${blurY}`} />
          </filter>
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          translate: `${x}px ${y}px`,
          scale: String(1 - zoomIn * 0.16 + zoomOut * 0.5),
          opacity: (1 - zoomIn) * (1 - zoomOut),
          filter,
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
