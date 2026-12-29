import React from 'react';

export default function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle full-page dot grid so lower sections never feel like flat void */}
      <div className="absolute inset-0 dot-grid-subtle opacity-80" />

      {/* Drifting monochrome + faint emerald studio spotlights */}
      <div
        className="absolute top-[12%] left-[-8%] w-[640px] h-[640px] rounded-full blur-[130px] ambient-drift-a"
        style={{
          background:
            'radial-gradient(circle, rgba(16,185,129,0.085) 0%, rgba(255,255,255,0.025) 42%, transparent 72%)',
        }}
      />
      <div
        className="absolute top-[48%] right-[-10%] w-[580px] h-[580px] rounded-full blur-[130px] ambient-drift-b"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.04) 0%, rgba(16,185,129,0.05) 45%, transparent 72%)',
        }}
      />
      <div
        className="absolute bottom-[-8%] left-[22%] w-[620px] h-[420px] rounded-full blur-[120px] ambient-drift-a"
        style={{
          background:
            'radial-gradient(ellipse, rgba(16,185,129,0.075) 0%, transparent 68%)',
        }}
      />

      {/* Micro film grain for anodized matte surface depth */}
      <div className="absolute inset-0 film-grain" />
    </div>
  );
}
