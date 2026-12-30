import { C, FONT, SHADOW } from "../theme";

/** macOS-style window. Traffic lights stay monochrome: emerald is the only accent. */
export const Window: React.FC<{
  title: string;
  width: number;
  height: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, width, height, children, style }) => (
  <div
    style={{
      width,
      height,
      boxSizing: "border-box",
      backgroundColor: C.card,
      border: `1px solid ${C.hairline}`,
      borderRadius: 22,
      boxShadow: SHADOW,
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
      fontFamily: FONT.sans,
      color: C.text,
      ...style,
    }}
  >
    <div
      style={{
        height: 54,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        padding: "0 22px",
        gap: 10,
        borderBottom: `1px solid ${C.hairline}`,
        position: "relative",
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 14,
            height: 14,
            borderRadius: 7,
            backgroundColor: C.white(0.14),
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          textAlign: "center",
          fontSize: 19,
          fontWeight: 500,
          color: C.muted,
        }}
      >
        {title}
      </div>
    </div>
    <div style={{ flex: 1, position: "relative", minHeight: 0 }}>
      {children}
    </div>
  </div>
);

export const Caret: React.FC<{
  frame: number;
  height: number;
  width?: number;
  solid?: boolean;
}> = ({ frame, height, width = 3, solid }) => (
  <span
    style={{
      display: "inline-block",
      width,
      height,
      borderRadius: width,
      backgroundColor: C.emerald,
      boxShadow: `0 0 ${height * 0.3}px ${C.em(0.6)}`,
      verticalAlign: "middle",
      opacity: solid || frame % 60 < 34 ? 1 : 0,
    }}
  />
);
