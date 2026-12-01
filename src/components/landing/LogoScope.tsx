"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Telescope } from "lucide-react";
import { CornerFrame } from "@/components/decor/CornerFrame";

type Mode = "rivals" | "ai";

interface Blip {
  a: number; // degrees clockwise from the top
  r: number; // distance from the center
  label: string;
  sub: string;
  danger?: boolean;
}

// Made-up examples. A real report names real companies.
const DATA: Record<Mode, { blips: Blip[]; idle: string }> = {
  rivals: {
    idle: "Aim the scope or tap a dot to meet a rival.",
    blips: [
      { a: 38, r: 138, label: "The local favorite", sub: "94% match. Hundreds of reviews and a page for every neighborhood." },
      { a: 148, r: 160, label: "The big franchise", sub: "88% match. Heavy local ads and same-day booking." },
      { a: 252, r: 118, label: "The newcomer", sub: "79% match. Low intro prices and a slick website." },
    ],
  },
  ai: {
    idle: "Aim the scope or tap a dot to see who AI names.",
    blips: [
      { a: 38, r: 138, label: "AI names #1: the local favorite", sub: "Recommended first for \"best near me\" questions." },
      { a: 148, r: 160, label: "AI names #2: the big franchise", sub: "Shows up in most answers." },
      { a: 252, r: 118, label: "AI names #3: the newcomer", sub: "Cited on a handful of review sites." },
      { a: 322, r: 70, label: "You: not mentioned", sub: "AI never named your business. The audit shows why.", danger: true },
    ],
  },
};

const norm = (d: number) => ((d % 360) + 360) % 360;
const diff = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180);
const pt = (a: number, r: number) => {
  const rad = (a * Math.PI) / 180;
  // Rounded so the server and browser agree on every digit (avoids a hydration mismatch).
  const round = (n: number) => Math.round(n * 1000) / 1000;
  return { x: round(220 + r * Math.sin(rad)), y: round(220 - r * Math.cos(rad)) };
};

export function LogoScope() {
  const [mode, setMode] = useState<Mode>("rivals");
  const [angle, setAngle] = useState(0);
  const [pinned, setPinned] = useState<number | null>(null);
  const hovering = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (!hovering.current) setAngle((a) => norm(a + dt * 0.045));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const aim = useCallback((clientX: number, clientY: number) => {
    const el = box.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    setAngle(norm((Math.atan2(dx, -dy) * 180) / Math.PI));
  }, []);

  const { blips, idle } = DATA[mode];
  const beamHit = blips.findIndex((b) => diff(b.a, angle) < 20);
  const shown = pinned !== null && blips[pinned] ? pinned : beamHit;
  const current = shown >= 0 ? blips[shown] : null;

  function switchMode(m: Mode) {
    setMode(m);
    setPinned(null);
  }

  return (
    <div className="instrument-panel card-glow relative overflow-hidden p-5 sm:p-6">
      <div className="blueprint-grid absolute inset-0 opacity-40" aria-hidden="true" />
      <CornerFrame size={14} />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-brass-300">
            <span className="h-1.5 w-1.5 scope-pulse rounded-full bg-brass-400" />
            Try the scope
          </span>
          <div role="group" aria-label="Choose a view" className="inline-flex border border-cream-300/30">
            {(
              [
                ["rivals", "Rivals"],
                ["ai", "AI answers"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={mode === id}
                onClick={() => switchMode(id)}
                className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brass-400 ${
                  mode === id ? "bg-brass-400 text-navy-950" : "text-cream-200 hover:text-brass-300"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={box}
          className="relative mx-auto mt-4 aspect-square w-full max-w-[420px] touch-none select-none"
          onPointerMove={(e) => {
            hovering.current = true;
            aim(e.clientX, e.clientY);
          }}
          onPointerLeave={() => {
            hovering.current = false;
          }}
        >
          <svg viewBox="0 0 440 440" className="h-full w-full" role="group" aria-label="Interactive scope showing example competitors">
            <defs>
              <radialGradient id="scope-bg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#1d2638" />
                <stop offset="100%" stopColor="#0d121c" />
              </radialGradient>
              <linearGradient id="scope-beam" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#cc9f52" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#cc9f52" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* The CompetitionScope logo dial, enlarged */}
            <circle cx="220" cy="220" r="208" fill="url(#scope-bg)" />
            <circle cx="220" cy="220" r="205" fill="none" stroke="#7d5b2a" strokeWidth="2" />
            <circle cx="220" cy="220" r="175" fill="none" stroke="#cc9f52" strokeWidth="2.5" />
            <circle cx="220" cy="220" r="115" fill="none" stroke="#cc9f52" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="3 6" />
            <circle cx="220" cy="220" r="60" fill="none" stroke="#cc9f52" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="3 6" />
            {Array.from({ length: 12 }).map((_, i) => {
              const long = i % 3 === 0;
              const a = i * 30;
              const p1 = pt(a, long ? 145 : 155);
              const p2 = pt(a, 175);
              return (
                <line
                  key={i}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="#cc9f52"
                  strokeWidth={long ? 3 : 1.8}
                  opacity={long ? 0.95 : 0.55}
                />
              );
            })}

            {/* Sweep beam, aimed by the pointer */}
            <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: "220px 220px" }}>
              <path d="M220 220 L 220 40 A 180 180 0 0 1 266 47 Z" transform="rotate(-8 220 220)" fill="url(#scope-beam)" />
              <line x1="220" y1="220" x2="220" y2="38" stroke="#e2c17e" strokeWidth="1.5" strokeOpacity="0.7" />
            </g>

            {/* Blips */}
            {blips.map((b, i) => {
              const p = pt(b.a, b.r);
              const lit = i === shown;
              const color = b.danger ? "#f87171" : "#e2c17e";
              return (
                <g
                  key={`${mode}-${i}`}
                  role="button"
                  tabIndex={0}
                  aria-label={b.label}
                  onClick={() => setPinned((p0) => (p0 === i ? null : i))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setPinned((p0) => (p0 === i ? null : i));
                    }
                  }}
                  onFocus={() => setPinned(i)}
                  className="cursor-pointer focus:outline-none"
                >
                  <circle cx={p.x} cy={p.y} r={26} fill="transparent" />
                  {lit && <circle cx={p.x} cy={p.y} r={17} fill="none" stroke={color} strokeOpacity="0.6" strokeWidth="1.5" />}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={lit ? 9 : 6}
                    fill={b.danger ? "none" : color}
                    stroke={color}
                    strokeWidth={b.danger ? 2.5 : 0}
                    strokeDasharray={b.danger ? "4 3" : undefined}
                    style={{ transition: "r 0.2s" }}
                  />
                </g>
              );
            })}

            {/* Center: the telescope from the logo */}
            <circle cx="220" cy="220" r="36" fill="#151c2a" stroke="#cc9f52" strokeWidth="2" />
          </svg>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Telescope size={34} strokeWidth={1.9} className="text-brass-300" />
          </div>
        </div>

        <div className="mt-3 min-h-[4.25rem] border border-cream-300/20 bg-navy-900/60 px-4 py-3" aria-live="polite">
          {current ? (
            <>
              <p className={`text-[14px] font-semibold ${current.danger ? "text-red-300" : "text-cream-50"}`}>{current.label}</p>
              <p className="mt-0.5 text-[12.5px] leading-snug text-cream-300">{current.sub}</p>
            </>
          ) : (
            <p className="flex items-center gap-2 pt-1 text-[13px] text-cream-300">
              {mode === "ai" && <Bot size={14} className="text-brass-300" />}
              {idle}
            </p>
          )}
        </div>
        <p className="mt-2 text-[11px] text-cream-300">Made-up examples. Your report names real companies.</p>
      </div>
    </div>
  );
}
