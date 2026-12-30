import { AbsoluteFill, Sequence } from "remotion";
import { Soundtrack } from "./Soundtrack";
import { Background } from "./components/Background";
import { PillLayer } from "./components/PillLayer";
import { Cleanup } from "./scenes/Cleanup";
import { Confirm } from "./scenes/Confirm";
import { Everywhere } from "./scenes/Everywhere";
import { Hold } from "./scenes/Hold";
import { Logo } from "./scenes/Logo";
import { Outro } from "./scenes/Outro";
import { Pricing } from "./scenes/Pricing";
import { Problem } from "./scenes/Problem";
import { OVERLAP, SCENES } from "./theme";

const TIMELINE = [
  { name: "1 Problem hook", ...SCENES.problem, Scene: Problem },
  { name: "2 Logo reveal", ...SCENES.logo, Scene: Logo },
  { name: "3 Hold a key", ...SCENES.hold, Scene: Hold },
  { name: "4 Cleanup", ...SCENES.cleanup, Scene: Cleanup },
  { name: "5 Works everywhere", ...SCENES.everywhere, Scene: Everywhere },
  { name: "6 Pricing", ...SCENES.pricing, Scene: Pricing },
  { name: "7 Confirmation", ...SCENES.confirm, Scene: Confirm },
  { name: "8 Outro", ...SCENES.outro, Scene: Outro },
];

export const BlurtDemo: React.FC = () => (
  <AbsoluteFill>
    <Background />
    <Soundtrack />
    {TIMELINE.map(({ name, from, duration, Scene }) => (
      <Sequence
        key={name}
        name={name}
        from={from}
        durationInFrames={duration + OVERLAP}
      >
        <Scene />
      </Sequence>
    ))}
    <Sequence
      name="Blurt pill (scenes 3-6)"
      from={SCENES.hold.from}
      durationInFrames={SCENES.confirm.from - SCENES.hold.from}
    >
      <PillLayer />
    </Sequence>
  </AbsoluteFill>
);
