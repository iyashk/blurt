import { AbsoluteFill, useCurrentFrame } from "remotion";
import { LINE_1, LINE_2, T1, T2 } from "../beats";
import { SceneShell } from "../components/SceneShell";
import { Caret, Window } from "../components/Window";
import { C, FONT, SCENES, tween } from "../theme";

const typed = (text: string, times: number[], frame: number) =>
  text.slice(0, times.filter((t) => t <= frame).length);

const Bar: React.FC<{ w: number | string; o?: number }> = ({ w, o = 0.1 }) => (
  <div
    style={{
      width: w,
      height: 14,
      borderRadius: 7,
      backgroundColor: C.white(o),
    }}
  />
);

const body: React.CSSProperties = {
  padding: 26,
  display: "flex",
  flexDirection: "column",
  gap: 18,
  fontSize: 24,
  color: C.text,
};
const monoBody: React.CSSProperties = {
  ...body,
  fontFamily: FONT.mono,
  fontSize: 21,
  gap: 12,
  whiteSpace: "pre",
};

const slack = (
  <div style={body}>
    <div style={{ color: C.muted }}># launch</div>
    <Bar w="82%" />
    <Bar w="64%" />
    <div
      style={{
        border: `1px solid ${C.white(0.16)}`,
        borderRadius: 14,
        padding: 20,
      }}
    >
      hey sorry for the slow reply, just
    </div>
  </div>
);
const xcode = (
  <div style={monoBody}>
    <div>{"func summarize() async {"}</div>
    <div>{"  // TODO: write this up"}</div>
    <div>{"  let notes = await load()"}</div>
    <div>{"  // explain why we"}</div>
    <div>{"}"}</div>
  </div>
);
const gmail = (
  <div style={body}>
    <div style={{ color: C.muted }}>To: the whole team</div>
    <div>Subject: Friday recap</div>
    <Bar w="92%" />
    <Bar w="86%" />
    <Bar w="90%" />
    <Bar w="40%" />
  </div>
);
const terminal = (
  <div style={monoBody}>
    <div style={{ color: C.muted }}>~/dev/app</div>
    <div>{'$ git commit -m "fix the'}</div>
    <div>{"  thing where the window"}</div>
    <div>{"  sometimes does not"}</div>
  </div>
);
const notes = (
  <div style={body}>
    <div>Meeting notes</div>
    <Bar w="74%" />
    <Bar w="88%" />
    <Bar w="52%" />
  </div>
);

const CARDS = [
  { title: "Slack", x: 70, y: 70, w: 560, h: 370, z: 1.2, r: 14, el: slack },
  { title: "Xcode", x: 1240, y: 40, w: 600, h: 360, z: 0.8, r: -14, el: xcode },
  {
    title: "Gmail",
    x: 1330,
    y: 640,
    w: 540,
    h: 400,
    z: 1.4,
    r: -12,
    el: gmail,
  },
  {
    title: "Terminal",
    x: 40,
    y: 690,
    w: 560,
    h: 330,
    z: 0.9,
    r: 12,
    el: terminal,
  },
  { title: "Notes", x: 740, y: 770, w: 440, h: 300, z: 0.55, r: 2, el: notes },
];

export const Problem: React.FC = () => {
  const frame = useCurrentFrame();
  const { duration } = SCENES.problem;
  const line1 = typed(LINE_1, T1, frame);
  const line2 = typed(LINE_2, T2, frame);
  const onSecond = frame >= 156;
  const typing =
    (frame > 18 && frame < T1[T1.length - 1] + 6) ||
    (frame > 156 && frame < T2[T2.length - 1] + 6);
  const push = tween(frame, 0, duration, 1, 1.07, (n) => n);

  return (
    <SceneShell duration={duration} enter="none" exit="whip-x">
      <AbsoluteFill style={{ perspective: 1200, scale: String(push) }}>
        {CARDS.map((c, i) => {
          const settle = tween(frame, i * 5, 60 + i * 5);
          const drift = (frame - 150) * 0.16 * c.z;
          return (
            <div
              key={c.title}
              style={{
                position: "absolute",
                left: c.x,
                top: c.y,
                opacity: 0.45 * (0.35 + 0.65 * settle),
                filter: "blur(4px)",
                transform: `translate(${i % 2 ? -drift : drift}px, ${(1 - settle) * 50 - drift * 0.7}px) rotateY(${c.r}deg) rotateX(${4 + Math.sin(frame / 90 + i) * 2}deg) rotateZ(${Math.sin(frame / 120 + i * 2) * 1.2}deg)`,
              }}
            >
              <Window
                title={c.title}
                width={c.w}
                height={c.h}
                style={{
                  backgroundColor: "#1B1F28",
                  borderColor: C.white(0.24),
                }}
              >
                {c.el}
              </Window>
            </div>
          );
        })}
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 1050px 330px at 50% 50%, ${C.bg} 35%, transparent 100%)`,
        }}
      />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            fontFamily: FONT.sans,
            fontWeight: 700,
            fontSize: 136,
            letterSpacing: "-0.03em",
            lineHeight: 1.12,
            color: C.text,
            textAlign: "center",
            whiteSpace: "pre",
          }}
        >
          {[
            { text: line1, active: !onSecond },
            { text: line2, active: onSecond },
          ].map((l, i) => (
            <div key={i} style={{ height: 152 }}>
              <span style={{ position: "relative" }}>
                {l.text || "\u200b"}
                {l.active ? (
                  <span
                    style={{
                      position: "absolute",
                      left: "100%",
                      top: "50%",
                      marginLeft: 12,
                      translate: "0 -50%",
                      lineHeight: 0,
                    }}
                  >
                    <Caret
                      frame={frame}
                      height={122}
                      width={8}
                      solid={typing}
                    />
                  </span>
                ) : null}
              </span>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
