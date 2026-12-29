import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Check, Lock, RotateCcw } from 'lucide-react';
import { EASE_WEIGHTED, SPRING_TILT } from '../lib/motion';

const SCENARIOS = [
  {
    id: 'backtrack',
    label: 'Backtracking',
    context: 'Slack  ·  #product-launch',
    rawWords: ['hey', 'um', "let's", 'meet', 'Thursday...', 'actually', 'Friday', 'at', '3'],
    cleanText: "Hey, let's meet Friday at 3.",
    note: 'Filler removed & self-correction resolved',
  },
  {
    id: 'list',
    label: 'Smart List',
    context: 'Notes  ·  Release Checklist',
    rawWords: [
      'first',
      'uh',
      'ship',
      'the',
      'macOS',
      'build',
      'new',
      'line',
      'second',
      'update',
      'changelog',
      'new',
      'line',
      'third',
      'post',
      'release',
    ],
    cleanText: '1. Ship the macOS build\n2. Update changelog\n3. Post release',
    note: 'Voice commands formatted into numbered list',
  },
  {
    id: 'email',
    label: 'Command Edit',
    context: 'Xcode  ·  Commit Message',
    rawWords: ['uh', 'basically', 'fix', 'the', 'race', 'condition', 'in', 'audio', 'buffer', 'wait', 'ring', 'buffer'],
    cleanText: 'Fix race condition in ring buffer.',
    note: 'Backtracked term replaced cleanly',
  },
];

const WAVE_BARS = [
  { min: 6, max: 18, dur: 0.56, delay: 0.0 },
  { min: 8, max: 24, dur: 0.48, delay: 0.08 },
  { min: 5, max: 20, dur: 0.62, delay: 0.14 },
  { min: 9, max: 26, dur: 0.44, delay: 0.04 },
  { min: 6, max: 21, dur: 0.58, delay: 0.18 },
  { min: 8, max: 23, dur: 0.5, delay: 0.1 },
  { min: 5, max: 16, dur: 0.64, delay: 0.2 },
];

function formatTimer(ms) {
  const totalSec = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  const tenths = Math.floor((ms % 1000) / 100);
  return `${mins}:${secs}.${tenths}`;
}

export default function InteractiveDemo() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [phase, setPhase] = useState('idle'); // 'idle' | 'listening' | 'cleaning' | 'done'
  const [wordCount, setWordCount] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [isPressed, setIsPressed] = useState(false);
  const [lockedHandsFree, setLockedHandsFree] = useState(false);
  const [displayMode, setDisplayMode] = useState('preview'); // 'preview' | 'raw' | 'clean'

  const stageRef = useRef(null);
  const timersRef = useRef([]);
  const wordIntervalRef = useRef(null);
  const timerIntervalRef = useRef(null);
  const listenStartRef = useRef(0);
  const lastTapRef = useRef(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const scenario = SCENARIOS[scenarioIdx];

  // Scroll-driven 3D perspective
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const scrollRotateX = useTransform(scrollYProgress, [0, 0.45, 1], [6, 0, -5]);
  const scrollY = useTransform(scrollYProgress, [0, 0.5, 1], [24, 0, -18]);
  const scrollScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.97, 1, 0.985]);

  // Cursor-driven 3D micro-tilt
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const mouseRotateY = useSpring(rawMouseX, SPRING_TILT);
  const mouseRotateX = useSpring(rawMouseY, SPRING_TILT);

  const combinedRotateX = useTransform(
    [scrollRotateX, mouseRotateX],
    ([s, m]) => s + m
  );

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    rawMouseX.set(px * 7);
    rawMouseY.set(-py * 5.5);
  };

  const handleMouseLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
    if (wordIntervalRef.current) {
      clearInterval(wordIntervalRef.current);
      wordIntervalRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  const finishListening = useCallback(() => {
    if (phaseRef.current !== 'listening') return;
    if (wordIntervalRef.current) {
      clearInterval(wordIntervalRef.current);
      wordIntervalRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setLockedHandsFree(false);
    setWordCount(SCENARIOS[scenarioIdx].rawWords.length);
    setPhase('cleaning');

    const cleanTimer = setTimeout(() => {
      setDisplayMode('clean');
      setPhase('done');

      const collapseTimer = setTimeout(() => {
        setPhase('idle');
      }, 1150);
      timersRef.current.push(collapseTimer);
    }, 1050);

    timersRef.current.push(cleanTimer);
  }, [scenarioIdx]);

  const startListening = useCallback(
    (autoStop = false) => {
      if (phaseRef.current === 'cleaning') return;
      clearAllTimers();
      setPhase('listening');
      setDisplayMode('raw');
      setWordCount(1);
      setElapsedMs(0);
      listenStartRef.current = Date.now();

      const words = SCENARIOS[scenarioIdx].rawWords;
      const wordStepMs = Math.max(180, Math.min(260, Math.floor(2200 / words.length)));

      timerIntervalRef.current = setInterval(() => {
        setElapsedMs(Date.now() - listenStartRef.current);
      }, 50);

      let current = 1;
      wordIntervalRef.current = setInterval(() => {
        current += 1;
        if (current >= words.length) {
          setWordCount(words.length);
          if (wordIntervalRef.current) {
            clearInterval(wordIntervalRef.current);
            wordIntervalRef.current = null;
          }
          if (autoStop) {
            const holdTail = setTimeout(() => {
              finishListening();
            }, 380);
            timersRef.current.push(holdTail);
          }
        } else {
          setWordCount(current);
        }
      }, wordStepMs);
    },
    [clearAllTimers, finishListening, scenarioIdx]
  );

  // Keycap pointer interactions: hold OR quick click auto-run OR double-tap lock
  const handleKeyDownPress = useCallback(
    (e) => {
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      setIsPressed(true);

      const now = Date.now();
      const isDoubleTap = now - lastTapRef.current < 280;
      lastTapRef.current = now;

      if (lockedHandsFree && phaseRef.current === 'listening') {
        finishListening();
        return;
      }

      if (isDoubleTap) {
        setLockedHandsFree(true);
        startListening(false);
        return;
      }

      if (phaseRef.current === 'idle' || phaseRef.current === 'done') {
        startListening(false);
      }
    },
    [finishListening, lockedHandsFree, startListening]
  );

  const handleKeyUpRelease = useCallback(() => {
    setIsPressed(false);
    if (lockedHandsFree) return;
    if (phaseRef.current !== 'listening') return;

    const heldFor = Date.now() - listenStartRef.current;
    // Quick click? Let the phrase finish naturally before cleaning.
    if (heldFor < 650) {
      const words = SCENARIOS[scenarioIdx].rawWords;
      const remainingMs = Math.max(850, (words.length - 1) * 235 - heldFor + 350);
      const t = setTimeout(() => {
        finishListening();
      }, remainingMs);
      timersRef.current.push(t);
    } else {
      finishListening();
    }
  }, [finishListening, lockedHandsFree, scenarioIdx]);

  // Global Spacebar hold support (only when not interacting with form elements/buttons/links)
  useEffect(() => {
    const isInteractiveTarget = (el) => {
      if (!el) return false;
      const tag = el.tagName?.toLowerCase();
      return (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        tag === 'button' ||
        tag === 'a' ||
        el.isContentEditable
      );
    };

    const onKeyDown = (e) => {
      if (e.code !== 'Space' || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isInteractiveTarget(document.activeElement) || isInteractiveTarget(e.target)) return;
      e.preventDefault();
      setIsPressed(true);
      if (lockedHandsFree && phaseRef.current === 'listening') {
        finishListening();
        return;
      }
      if (phaseRef.current === 'idle' || phaseRef.current === 'done') {
        startListening(false);
      }
    };

    const onKeyUp = (e) => {
      if (e.code !== 'Space') return;
      if (!isPressed && phaseRef.current !== 'listening') return;
      setIsPressed(false);
      if (lockedHandsFree) return;
      if (phaseRef.current === 'listening') {
        const heldFor = Date.now() - listenStartRef.current;
        if (heldFor < 650) {
          const words = SCENARIOS[scenarioIdx].rawWords;
          const remainingMs = Math.max(850, (words.length - 1) * 235 - heldFor + 350);
          const t = setTimeout(() => finishListening(), remainingMs);
          timersRef.current.push(t);
        } else {
          finishListening();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [finishListening, isPressed, lockedHandsFree, scenarioIdx, startListening]);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const selectScenario = (idx) => {
    clearAllTimers();
    setScenarioIdx(idx);
    setPhase('idle');
    setDisplayMode('preview');
    setWordCount(0);
    setElapsedMs(0);
    setLockedHandsFree(false);
  };

  const resetDemo = () => {
    clearAllTimers();
    setPhase('idle');
    setDisplayMode('preview');
    setWordCount(0);
    setElapsedMs(0);
    setLockedHandsFree(false);
  };

  const rawVisibleText = scenario.rawWords.slice(0, wordCount).join(' ');

  return (
    <div
      id="demo"
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-4xl mx-auto mt-14 sm:mt-16 perspective-1200 select-none"
    >
      {/* Subtle monochrome + faint emerald ambient floor glow behind stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-10 top-6 bottom-8 rounded-full opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 45%, rgba(16, 185, 129, 0.14), rgba(255, 255, 255, 0.03) 45%, transparent 75%)',
        }}
      />

      {/* 3D Tilted Container */}
      <motion.div
        style={{
          rotateX: combinedRotateX,
          rotateY: mouseRotateY,
          y: scrollY,
          scale: scrollScale,
          transformStyle: 'preserve-3d',
        }}
        className="relative preserve-3d will-change-transform"
      >
        {/* Minimal macOS Window Frame */}
        <div className="relative glass-card rounded-2xl overflow-hidden backdrop-blur-xl">
          {/* Subtle animated emerald top hairline sweep */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-[1px] card-top-glint opacity-65 z-10"
          />

          {/* Top chrome bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 h-12 border-b border-white/[0.06] bg-white/[0.015]">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
                <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
              </div>
              <span className="font-mono text-[11px] text-[#94A3B8]/80 truncate">
                {scenario.context}
              </span>
            </div>

            {/* Scenario tabs */}
            <div className="flex items-center gap-1 bg-black/30 rounded-lg p-0.5 border border-white/[0.06]">
              {SCENARIOS.map((s, idx) => {
                const active = idx === scenarioIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectScenario(idx)}
                    className={`relative px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors duration-200 ${
                      active ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="demo-scenario-pill"
                        transition={{ duration: 0.35, ease: EASE_WEIGHTED }}
                        className="absolute inset-0 rounded-md bg-white/[0.1] border border-white/[0.1]"
                      />
                    )}
                    <span className="relative z-10">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Editor Area */}
          <div className="relative px-6 sm:px-10 pt-9 pb-16 sm:pt-11 sm:pb-20 min-h-[210px] sm:min-h-[230px] flex flex-col justify-between overflow-hidden">
            {/* Subtle live bottom audio baseline trace when listening */}
            <AnimatePresence>
              {phase === 'listening' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-8 bottom-3 flex items-end justify-center gap-1 h-7 opacity-40"
                >
                  {Array.from({ length: 28 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="w-[2px] rounded-full bg-gradient-to-t from-[#10B981]/20 via-[#10B981]/75 to-white/70"
                      animate={{
                        height: [
                          3,
                          6 + ((i * 7) % 16),
                          4 + ((i * 5) % 12),
                          8 + ((i * 11) % 14),
                          3,
                        ],
                      }}
                      transition={{
                        duration: 0.85 + (i % 5) * 0.14,
                        delay: i * 0.025,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Subtle status line */}
            <div className="flex items-center justify-between text-[11.5px] font-mono text-[#94A3B8]/70 mb-6">
              <span className="flex items-center gap-2">
                <span
                  className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                    phase === 'listening'
                      ? 'bg-[#10B981] shadow-[0_0_8px_#10B981]'
                      : phase === 'cleaning'
                      ? 'bg-[#F8FAFC]'
                      : phase === 'done'
                      ? 'bg-[#10B981]'
                      : 'bg-white/25'
                  }`}
                />
                {phase === 'idle' &&
                  (displayMode === 'clean' ? scenario.note : 'Ready — hold keycap or Spacebar')}
                {phase === 'listening' &&
                  (lockedHandsFree ? 'Hands-free lock active · tap key to finish' : 'Listening live audio stream…')}
                {phase === 'cleaning' && 'Removing fillers & formatting punctuation…'}
                {phase === 'done' && 'Clean text inserted at cursor'}
              </span>

              {(displayMode === 'clean' || phase !== 'idle') && (
                <button
                  type="button"
                  onClick={resetDemo}
                  className="inline-flex items-center gap-1 text-[#94A3B8] hover:text-[#F8FAFC] transition-colors"
                  aria-label="Reset demo"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              )}
            </div>

            {/* Transcript / Output Display */}
            <div className="flex-1 flex items-center">
              <AnimatePresence mode="wait">
                {displayMode === 'preview' && phase === 'idle' && (
                  <motion.div
                    key={`preview-${scenario.id}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
                    className="space-y-3 w-full"
                  >
                    <p className="text-[15px] sm:text-[16px] text-[#94A3B8]/55 line-through decoration-white/15 font-sans">
                      &ldquo;{scenario.rawWords.join(' ')}&rdquo;
                    </p>
                    <div className="flex items-start gap-2">
                      <p className="font-display text-[22px] sm:text-[28px] leading-[1.25] tracking-[-0.025em] text-[#F8FAFC] whitespace-pre-line">
                        {scenario.cleanText}
                        <span className="inline-block w-[2px] h-[0.95em] bg-[#10B981] align-middle ml-1.5 rounded-full caret-blink" />
                      </p>
                    </div>
                  </motion.div>
                )}

                {displayMode === 'raw' && (phase === 'listening' || phase === 'cleaning') && (
                  <motion.div
                    key={`raw-${scenario.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, filter: 'blur(4px)' }}
                    transition={{ duration: 0.25, ease: EASE_WEIGHTED }}
                    className="w-full"
                  >
                    <p
                      className={`font-sans text-[20px] sm:text-[25px] leading-[1.45] tracking-[-0.015em] transition-opacity duration-300 ${
                        phase === 'cleaning' ? 'text-[#94A3B8]/60' : 'text-[#94A3B8]'
                      }`}
                    >
                      {rawVisibleText}
                      {phase === 'listening' && (
                        <span className="inline-block w-[2px] h-[0.95em] bg-[#10B981] align-middle ml-1.5 rounded-full caret-blink" />
                      )}
                    </p>
                  </motion.div>
                )}

                {displayMode === 'clean' && (
                  <motion.div
                    key={`clean-${scenario.id}`}
                    initial={{ opacity: 0, y: 8, filter: 'blur(3px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.38, ease: EASE_WEIGHTED }}
                    className="w-full space-y-2.5"
                  >
                    <p className="text-[13.5px] font-mono text-[#94A3B8]/50 line-through decoration-white/15">
                      {scenario.rawWords.join(' ')}
                    </p>
                    <p className="font-display text-[23px] sm:text-[30px] leading-[1.24] tracking-[-0.025em] text-[#F8FAFC] whitespace-pre-line">
                      {scenario.cleanText}
                      <span className="inline-block w-[2px] h-[0.95em] bg-[#10B981] align-middle ml-1.5 rounded-full caret-blink" />
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* FLOATING DYNAMIC ISLAND PILL — Z-elevated, EXACT 3B Collapse Fix */}
        <div
          className="relative z-20 -mt-5 flex justify-center pointer-events-none"
          style={{ transform: 'translateZ(42px)' }}
        >
          <motion.div
            layout
            transition={{
              layout: { duration: 0.4, ease: EASE_WEIGHTED },
            }}
            role="status"
            aria-live="polite"
            className={`pointer-events-auto relative inline-flex items-center justify-center rounded-full bg-[#07080A]/95 border backdrop-blur-xl shadow-[0_14px_40px_-8px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] overflow-hidden ${
              phase === 'idle'
                ? 'w-[34px] h-[34px] px-0 gap-0 border-white/[0.14]'
                : phase === 'listening'
                ? 'h-[40px] px-4 gap-3 border-[#10B981]/35 shadow-[0_14px_40px_-8px_rgba(0,0,0,0.95),0_0_24px_-6px_rgba(16,185,129,0.28)]'
                : phase === 'cleaning'
                ? 'h-[40px] px-4 gap-2.5 border-white/[0.14]'
                : 'h-[40px] px-3.5 gap-2 border-[#10B981]/45'
            }`}
          >
            {/*
              EXACT 3B COLLAPSE FIX:
              In idle state, ONLY the emerald dot exists in the DOM with w-[34px] h-[34px] px-0 gap-0.
              Zero trailing padding, zero dead space, zero ghost margins.
            */}
            {phase === 'idle' && (
              <motion.span
                key="idle-dot"
                layout="position"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.28, ease: EASE_WEIGHTED }}
                className="block w-2.5 h-2.5 rounded-full bg-[#10B981] emerald-dot-idle shrink-0"
                title="Blurt ready"
              />
            )}

            {phase === 'listening' && (
              <motion.div
                key="listening-content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
                className="flex items-center gap-3 whitespace-nowrap"
              >
                <span className="block w-2.5 h-2.5 rounded-full bg-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.85)] animate-pulse shrink-0" />

                {/* Monochrome waveform bars */}
                <div className="flex items-center gap-[3px] h-6" aria-hidden="true">
                  {WAVE_BARS.map((bar, i) => (
                    <motion.span
                      key={i}
                      className="w-[2.5px] rounded-full bg-[#F8FAFC]"
                      animate={{
                        height: [bar.min, bar.max, Math.round(bar.min * 1.25), Math.round(bar.max * 0.7), bar.min],
                      }}
                      transition={{
                        duration: bar.dur,
                        delay: bar.delay,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                    />
                  ))}
                </div>

                {/* Live JetBrains Mono timer */}
                <span className="font-mono text-[12px] font-medium tabular-nums text-[#F8FAFC]/90 min-w-[49px] text-right">
                  {formatTimer(elapsedMs)}
                </span>

                {lockedHandsFree && (
                  <Lock className="w-3 h-3 text-[#10B981] shrink-0" aria-label="Hands-free lock" />
                )}
              </motion.div>
            )}

            {phase === 'cleaning' && (
              <motion.div
                key="cleaning-content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
                className="flex items-center gap-2.5 whitespace-nowrap"
              >
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'linear' }}
                  className="block w-3.5 h-3.5 rounded-full border-[1.75px] border-white/20 border-t-[#10B981] shrink-0"
                />
                <span className="text-[12.5px] font-medium tracking-[-0.01em] shimmer-text">
                  Cleaning…
                </span>
              </motion.div>
            )}

            {phase === 'done' && (
              <motion.div
                key="done-content"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, ease: EASE_WEIGHTED }}
                className="flex items-center gap-2 whitespace-nowrap"
              >
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#10B981]/20 text-[#10B981]">
                  <Check className="w-3 h-3 stroke-[2.75]" />
                </span>
                <span className="text-[12.5px] font-medium text-[#F8FAFC]">Inserted</span>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* 3D SCULPTED MECHANICAL KEYCAP */}
        <div
          className="relative z-10 mt-7 flex flex-col items-center gap-3.5"
          style={{ transform: 'translateZ(50px)' }}
        >
          <div className="relative flex items-center justify-center">
            {/* Subtle radar acoustic rings radiating from the keycap */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-[-10px] rounded-[28px] border transition-colors duration-300 keycap-ring-pulse ${
                phase === 'listening' ? 'border-[#10B981]/50' : 'border-white/[0.12]'
              }`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-[-10px] rounded-[28px] border transition-colors duration-300 keycap-ring-pulse-delayed ${
                phase === 'listening' ? 'border-[#10B981]/35' : 'border-white/[0.08]'
              }`}
            />

            {/* Soft radial emerald ring under keycap when active */}
            <motion.div
              aria-hidden="true"
              animate={{
                opacity: phase === 'listening' ? 0.75 : isPressed ? 0.55 : 0.16,
                scale: phase === 'listening' ? 1.15 : 1,
              }}
              transition={{ duration: 0.35, ease: EASE_WEIGHTED }}
              className="pointer-events-none absolute -inset-4 rounded-[28px] blur-2xl"
              style={{
                background: 'radial-gradient(circle, rgba(16,185,129,0.55) 0%, transparent 70%)',
              }}
            />

            {/* Sculpted Keycap Button */}
            <motion.button
              type="button"
              onPointerDown={handleKeyDownPress}
              onPointerUp={handleKeyUpRelease}
              onPointerLeave={() => {
                if (isPressed && !lockedHandsFree) handleKeyUpRelease();
              }}
              onPointerCancel={handleKeyUpRelease}
              aria-label="Hold to dictate demo. Press and hold or double-tap to lock hands-free."
              animate={{
                y: isPressed || lockedHandsFree ? 5 : 0,
              }}
              transition={{ duration: 0.1, ease: EASE_WEIGHTED }}
              className="relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]/60 rounded-[20px] cursor-pointer touch-none"
            >
              {/* Keycap skirt / base */}
              <div
                className={`relative rounded-[20px] p-[2px] transition-all duration-200 ${
                  isPressed || lockedHandsFree || phase === 'listening'
                    ? 'bg-gradient-to-b from-[#10B981]/70 via-[#10B981]/25 to-[#0B0D11] shadow-[0_3px_0_#0A0C10,0_10px_28px_-6px_rgba(16,185,129,0.45)]'
                    : 'bg-gradient-to-b from-white/20 via-white/[0.06] to-[#0A0C10] shadow-[0_7px_0_#0A0C10,0_9px_0_rgba(255,255,255,0.05),0_20px_38px_-10px_rgba(0,0,0,0.95)] group-hover:from-white/25'
                }`}
              >
                {/* Inner sculpted matte obsidian cap */}
                <div className="relative w-52 sm:w-60 h-[66px] rounded-[18px] bg-gradient-to-b from-[#181B22] via-[#101218] to-[#0B0D11] border border-white/[0.06] flex items-center justify-between px-5 overflow-hidden">
                  {/* Top concave dish highlight */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-3 top-1 h-7 rounded-t-[14px] bg-gradient-to-b from-white/[0.07] to-transparent"
                  />

                  <div className="relative z-10 flex items-center gap-2.5">
                    <span
                      className={`inline-block w-2 h-2 rounded-full transition-all duration-200 ${
                        phase === 'listening' || lockedHandsFree
                          ? 'bg-[#10B981] shadow-[0_0_10px_#10B981]'
                          : 'bg-white/25 group-hover:bg-[#10B981]/70'
                      }`}
                    />
                    <span className="font-mono text-[13px] font-medium tracking-tight text-[#F8FAFC]">
                      {phase === 'listening'
                        ? lockedHandsFree
                          ? 'Locked — Tap'
                          : 'Listening…'
                        : 'Hold Space'}
                    </span>
                  </div>

                  {/* Minimal keycap globe/fn legend */}
                  <span className="relative z-10 font-mono text-[11px] text-[#94A3B8]/80 px-1.5 py-0.5 rounded border border-white/[0.08] bg-black/30">
                    fn
                  </span>
                </div>
              </div>
            </motion.button>
          </div>

          <p className="font-mono text-[11.5px] text-[#94A3B8]/65 text-center">
            Hold keycap or <span className="text-[#F8FAFC]/80">Space</span> · Tap to run · Double-tap to lock
          </p>
        </div>
      </motion.div>
    </div>
  );
}
