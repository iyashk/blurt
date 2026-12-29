import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  Code2,
  FileText,
  Globe,
  Hammer,
  MessageSquare,
  Terminal,
} from 'lucide-react';
import { EASE_WEIGHTED, REVEAL_VIEWPORT, fadeUp } from '../lib/motion';

const APPS = [
  {
    id: 'vscode',
    name: 'VS Code',
    role: 'PR comments & docs',
    icon: Code2,
    sample: '// Guard against concurrent buffer flushes before EOF.',
    pos: 'top-[4%] left-[6%] lg:left-[8%]',
    depth: [-24, 20],
    lineFrom: { x: 18, y: 14 },
  },
  {
    id: 'xcode',
    name: 'Xcode',
    role: 'Commit notes & Swift',
    icon: Hammer,
    sample: 'Refactor AudioEngine capture tap to use lock-free ring buffer.',
    pos: 'top-[6%] right-[6%] lg:right-[8%]',
    depth: [22, -22],
    lineFrom: { x: 82, y: 15 },
  },
  {
    id: 'slack',
    name: 'Slack',
    role: 'Instant team replies',
    icon: MessageSquare,
    sample: "Hey, let's push the release review to Friday at 3 PM.",
    pos: 'top-[42%] left-[1%] lg:left-[2%]',
    depth: [-16, 18],
    lineFrom: { x: 11, y: 49 },
  },
  {
    id: 'chrome',
    name: 'Chrome',
    role: 'Emails & Notion docs',
    icon: Globe,
    sample: 'Thanks for sending the spec — left three quick comments inline.',
    pos: 'top-[40%] right-[1%] lg:right-[2%]',
    depth: [20, -16],
    lineFrom: { x: 89, y: 47 },
  },
  {
    id: 'terminal',
    name: 'Terminal',
    role: 'Shell & git workflows',
    icon: Terminal,
    sample: 'git commit -m "feat: add hands-free hotkey lock"',
    pos: 'bottom-[5%] left-[10%] lg:left-[14%]',
    depth: [18, -20],
    lineFrom: { x: 22, y: 86 },
  },
  {
    id: 'notes',
    name: 'Notes',
    role: 'Drafts & checklists',
    icon: FileText,
    sample: '1. Finalize release notes  2. Verify notarization  3. Ship v1.0',
    pos: 'bottom-[6%] right-[10%] lg:right-[14%]',
    depth: [-20, 18],
    lineFrom: { x: 78, y: 85 },
  },
];

export default function WorksEverywhereSection() {
  const [activeId, setActiveId] = useState('slack');
  const [autoPaused, setAutoPaused] = useState(false);
  const sectionRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const centerScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.975]);
  const ringRotate = useTransform(scrollYProgress, [0, 1], [-14, 14]);
  const ringRotateReverse = useTransform(scrollYProgress, [0, 1], [10, -10]);

  // Gentle auto-cycle so the constellation feels alive until user interacts
  useEffect(() => {
    if (autoPaused) return;
    const id = setInterval(() => {
      setActiveId((prev) => {
        const idx = APPS.findIndex((a) => a.id === prev);
        return APPS[(idx + 1) % APPS.length].id;
      });
    }, 3400);
    return () => clearInterval(id);
  }, [autoPaused]);

  const handleSelect = (id) => {
    setActiveId(id);
    setAutoPaused(true);
  };

  const activeApp = APPS.find((a) => a.id === activeId) || APPS[0];

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative py-28 sm:py-36 border-t border-white/[0.06] overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Centered Editorial Header */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={REVEAL_VIEWPORT}
          className="max-w-2xl mx-auto text-center"
        >
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#10B981] mb-4">
            Universal Input
          </p>
          <h2 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.035em] text-[#F8FAFC]">
            Works everywhere a keyboard works.
          </h2>
          <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.6] text-[#94A3B8]">
            No plugins, no browser extensions, no copy-pasting. If there&rsquo;s a blinking
            cursor — Notion, Slack, Xcode, fullscreen terminals — Blurt types straight into it.
          </p>
        </motion.div>

        {/* Desktop / Tablet 3D Orbiting Stage (no overlap on narrow screens) */}
        <div
          onMouseEnter={() => setAutoPaused(true)}
          onMouseLeave={() => setAutoPaused(false)}
          className="hidden sm:block relative mt-16 sm:mt-20 h-[460px] perspective-1200"
        >
          {/* SVG Signal Lines from orbiting badges to central cursor */}
          <svg
            aria-hidden="true"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-0"
          >
            {APPS.map((app) => {
              const isActive = app.id === activeId;
              return (
                <g key={app.id}>
                  <line
                    x1={app.lineFrom.x}
                    y1={app.lineFrom.y}
                    x2="50"
                    y2="50"
                    stroke={isActive ? 'rgba(16, 185, 129, 0.38)' : 'rgba(255, 255, 255, 0.06)'}
                    strokeWidth={isActive ? '0.28' : '0.16'}
                    strokeDasharray={isActive ? 'none' : '1.2 1.2'}
                  />
                  {isActive && (
                    <motion.circle
                      key={`pulse-${app.id}`}
                      r="0.55"
                      fill="#10B981"
                      initial={{ cx: app.lineFrom.x, cy: app.lineFrom.y, opacity: 0 }}
                      animate={{ cx: 50, cy: 50, opacity: [0, 1, 1, 0] }}
                      transition={{
                        duration: 1.4,
                        repeat: Infinity,
                        ease: EASE_WEIGHTED,
                      }}
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Subtle dual orbital rings */}
          <motion.div
            aria-hidden="true"
            style={{ rotate: ringRotate }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="w-[410px] h-[410px] rounded-full border border-white/[0.055]" />
          </motion.div>
          <motion.div
            aria-hidden="true"
            style={{ rotate: ringRotateReverse }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="w-[690px] h-[340px] rounded-full border border-dashed border-white/[0.05]" />
          </motion.div>

          {/* Central Cursor Target */}
          <motion.div
            style={{ scale: centerScale }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 px-4"
          >
            <ActiveCursorCard activeApp={activeApp} />
          </motion.div>

          {/* Orbiting App Badges */}
          {APPS.map((app) => (
            <OrbitBadge
              key={app.id}
              app={app}
              isActive={app.id === activeId}
              onSelect={() => handleSelect(app.id)}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </div>

        {/* Clean Mobile Stack (zero overlap) */}
        <div className="sm:hidden mt-12 space-y-5">
          <div className="flex justify-center">
            <ActiveCursorCard activeApp={activeApp} />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {APPS.map((app) => {
              const Icon = app.icon;
              const isActive = app.id === activeId;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => handleSelect(app.id)}
                  className={`flex items-center gap-2.5 px-3.5 py-3 rounded-xl border text-left transition-all ${
                    isActive
                      ? 'bg-[#13161D] border-[#10B981]/45 text-[#F8FAFC]'
                      : 'bg-[#0E1015]/85 border-white/[0.08] text-[#94A3B8]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-[#10B981]' : 'text-[#F8FAFC]/75'
                    }`}
                  />
                  <span className="text-[13px] font-medium truncate">{app.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-6 text-center font-mono text-[11.5px] text-[#94A3B8]/65 flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
          <span>{autoPaused ? 'Paused on selection — click any app to preview' : 'Auto-cycling live targets — click any app to lock'}</span>
        </p>
      </div>
    </section>
  );
}

function ActiveCursorCard({ activeApp }) {
  const Icon = activeApp.icon;
  return (
    <div className="relative glass-card rounded-2xl w-full max-w-[360px] p-5 sm:p-6 pointer-events-auto overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 inset-x-0 h-[1px] card-top-glint opacity-75"
      />
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-2">
          <Icon className="w-3.5 h-3.5 text-[#10B981]" />
          <span className="font-mono text-[11.5px] text-[#F8FAFC]/90">
            {activeApp.name}
          </span>
        </div>
        <span className="font-mono text-[10.5px] text-[#94A3B8]/70">
          {activeApp.role}
        </span>
      </div>

      <div className="min-h-[64px] flex items-center rounded-xl bg-black/45 border border-white/[0.06] px-4 py-3">
        <AnimatePresence mode="wait">
          <motion.p
            key={activeApp.id}
            initial={{ opacity: 0, y: 6, filter: 'blur(2px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, filter: 'blur(2px)' }}
            transition={{ duration: 0.28, ease: EASE_WEIGHTED }}
            className="font-mono text-[12.5px] leading-[1.55] text-[#F8FAFC]/92"
          >
            {activeApp.sample}
            <span className="inline-block w-[2px] h-[1em] bg-[#10B981] align-middle ml-1 rounded-full caret-blink" />
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

function OrbitBadge({ app, isActive, onSelect, scrollYProgress }) {
  const y = useTransform(scrollYProgress, [0, 1], app.depth);
  const Icon = app.icon;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      style={{ y }}
      whileHover={{ y: -4, scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.25, ease: EASE_WEIGHTED }}
      className={`absolute ${app.pos} z-20 inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl backdrop-blur-xl transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]/60 ${
        isActive
          ? 'bg-[#13161D]/95 border border-[#10B981]/50 text-[#F8FAFC] shadow-[0_12px_34px_-10px_rgba(16,185,129,0.4)]'
          : 'bg-[#0E1015]/85 border border-white/[0.08] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-white/[0.18]'
      }`}
    >
      <span
        className={`inline-flex items-center justify-center w-6 h-6 rounded-lg border transition-colors ${
          isActive
            ? 'bg-[#10B981]/18 border-[#10B981]/35 text-[#10B981]'
            : 'bg-white/[0.04] border-white/[0.06] text-[#F8FAFC]/80'
        }`}
      >
        <Icon className="w-3.5 h-3.5" />
      </span>
      <span className="font-medium text-[13px] whitespace-nowrap">{app.name}</span>
      {isActive && (
        <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] shadow-[0_0_8px_#10B981]" />
      )}
    </motion.button>
  );
}
