import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, Github, Terminal } from 'lucide-react';
import { EASE_WEIGHTED, REVEAL_VIEWPORT, fadeUp } from '../lib/motion';

const CURL_CMD = 'curl -fsSL https://getblurt.pages.dev/install.sh | bash';

export default function FinalCta() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(CURL_CMD);
    } catch {
      const el = document.createElement('textarea');
      el.value = CURL_CMD;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="relative py-28 sm:py-36 border-t border-white/[0.06] overflow-x-clip">
      <div className="mx-auto max-w-4xl px-5 sm:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={REVEAL_VIEWPORT}
          className="relative glass-card rounded-3xl px-6 sm:px-14 py-14 sm:py-20 text-center overflow-hidden"
        >
          {/* Animated top glint & subtle floor glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-[1.5px] card-top-glint"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[280px] rounded-full blur-3xl opacity-30"
            style={{ background: 'radial-gradient(ellipse, #10B981, transparent 70%)' }}
          />

          {/* Floating app icon with acoustic rings */}
          <div className="relative mx-auto w-20 h-20 mb-8 flex items-center justify-center">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-6px] rounded-[24px] border border-[#10B981]/30 keycap-ring-pulse"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-6px] rounded-[24px] border border-white/[0.12] keycap-ring-pulse-delayed"
            />
            <motion.img
              src="/icon.png"
              alt="Blurt app icon"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative z-10 w-20 h-20 rounded-[18px] ring-1 ring-white/15 shadow-[0_20px_50px_-12px_rgba(16,185,129,0.45)] object-cover"
            />
          </div>

          <h2 className="relative z-10 font-display font-bold text-[34px] sm:text-[50px] leading-[1.04] tracking-[-0.035em] text-[#F8FAFC]">
            Stop typing what you
            <br />
            could just say.
          </h2>
          <p className="relative z-10 mt-5 text-[16px] sm:text-[17.5px] text-[#94A3B8] max-w-lg mx-auto">
            Install in 10 seconds. Paste your free Groq key. Hold a key and blurt it out.
          </p>

          {/* Compact Copy Bar */}
          <div className="relative z-10 mt-9 max-w-xl mx-auto">
            <div className="rounded-xl bg-black/50 border border-white/[0.1] p-1.5 pl-4 flex items-center gap-3">
              <Terminal className="w-4 h-4 text-[#10B981] shrink-0" />
              <code className="flex-1 text-left font-mono text-[12px] sm:text-[13px] text-[#F8FAFC]/90 overflow-x-auto whitespace-nowrap py-2">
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
                    : 'bg-white/[0.07] hover:bg-white/[0.13] text-[#F8FAFC] border border-white/[0.08]'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Primary / Secondary actions */}
          <div className="relative z-10 mt-7 flex flex-wrap items-center justify-center gap-3">
            <motion.a
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2, ease: EASE_WEIGHTED }}
              href="https://github.com/iyashk/blurt/releases/latest"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13.5px] font-semibold bg-[#F8FAFC] text-[#07080A] hover:bg-white/90 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Download .dmg</span>
            </motion.a>
            <motion.a
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2, ease: EASE_WEIGHTED }}
              href="https://github.com/iyashk/blurt"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-[13.5px] font-medium text-[#F8FAFC] bg-[#0E1015] border border-white/[0.1] hover:border-white/[0.2] transition-colors"
            >
              <Github className="w-4 h-4" />
              <span>Star on GitHub</span>
            </motion.a>
          </div>

          <p className="relative z-10 mt-5 text-[12px] leading-[1.6] text-[#94A3B8]/80 max-w-lg mx-auto">
            Runs on Apple Silicon and Intel Macs with macOS 14+. If macOS blocks the .dmg version, go to
            System Settings → Privacy &amp; Security → Open Anyway.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
