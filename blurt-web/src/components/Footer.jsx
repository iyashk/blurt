import React from 'react';
import { Github } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] py-12 sm:py-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <img
            src="/icon.png"
            alt="Blurt icon"
            className="w-6 h-6 rounded-[6px] ring-1 ring-white/15 object-cover"
          />
          <span className="font-display font-semibold text-[15px] text-[#F8FAFC] tracking-[-0.02em]">
            Blurt
          </span>
          <span className="text-white/20">·</span>
          <span className="text-[13.5px] text-[#94A3B8]">
            Built for Mac. Free forever.
          </span>
        </div>

        <nav
          className="flex flex-wrap items-center justify-center gap-6 text-[13.5px] text-[#94A3B8]"
          aria-label="Footer"
        >
          <a
            href="https://github.com/iyashk/blurt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-[#F8FAFC] transition-colors"
          >
            <Github className="w-3.5 h-3.5" />
            <span>iyashk/blurt</span>
          </a>
          <a
            href="https://github.com/iyashk/blurt/blob/main/LICENSE"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#F8FAFC] transition-colors"
          >
            License
          </a>
          <a
            href="https://console.groq.com"
            target="_blank"
            rel="noreferrer"
            className="hover:text-[#F8FAFC] transition-colors"
          >
            Groq Console
          </a>
        </nav>
      </div>
    </footer>
  );
}
