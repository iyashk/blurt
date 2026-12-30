import { AbsoluteFill, useCurrentFrame } from "remotion";
import { pop, SCENES } from "../theme";
import { CLEANUP, HOLD_KEY_AT, MONTAGE } from "../beats";
import { Pill, PillState } from "./Pill";

/** Resting centre of the pill, shared with the confirmation scene. */
export const PILL_Y = 964;
export const PILL_K = 2.3;

const t0 = SCENES.hold.from;
const cleanup = SCENES.cleanup.from - t0;
const montage = SCENES.everywhere.from - t0;

/**
 * One continuous take: recording starts with the key press in scene 3, carries
 * through the cut, and resolves in scene 4. Frames are relative to scene 3.
 */
const states: PillState[] = [
  { at: 0, mode: "idle" },
  { at: HOLD_KEY_AT, mode: "listening" },
  { at: cleanup + CLEANUP.process, mode: "cleaning" },
  { at: cleanup + CLEANUP.done, mode: "done" },
  { at: cleanup + CLEANUP.done + 40, mode: "idle" },
  ...[0, 1, 2].flatMap((i): PillState[] => {
    const base = montage + i * MONTAGE.length;
    return [
      { at: base + MONTAGE.listen, mode: "listening" },
      { at: base + MONTAGE.process, mode: "cleaning" },
      { at: base + MONTAGE.done, mode: "done" },
      { at: base + MONTAGE.done + 26, mode: "idle" },
    ];
  }),
];

export const PillLayer: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = pop(frame, 26);
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: PILL_Y,
          translate: "-50% -50%",
          scale: String(enter),
          opacity: enter,
        }}
      >
        <Pill states={states} k={PILL_K} />
      </div>
    </AbsoluteFill>
  );
};
