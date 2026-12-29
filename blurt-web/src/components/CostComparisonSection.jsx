import React from 'react';
import { motion } from 'framer-motion';
import { Check, Minus } from 'lucide-react';
import { REVEAL_VIEWPORT, fadeUp } from '../lib/motion';

const PAID_ROWS = [
  '2,000-word weekly free cap',
  'Audio routed through vendor cloud servers',
  'Account required & usage tracked',
  'Closed-source binary you cannot inspect',
  'Subscription creep to unlock basics',
];

const BLURT_ROWS = [
  '~28,800s/day (~8 hrs) free via your Groq key',
  'Direct Mac → Groq connection, zero middleman',
  'No account, no login, zero telemetry',
  '100% open source on GitHub',
  'Native macOS speed with Keychain storage',
];

export default function CostComparisonSection() {
  return (
    <section className="relative py-28 sm:py-36 border-t border-white/[0.06] overflow-x-clip">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={REVEAL_VIEWPORT}
          className="max-w-2xl mx-auto text-center"
        >
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#10B981] mb-4">
            Transparent Economics
          </p>
          <h2 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.035em] text-[#F8FAFC]">
            Why it&rsquo;s $0 forever.
          </h2>
          <p className="mt-5 text-[16px] sm:text-[17.5px] leading-[1.6] text-[#94A3B8]">
            You shouldn&rsquo;t pay $15 every month to rent someone else&rsquo;s API key.
            Blurt connects your Mac straight to Groq&rsquo;s generous free tier.
          </p>
        </motion.div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {/* Paid Dictation Apps */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={REVEAL_VIEWPORT}
            custom={0.05}
            className="glass-card-subtle rounded-2xl p-7 sm:p-9 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-[20px] tracking-[-0.02em] text-[#94A3B8]">
                  Paid Dictation Apps
                </h3>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]/60">
                  Typical
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-1.5">
                <span className="font-display font-bold text-[44px] leading-none tracking-[-0.04em] text-[#F8FAFC]/65">
                  $15
                </span>
                <span className="text-[14px] text-[#94A3B8]/70">/ month</span>
              </div>
              <p className="mt-2 font-mono text-[12px] text-[#94A3B8]/60">
                $180/year for text you already spoke
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-white/[0.06] pt-7">
                {PAID_ROWS.map((row) => (
                  <li key={row} className="flex items-start gap-3 text-[14.5px] text-[#94A3B8]/80">
                    <Minus className="w-4 h-4 text-white/25 shrink-0 mt-0.5" />
                    <span>{row}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>

          {/* Blurt */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={REVEAL_VIEWPORT}
            custom={0.12}
            whileHover={{ y: -4 }}
            className="relative glass-card rounded-2xl p-7 sm:p-9 flex flex-col justify-between border-[#10B981]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_64px_-24px_rgba(16,185,129,0.25)] overflow-hidden"
          >
            {/* Moving hairline emerald top glint */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] card-top-glint"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full blur-3xl opacity-25"
              style={{ background: 'radial-gradient(circle, #10B981, transparent 70%)' }}
            />
            <div className="relative z-10">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-semibold text-[20px] tracking-[-0.02em] text-[#F8FAFC]">
                  Blurt
                </h3>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-[#10B981]/12 border border-[#10B981]/30 text-[#10B981]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                  Open Source
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-2">
                <span className="font-display font-bold text-[44px] leading-none tracking-[-0.04em] text-[#F8FAFC]">
                  $0
                </span>
                <span className="text-[14px] text-[#94A3B8]">forever</span>
              </div>
              <p className="mt-2 font-mono text-[12px] text-[#10B981]">
                Bring your own free Groq API key
              </p>

              <ul className="mt-8 space-y-3.5 border-t border-white/[0.08] pt-7">
                {BLURT_ROWS.map((row) => (
                  <li key={row} className="flex items-start gap-3 text-[14.5px] text-[#F8FAFC]/90">
                    <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#10B981]/15 text-[#10B981] shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[2.75]" />
                    </span>
                    <span>{row}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
