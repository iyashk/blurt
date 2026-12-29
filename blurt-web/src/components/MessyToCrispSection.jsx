import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Check, Lock, Sparkles } from 'lucide-react';
import { EASE_WEIGHTED, REVEAL_VIEWPORT, fadeUp } from '../lib/motion';

const EXAMPLES = [
  {
    id: 'backtracking',
    label: 'Backtracking',
    badge: 'Self-Correction',
    rawParts: [
      { text: 'Let’s push the demo to ', dim: false },
      { text: '2pm,', dim: true },
      { text: ' actually ', dim: true },
      { text: '3pm', dim: false },
      { text: ' tomorrow.', dim: false },
    ],
    clean: 'Let’s push the demo to 3pm tomorrow.',
    hint: 'Retracted phrasing is discarded automatically.',
  },
  {
    id: 'lists',
    label: 'Smart Lists',
    badge: 'Voice Formatting',
    rawParts: [
      { text: 'first ', dim: true },
      { text: 'audit keyboard focus ', dim: false },
      { text: 'new line ', dim: true },
      { text: 'second ', dim: true },
      { text: 'verify notch collapse ', dim: false },
      { text: 'new line ', dim: true },
      { text: 'third ', dim: true },
      { text: 'tag release ', dim: false },
      { text: 'press enter', dim: true },
    ],
    clean: '1. Audit keyboard focus\n2. Verify notch collapse\n3. Tag release',
    hint: 'Spoken structure commands render as clean formatted text.',
  },
  {
    id: 'fillers',
    label: 'Filler Removal',
    badge: 'Natural Speech',
    rawParts: [
      { text: 'uh so basically ', dim: true },
      { text: 'I think we should, ', dim: false },
      { text: 'like, ', dim: true },
      { text: 'keep the pipeline zero-telemetry ', dim: false },
      { text: 'you know', dim: true },
    ],
    clean: 'I think we should keep the pipeline zero-telemetry.',
    hint: 'Pauses, filler words, and rambling collapse into tight prose.',
  },
  {
    id: 'snippets',
    label: 'Snippets',
    badge: 'Instant Expand',
    rawParts: [
      { text: 'drop my ', dim: false },
      { text: 'booking link', dim: true },
      { text: ' and wrap up.', dim: false },
    ],
    clean: 'Grab a slot at cal.com/yash/30min and let’s wrap up.',
    hint: 'Define custom vocabulary and spoken shortcuts once.',
  },
];

export default function MessyToCrispSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const cardRef = useRef(null);
  const item = EXAMPLES[activeIdx];

  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start end', 'end start'],
  });
  const rotateX = useTransform(scrollYProgress, [0, 0.45, 1], [6, 0, -4]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [28, 0, -14]);

  return (
    <section className="relative py-28 sm:py-36 border-t border-white/[0.06] overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={REVEAL_VIEWPORT}
          className="max-w-2xl mx-auto text-center"
        >
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#10B981] mb-4">
            Thought-to-Text Engine
          </p>
          <h2 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.035em] text-[#F8FAFC]">
            Messy thoughts. Crisp text.
          </h2>
          <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.6] text-[#94A3B8]">
            Think out loud, change your mind mid-sentence, stumble over words. Blurt cleans
            the transcript before it ever touches your cursor.
          </p>
        </motion.div>

        {/* Monochrome Mode Selector */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-1.5">
          {EXAMPLES.map((ex, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={ex.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`relative px-4 py-2 rounded-full text-[13px] font-medium transition-colors duration-200 ${
                  active ? 'text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="messy-tab-pill"
                    transition={{ duration: 0.35, ease: EASE_WEIGHTED }}
                    className="absolute inset-0 rounded-full bg-[#13161D] border border-white/[0.12]"
                  />
                )}
                <span className="relative z-10">{ex.label}</span>
              </button>
            );
          })}
        </div>

        {/* 3D Split Comparison Card */}
        <div ref={cardRef} className="mt-10 perspective-1200">
          <motion.div
            style={{ rotateX, y, transformStyle: 'preserve-3d' }}
            className="relative glass-card rounded-2xl overflow-hidden will-change-transform"
          >
            {/* Subtle top animated hairline glint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[1px] card-top-glint opacity-70 z-10"
            />

            {/* Floating bridge arrow between spoken input & clean output (desktop) */}
            <motion.div
              key={`bridge-${item.id}`}
              initial={{ scale: 0.78, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: EASE_WEIGHTED }}
              aria-hidden="true"
              className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#07080A] border border-[#10B981]/40 items-center justify-center shadow-[0_0_22px_-4px_rgba(16,185,129,0.5)]"
            >
              <ArrowRight className="w-4 h-4 text-[#10B981]" />
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.07]">
              {/* Left: Raw spoken */}
              <div className="p-7 sm:p-10 flex flex-col justify-between min-h-[230px]">
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-[#94A3B8]/70">
                    Spoken Input
                  </span>
                  <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full border border-white/[0.08] bg-white/[0.03] text-[#94A3B8]">
                    Raw Audio
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={`raw-${item.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.28, ease: EASE_WEIGHTED }}
                    className="text-[20px] sm:text-[23px] leading-[1.45] text-[#F8FAFC]/80 font-sans"
                  >
                    &ldquo;
                    {item.rawParts.map((part, i) => (
                      <span
                        key={i}
                        className={
                          part.dim
                            ? 'text-[#94A3B8]/55 line-through decoration-white/25'
                            : 'text-[#F8FAFC]/85'
                        }
                      >
                        {part.text}
                      </span>
                    ))}
                    &rdquo;
                  </motion.p>
                </AnimatePresence>

                <p className="mt-7 font-mono text-[11.5px] text-[#94A3B8]/60 flex items-center gap-2">
                  <span>Processed directly via Groq Whisper + LLM cleanup</span>
                </p>
              </div>

              {/* Right: Clean inserted */}
              <div className="relative p-7 sm:p-10 flex flex-col justify-between min-h-[230px] bg-white/[0.015]">
                <div className="flex items-center justify-between mb-6">
                  <span className="font-mono text-[11.5px] uppercase tracking-[0.1em] text-[#10B981]">
                    At Your Cursor
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-0.5 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]">
                    <Check className="w-3 h-3 stroke-[2.5]" />
                    {item.badge}
                  </span>
                </div>

                <AnimatePresence mode="wait">
                  <motion.p
                    key={`clean-${item.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
                    className="font-display text-[22px] sm:text-[26px] leading-[1.3] tracking-[-0.02em] text-[#F8FAFC] whitespace-pre-line"
                  >
                    {item.clean}
                    <span className="inline-block w-[2px] h-[0.92em] bg-[#10B981] align-middle ml-1.5 rounded-full caret-blink" />
                  </motion.p>
                </AnimatePresence>

                <p className="mt-7 font-mono text-[11.5px] text-[#94A3B8]/70 flex items-center gap-1.5">
                  <ArrowRight className="w-3.5 h-3.5 text-[#10B981]" />
                  <span>{item.hint}</span>
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Concise paired highlights: Command Mode + Hands-Free Lock */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={REVEAL_VIEWPORT}
            custom={0.05}
            whileHover={{ y: -3 }}
            className="group relative glass-card-subtle rounded-2xl p-6 sm:p-7 flex items-start gap-4 hover:border-[#10B981]/25 transition-colors overflow-hidden"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] group-hover:border-[#10B981]/35 flex items-center justify-center shrink-0 transition-colors">
              <Sparkles className="w-4 h-4 text-[#10B981]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-semibold text-[18px] text-[#F8FAFC] tracking-[-0.02em]">
                  Command Mode
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-white/[0.08] text-[#94A3B8]">
                  Edit in place
                </span>
              </div>
              <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#94A3B8]">
                Highlight any text, hold your hotkey, and speak an instruction —{' '}
                <span className="text-[#F8FAFC]/85">&ldquo;make this more concise&rdquo;</span>{' '}
                or <span className="text-[#F8FAFC]/85">&ldquo;turn into bullet points.&rdquo;</span>
              </p>
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={REVEAL_VIEWPORT}
            custom={0.12}
            whileHover={{ y: -3 }}
            className="group relative glass-card-subtle rounded-2xl p-6 sm:p-7 flex items-start gap-4 hover:border-[#10B981]/25 transition-colors overflow-hidden"
          >
            <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] group-hover:border-[#10B981]/35 flex items-center justify-center shrink-0 transition-colors">
              <Lock className="w-4 h-4 text-[#10B981]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-semibold text-[18px] text-[#F8FAFC] tracking-[-0.02em]">
                  Hands-Free Lock
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded border border-white/[0.08] text-[#94A3B8]">
                  2× tap hotkey
                </span>
              </div>
              <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#94A3B8]">
                Double-tap your hotkey to lock recording on for long brain dumps. Tap once
                again when you&rsquo;re done — zero finger fatigue.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
