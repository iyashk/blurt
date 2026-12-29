import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Github, Menu, X } from 'lucide-react';
import { EASE_WEIGHTED } from '../lib/motion';

const NAV_LINKS = [
  { label: 'Demo', href: '#demo' },
  { label: 'Features', href: '#features' },
  { label: 'Setup', href: '#setup' },
  { label: 'Privacy', href: '#privacy' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_WEIGHTED }}
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#07080A]/80 backdrop-blur-xl border-b border-white/[0.08]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <a
          href="#"
          className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]/60 rounded-lg"
          aria-label="Blurt home"
        >
          <div className="relative h-7 w-7 rounded-[7px] overflow-hidden ring-1 ring-white/15 bg-[#0E1015] flex items-center justify-center">
            <img
              src="/icon.png"
              alt="Blurt app icon"
              className="h-full w-full object-cover"
            />
          </div>
          <span className="font-display font-semibold tracking-[-0.03em] text-[17px] text-[#F8FAFC]">
            Blurt
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13.5px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-colors duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href="https://github.com/iyashk/blurt"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] border border-white/[0.08] hover:border-white/[0.16] bg-[#0E1015]/70 transition-all duration-200"
          >
            <Github className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
          <a
            href="#install"
            className="inline-flex items-center px-3.5 py-1.5 rounded-full text-[13px] font-semibold bg-[#F8FAFC] text-[#07080A] hover:bg-white/90 transition-colors duration-200"
          >
            Install Free
          </a>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/[0.08] bg-[#0E1015]/80 text-[#F8FAFC]"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#07080A]/95 backdrop-blur-xl border-b border-white/[0.08] px-5 pb-5 pt-2">
          <nav className="flex flex-col gap-1" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-2.5 text-[14px] font-medium text-[#94A3B8] hover:text-[#F8FAFC] border-b border-white/[0.05] last:border-b-0"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 flex items-center gap-3">
            <a
              href="https://github.com/iyashk/blurt"
              target="_blank"
              rel="noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-full text-[13.5px] font-medium text-[#F8FAFC] border border-white/[0.1] bg-[#0E1015]"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
            <a
              href="#install"
              onClick={() => setMobileOpen(false)}
              className="flex-1 inline-flex items-center justify-center py-2.5 rounded-full text-[13.5px] font-semibold bg-[#F8FAFC] text-[#07080A]"
            >
              Install Free
            </a>
          </div>
        </div>
      )}

      {/* Razor-thin emerald scroll progress indicator */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothProgress, transformOrigin: '0% 50%' }}
        className="h-[1px] w-full bg-gradient-to-r from-[#10B981]/30 via-[#10B981] to-[#34D399] opacity-85"
      />
    </motion.header>
  );
}
