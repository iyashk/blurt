import React from 'react';
import { motion } from 'framer-motion';
import {
  Ban,
  Github,
  GlobeLock,
  KeyRound,
  Keyboard,
  Mic,
} from 'lucide-react';
import { REVEAL_VIEWPORT, fadeUp } from '../lib/motion';

const NEVER_LIST = [
  'Never routes your audio through our servers — there are none.',
  'Never saves, logs, or trains on your voice recordings.',
  'Never sends analytics, crash beacons, or hidden telemetry.',
  'Never asks you to sign up, log in, or enter a credit card.',
];

const PERMISSIONS = [
  {
    icon: Mic,
    title: 'Microphone',
    detail: 'Activated strictly while you hold your hotkey or engage Hands-Free Lock.',
  },
  {
    icon: Keyboard,
    title: 'Accessibility',
    detail: 'Used solely to listen for your global hotkey and insert text at your cursor.',
  },
  {
    icon: KeyRound,
    title: 'macOS Keychain',
    detail: 'Your Groq API key stays encrypted on-device — never written to plaintext files.',
  },
  {
    icon: GlobeLock,
    title: 'Direct Mac → Groq',
    detail: 'The only network request Blurt ever makes goes straight to api.groq.com.',
  },
];

export default function PrivacySection() {
  return (
    <section
      id="privacy"
      className="relative py-28 sm:py-36 border-t border-white/[0.06] overflow-x-clip"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left: What Blurt Never Does */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={REVEAL_VIEWPORT}
            className="lg:col-span-5"
          >
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#10B981] mb-4">
              Privacy &amp; Trust
            </p>
            <h2 className="font-display font-bold text-[34px] sm:text-[46px] leading-[1.06] tracking-[-0.035em] text-[#F8FAFC]">
              What Blurt never does.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.6] text-[#94A3B8]">
              Voice dictation touches your most private thoughts. Blurt is intentionally
              boring, transparent, and auditable line by line.
            </p>

            <ul className="mt-8 space-y-4">
              {NEVER_LIST.map((line) => (
                <li
                  key={line}
                  className="flex items-start gap-3 text-[15px] leading-[1.5] text-[#F8FAFC]/88"
                >
                  <Ban className="w-4 h-4 text-[#10B981] shrink-0 mt-1" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <a
              href="https://github.com/iyashk/blurt"
              target="_blank"
              rel="noreferrer"
              className="mt-9 inline-flex items-center gap-2 text-[13.5px] font-medium text-[#F8FAFC] hover:text-[#10B981] transition-colors border-b border-white/[0.15] hover:border-[#10B981]/50 pb-1"
            >
              <Github className="w-4 h-4" />
              <span>Audit the source code on GitHub</span>
            </a>
          </motion.div>

          {/* Right: Permission & Architecture Grid */}
          <div className="lg:col-span-7 space-y-4">
            {/* Animated Direct-to-Groq Data Flow Visualizer */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={REVEAL_VIEWPORT}
              className="relative glass-card rounded-2xl p-5 sm:p-6 overflow-hidden"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] card-top-glint opacity-60"
              />
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#94A3B8]/80">
                  Live Network Path
                </span>
                <span className="font-mono text-[11px] text-[#10B981]">
                  0 intermediary hops
                </span>
              </div>
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="shrink-0 px-3.5 py-2 rounded-xl bg-black/45 border border-white/[0.08] font-mono text-[12px] text-[#F8FAFC]">
                  Your Mac
                </div>
                <div className="relative flex-1 h-[2px] bg-white/[0.09] rounded-full overflow-hidden">
                  <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#10B981] to-transparent track-pulse-beam" />
                </div>
                <div className="shrink-0 px-2.5 py-1 rounded-md border border-[#10B981]/30 bg-[#10B981]/10 font-mono text-[10.5px] text-[#10B981] hidden sm:block">
                  Direct TLS
                </div>
                <div className="relative flex-1 h-[2px] bg-white/[0.09] rounded-full overflow-hidden hidden sm:block">
                  <div
                    className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#10B981] to-transparent track-pulse-beam"
                    style={{ animationDelay: '1.1s' }}
                  />
                </div>
                <div className="shrink-0 px-3.5 py-2 rounded-xl bg-black/45 border border-[#10B981]/35 font-mono text-[12px] text-[#F8FAFC]">
                  api.groq.com
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PERMISSIONS.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={REVEAL_VIEWPORT}
                    custom={i * 0.06}
                    whileHover={{ y: -3 }}
                    className="glass-card-subtle rounded-2xl p-6 hover:border-[#10B981]/28 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-5">
                      <Icon className="w-4 h-4 text-[#10B981]" />
                    </div>
                    <h3 className="font-display font-semibold text-[18px] tracking-[-0.02em] text-[#F8FAFC]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-[#94A3B8]">
                      {item.detail}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
