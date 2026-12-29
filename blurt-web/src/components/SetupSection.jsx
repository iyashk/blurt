import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ExternalLink, KeyRound, Keyboard, ShieldCheck, Terminal } from 'lucide-react';
import { REVEAL_VIEWPORT, fadeUp } from '../lib/motion';

const STEPS = [
  {
    num: '01',
    title: 'Install Blurt',
    desc: 'Run the one-line curl command or download the .dmg straight from GitHub Releases.',
    icon: Terminal,
    meta: 'curl | bash  or  .dmg',
  },
  {
    num: '02',
    title: 'Grant Permissions',
    desc: 'Allow Microphone to hear your voice and Accessibility so text lands at your cursor.',
    icon: ShieldCheck,
    meta: 'macOS System Settings',
  },
  {
    num: '03',
    title: 'Paste Free Groq Key',
    desc: 'Create a free key in 20 seconds at console.groq.com. Stored encrypted in your Keychain.',
    icon: KeyRound,
    meta: 'console.groq.com',
    href: 'https://console.groq.com',
  },
  {
    num: '04',
    title: 'Hold Hotkey & Blurt',
    desc: 'Hold fn (or any key you pick), speak naturally, and release. Clean text appears instantly.',
    icon: Keyboard,
    meta: 'Double-tap to lock',
  },
];

export default function SetupSection() {
  const stripRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: stripRef,
    offset: ['start 85%', 'end 55%'],
  });
  const lineScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="setup"
      ref={stripRef}
      className="relative py-28 sm:py-36 border-t border-white/[0.06] overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={REVEAL_VIEWPORT}
          className="max-w-2xl mx-auto text-center"
        >
          <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#10B981] mb-4">
            2-Minute Setup
          </p>
          <h2 className="font-display font-bold text-[36px] sm:text-[50px] leading-[1.06] tracking-[-0.035em] text-[#F8FAFC]">
            From terminal to talking in four steps.
          </h2>
        </motion.div>

        <div className="relative mt-16">
          {/* Desktop connecting progress track with live travelling pulse */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-7 left-[10%] right-[10%] h-px bg-white/[0.08] overflow-hidden"
          >
            <motion.div
              style={{ scaleX: lineScaleX, transformOrigin: 'left center' }}
              className="relative h-full bg-[#10B981]/80 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
            />
            <div className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-[#34D399] to-transparent track-pulse-beam" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={REVEAL_VIEWPORT}
                  custom={i * 0.08}
                  className="relative flex flex-col"
                >
                  {/* Step node */}
                  <div className="relative z-10 flex items-center justify-between lg:justify-start gap-3 mb-5">
                    <div className="w-14 h-14 rounded-2xl bg-[#0E1015] border border-white/[0.1] flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                      <Icon className="w-5 h-5 text-[#10B981]" />
                    </div>
                    <span className="font-mono text-[12px] text-[#94A3B8]/65">
                      {step.num}
                    </span>
                  </div>

                  {/* Step card */}
                  <motion.div
                    whileHover={{ y: -4 }}
                    transition={{ duration: 0.22 }}
                    className="group flex-1 glass-card-subtle rounded-2xl p-5 hover:border-[#10B981]/30 transition-colors"
                  >
                    <h3 className="font-display font-semibold text-[18px] tracking-[-0.02em] text-[#F8FAFC]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#94A3B8]">
                      {step.desc}
                    </p>
                    <div className="mt-4 pt-3 border-t border-white/[0.06]">
                      {step.href ? (
                        <a
                          href={step.href}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[#10B981] hover:text-[#34D399] transition-colors"
                        >
                          <span>{step.meta}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="font-mono text-[11.5px] text-[#94A3B8]/70">
                          {step.meta}
                        </span>
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
