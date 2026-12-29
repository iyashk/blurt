import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, Github, Terminal } from 'lucide-react';
import { EASE_WEIGHTED } from '../lib/motion';
import InteractiveDemo from './InteractiveDemo';

const CURL_CMD = 'curl -fsSL https://getblurt.pages.dev/install.sh | bash';

const HERO_SPECS = [
  { value: '~0.4s', label: 'Avg. transcription latency' },
  { value: '28,800s', label: 'Free audio daily via Groq' },
  { value: '100%', label: 'Keychain-encrypted API key' },
  { value: '0', label: 'Middleman servers or trackers' },
];

export default function Hero() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CURL_CMD);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = CURL_CMD;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section
      id="install"
      className="relative pt-28 sm:pt-36 pb-20 sm:pb-28 overflow-x-clip"
    >
      {/* Subtle monochrome top radial illumination + dot-grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dot-grid dot-grid-masked opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-140px] left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full blur-3xl opacity-55"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.065) 0%, rgba(16,185,129,0.045) 38%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        {/* Centered Headline Block */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
          {/* Top monochrome pill badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_WEIGHTED }}
            className="inline-flex items-center gap-2 sm:gap-2.5 px-3 sm:px-3.5 py-1.5 rounded-full border border-white/[0.1] bg-[#0E1015]/85 backdrop-blur-md whitespace-nowrap text-[11px] sm:text-[12px] font-medium text-[#94A3B8] mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-[#10B981] emerald-dot-idle shrink-0" />
            <span>Free &amp; Open Source</span>
            <span className="text-white/20">·</span>
            <span>macOS 14+ · M-series &amp; Intel</span>
            <span className="text-white/20 hidden sm:inline">·</span>
            <span className="hidden sm:inline text-[#F8FAFC]/85">Zero Middleman</span>
          </motion.div>

          {/* Display Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.06, ease: EASE_WEIGHTED }}
            className="font-display font-bold text-[44px] sm:text-[64px] md:text-[74px] leading-[1.02] tracking-[-0.04em] text-[#F8FAFC]"
          >
            Hold a key.
            <br />
            <span className="text-[#F8FAFC]/90">Blurt it out.</span>
          </motion.h1>

          {/* Muted subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: EASE_WEIGHTED }}
            className="mt-6 text-[17px] sm:text-[19px] leading-[1.55] text-[#94A3B8] max-w-xl"
          >
            Clean text lands wherever your cursor is. 3× faster than typing,{' '}
            <span className="text-[#F8FAFC]">$0 forever</span>, ~8 hours/day free via
            your own Groq key.
          </motion.p>

          {/* CrushPaper-style Install Block */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: EASE_WEIGHTED }}
            className="mt-9 w-full max-w-xl"
          >
            <div className="relative glass-card rounded-xl p-1.5 pl-4 flex items-center gap-3 group hover:border-white/[0.16] transition-colors duration-200 overflow-hidden">
              {/* Subtle moving emerald hairline glint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] card-top-glint opacity-70"
              />
              <Terminal className="w-4 h-4 text-[#10B981] shrink-0" />
              <code className="flex-1 text-left font-mono text-[12px] sm:text-[13px] text-[#F8FAFC]/90 overflow-x-auto whitespace-nowrap py-2 scrollbar-none">
                <span className="text-[#94A3B8]/70 mr-1.5">$</span>
                {CURL_CMD}
              </code>
              <button
                type="button"
                onClick={handleCopy}
                aria-label={copied ? 'Command copied' : 'Copy install command'}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium transition-all duration-200 ${
                  copied
                    ? 'bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/35'
                    : 'bg-white/[0.06] hover:bg-white/[0.11] text-[#F8FAFC] border border-white/[0.08]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-3 font-mono text-[11.5px] text-[#94A3B8]/70">
              Press <span className="text-[#F8FAFC]/80">⌘ Space</span> → Terminal → paste &amp; Enter
            </p>

            {/* Secondary action buttons */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="https://github.com/iyashk/blurt/releases/latest"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13.5px] font-semibold bg-[#F8FAFC] text-[#07080A] hover:bg-white/90 transition-all duration-200"
              >
                <Download className="w-4 h-4" />
                <span>Download .dmg</span>
              </a>
              <a
                href="https://github.com/iyashk/blurt"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13.5px] font-medium text-[#F8FAFC] bg-[#0E1015] border border-white/[0.1] hover:border-white/[0.2] hover:bg-[#13161D] transition-all duration-200"
              >
                <Github className="w-4 h-4" />
                <span>View on GitHub</span>
              </a>
            </div>

            <p className="mt-4 text-[12px] leading-[1.6] text-[#94A3B8]/80">
              Using the .dmg? If macOS blocks the first launch, go to System Settings → Privacy
              &amp; Security → <span className="text-[#F8FAFC]/85">Open Anyway</span>.
            </p>
          </motion.div>
        </div>

        {/* Centered 3D Interactive Keycap + Floating Dynamic Island Pill */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: EASE_WEIGHTED }}
        >
          <InteractiveDemo />
        </motion.div>

        {/* Grounding Micro-Stats Ribbon */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.44, ease: EASE_WEIGHTED }}
          className="mt-16 sm:mt-20 max-w-4xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4"
        >
          {HERO_SPECS.map((spec, idx) => (
            <motion.div
              key={spec.label}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
              className="group relative glass-card-subtle rounded-xl px-4 py-4 sm:px-5 sm:py-5 text-center overflow-hidden hover:border-[#10B981]/25 transition-colors"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#10B981]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              />
              <motion.p
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 0.5 + idx * 0.06, ease: EASE_WEIGHTED }}
                className="font-display font-bold text-[24px] sm:text-[28px] leading-none tracking-[-0.03em] text-[#F8FAFC]"
              >
                {spec.value}
              </motion.p>
              <p className="mt-2 font-mono text-[11px] leading-[1.35] text-[#94A3B8]/80">
                {spec.label}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
