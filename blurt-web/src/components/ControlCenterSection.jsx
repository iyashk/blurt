import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  Activity,
  BookA,
  Command,
  KeyRound,
  Keyboard,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { EASE_WEIGHTED, REVEAL_VIEWPORT, fadeUp } from '../lib/motion';

const SIDEBAR_ITEMS = [
  { id: 'general', label: 'General', icon: SlidersHorizontal },
  { id: 'hotkey', label: 'Hotkey', icon: Keyboard },
  { id: 'groq', label: 'Groq API', icon: KeyRound },
  { id: 'dictionary', label: 'Dictionary', icon: BookA },
  { id: 'snippets', label: 'Snippets', icon: Sparkles },
  { id: 'usage', label: 'Usage', icon: Activity },
];

const HOTKEYS = ['fn', 'Right ⌥', 'Right ⌘', 'Caps Lock'];

const DICT_WORDS = ['Blurt', 'Groq', 'Whisper', 'Raycast', 'Supabase', 'iyashk', 'Cloudflare', 'SwiftUI'];

const SNIPPETS = [
  { trigger: 'booking link', expansion: 'https://cal.com/yash/30min' },
  { trigger: 'my email', expansion: 'hello@blurt.app' },
  { trigger: 'sign off', expansion: 'Best,\nYash' },
];

export default function ControlCenterSection() {
  const [activeTab, setActiveTab] = useState('usage');
  const [selectedKey, setSelectedKey] = useState('fn');
  const [toggles, setToggles] = useState({
    launchAtLogin: true,
    muteAudio: true,
    showPill: true,
    autoPaste: true,
  });

  const windowRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: windowRef,
    offset: ['start end', 'end start'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [7, 1, -4]);
  const rotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-4, 0, 3]);
  const y = useTransform(scrollYProgress, [0, 0.5, 1], [28, 0, -16]);

  const toggle = (key) => setToggles((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <section className="relative py-28 sm:py-36 border-t border-white/[0.06] overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Editorial Copy */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={REVEAL_VIEWPORT}
            className="lg:col-span-5"
          >
            <p className="font-mono text-[12px] uppercase tracking-[0.14em] text-[#10B981] mb-4">
              Command Mode &amp; Preferences
            </p>
            <h2 className="font-display font-bold text-[34px] sm:text-[46px] leading-[1.06] tracking-[-0.035em] text-[#F8FAFC]">
              Built like a native Mac tool.
            </h2>
            <p className="mt-5 text-[16px] leading-[1.65] text-[#94A3B8]">
              A Raycast-style control center that stays out of your way until you need it.
              Bind your hotkey, add jargon to your dictionary, create spoken snippets, and
              track your free daily Groq allowance in real time.
            </p>

            <div className="mt-8 space-y-3.5 text-[14px] text-[#94A3B8]">
              <div className="flex items-center gap-3">
                <Command className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>Native SwiftUI feel — lightweight, instant wake, zero Electron bloat</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>API key encrypted directly inside macOS Keychain</span>
              </div>
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>Live daily audio meter against Groq&rsquo;s 28,800s free limit</span>
              </div>
            </div>
          </motion.div>

          {/* 3D Tilted Sidebar Control Center Mockup */}
          <div ref={windowRef} className="lg:col-span-7 perspective-1200">
            <motion.div
              style={{ rotateX, rotateY, y, transformStyle: 'preserve-3d' }}
              className="relative glass-card rounded-2xl overflow-hidden will-change-transform"
            >
              {/* Animated hairline top glint */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-[1px] card-top-glint opacity-70 z-10"
              />

              {/* Window chrome */}
              <div className="h-11 px-4 border-b border-white/[0.06] bg-white/[0.015] flex items-center justify-between">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
                  <span className="w-2.5 h-2.5 rounded-full bg-white/[0.14]" />
                </div>
                <span className="inline-flex items-center gap-2 font-mono text-[11px] text-[#94A3B8]/85">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] emerald-dot-idle" />
                  Blurt Preferences
                </span>
                <span className="w-10" aria-hidden="true" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-[180px_1fr] min-h-[340px]">
                {/* Sidebar */}
                <aside className="border-b sm:border-b-0 sm:border-r border-white/[0.06] p-3 bg-black/25">
                  <div className="flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0">
                    {SIDEBAR_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveTab(item.id)}
                          className={`relative flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap transition-colors duration-200 text-left ${
                            active
                              ? 'text-[#F8FAFC]'
                              : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/[0.03]'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="prefs-sidebar-active"
                              transition={{ duration: 0.28, ease: EASE_WEIGHTED }}
                              className="absolute inset-0 rounded-lg bg-white/[0.08] border border-white/[0.08]"
                            />
                          )}
                          <Icon
                            className={`relative z-10 w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-[#10B981]' : 'text-[#94A3B8]'
                            }`}
                          />
                          <span className="relative z-10">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </aside>

                {/* Active Tab Pane */}
                <div className="p-6 sm:p-7 flex flex-col justify-between">
                  <AnimatePresence mode="wait">
                    {activeTab === 'general' && (
                      <motion.div
                        key="tab-general"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
                        className="space-y-4"
                      >
                        <PaneHeader title="General" subtitle="Startup and dictation behavior" />
                        {[
                          { key: 'launchAtLogin', label: 'Launch Blurt at login' },
                          { key: 'muteAudio', label: 'Mute system audio while listening' },
                          { key: 'showPill', label: 'Show floating Dynamic Island pill' },
                          { key: 'autoPaste', label: 'Auto-insert clean text at cursor' },
                        ].map((row) => (
                          <div
                            key={row.key}
                            className="flex items-center justify-between py-2 border-b border-white/[0.05] last:border-b-0"
                          >
                            <span className="text-[13.5px] text-[#F8FAFC]/90">{row.label}</span>
                            <button
                              type="button"
                              onClick={() => toggle(row.key)}
                              aria-pressed={toggles[row.key]}
                              className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${
                                toggles[row.key] ? 'bg-[#10B981]' : 'bg-white/[0.12]'
                              }`}
                            >
                              <span
                                className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-[#F8FAFC] transition-transform duration-200 ${
                                  toggles[row.key] ? 'translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </div>
                        ))}
                      </motion.div>
                    )}

                    {activeTab === 'hotkey' && (
                      <motion.div
                        key="tab-hotkey"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
                        className="space-y-5"
                      >
                        <PaneHeader title="Hotkey" subtitle="Hold to dictate, double-tap to lock" />
                        <div className="grid grid-cols-2 gap-2.5">
                          {HOTKEYS.map((key) => {
                            const active = selectedKey === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => setSelectedKey(key)}
                                className={`py-3 px-4 rounded-xl font-mono text-[13px] border transition-all duration-200 ${
                                  active
                                    ? 'bg-[#10B981]/12 border-[#10B981]/45 text-[#F8FAFC]'
                                    : 'bg-white/[0.03] border-white/[0.08] text-[#94A3B8] hover:text-[#F8FAFC]'
                                }`}
                              >
                                {key}
                              </button>
                            );
                          })}
                        </div>
                        <p className="font-mono text-[11.5px] text-[#94A3B8]/70">
                          Active trigger: <span className="text-[#F8FAFC]">{selectedKey}</span> · Double-tap locks hands-free mode
                        </p>
                      </motion.div>
                    )}

                    {activeTab === 'groq' && (
                      <motion.div
                        key="tab-groq"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
                        className="space-y-5"
                      >
                        <PaneHeader title="Groq API" subtitle="Direct connection — zero middleman" />
                        <div className="rounded-xl bg-black/45 border border-white/[0.08] p-3.5 flex items-center justify-between gap-3">
                          <span className="font-mono text-[12.5px] text-[#F8FAFC]/85 truncate">
                            gsk_••••••••••••••••••••••••9fA2
                          </span>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#10B981] shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                            Keychain
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-3 text-[12px]">
                          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
                            <p className="text-[#94A3B8]/70 font-mono text-[11px]">STT Model</p>
                            <p className="mt-1 font-mono text-[#F8FAFC]">whisper-large-v3</p>
                          </div>
                          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3">
                            <p className="text-[#94A3B8]/70 font-mono text-[11px]">Endpoint</p>
                            <p className="mt-1 font-mono text-[#F8FAFC]">api.groq.com</p>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'dictionary' && (
                      <motion.div
                        key="tab-dictionary"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
                        className="space-y-5"
                      >
                        <PaneHeader title="Dictionary" subtitle="Boost accuracy for product & code terms" />
                        <div className="flex flex-wrap gap-2">
                          {DICT_WORDS.map((word) => (
                            <span
                              key={word}
                              className="px-3 py-1.5 rounded-lg font-mono text-[12px] bg-white/[0.04] border border-white/[0.08] text-[#F8FAFC]/90"
                            >
                              {word}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'snippets' && (
                      <motion.div
                        key="tab-snippets"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
                        className="space-y-4"
                      >
                        <PaneHeader title="Snippets" subtitle="Speak a trigger, expand instantly" />
                        <div className="space-y-2.5">
                          {SNIPPETS.map((s) => (
                            <div
                              key={s.trigger}
                              className="rounded-xl bg-white/[0.025] border border-white/[0.07] px-3.5 py-2.5 flex items-center justify-between gap-3"
                            >
                              <span className="font-mono text-[12px] text-[#10B981]">
                                &ldquo;{s.trigger}&rdquo;
                              </span>
                              <span className="font-mono text-[11.5px] text-[#94A3B8] truncate">
                                {s.expansion.replace('\n', ' ')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'usage' && (
                      <motion.div
                        key="tab-usage"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.22, ease: EASE_WEIGHTED }}
                        className="space-y-6"
                      >
                        <PaneHeader title="Usage" subtitle="Free daily quota via your Groq key" />

                        <div className="rounded-xl bg-black/35 border border-white/[0.07] p-5 space-y-4">
                          <div className="flex items-end justify-between">
                            <div>
                              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#94A3B8]/70">
                                Today&rsquo;s Audio
                              </p>
                              <p className="mt-1 font-display font-bold text-[30px] leading-none tracking-[-0.03em] text-[#F8FAFC]">
                                23m 40s
                              </p>
                            </div>
                            <span className="font-mono text-[12px] text-[#10B981]">
                              4.9% used
                            </span>
                          </div>

                          {/* Emerald Progress Bar with travelling specular sheen */}
                          <div className="h-2 rounded-full bg-white/[0.07] overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: '16%' }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.9, ease: EASE_WEIGHTED }}
                              className="relative h-full rounded-full bg-[#10B981] shadow-[0_0_14px_rgba(16,185,129,0.65)] overflow-hidden emerald-sheen"
                            />
                          </div>

                          <div className="flex items-center justify-between font-mono text-[11px] text-[#94A3B8]/75">
                            <span>1,420s spoken</span>
                            <span>28,800s (~8 hrs) free/day</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3.5">
                            <p className="font-mono text-[11px] text-[#94A3B8]/70">Monthly cost</p>
                            <p className="mt-1 font-display font-semibold text-[20px] text-[#F8FAFC]">$0.00</p>
                          </div>
                          <div className="rounded-xl bg-white/[0.025] border border-white/[0.06] p-3.5">
                            <p className="font-mono text-[11px] text-[#94A3B8]/70">Avg. latency</p>
                            <p className="mt-1 font-display font-semibold text-[20px] text-[#F8FAFC]">~0.4s</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PaneHeader({ title, subtitle }) {
  return (
    <div className="pb-1">
      <h3 className="font-display font-semibold text-[18px] tracking-[-0.02em] text-[#F8FAFC]">
        {title}
      </h3>
      <p className="text-[12.5px] text-[#94A3B8] mt-0.5">{subtitle}</p>
    </div>
  );
}
