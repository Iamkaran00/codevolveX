import React, { useEffect, useId, useRef, useState } from "react";
import { NavLink } from "react-router-dom";

import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useSpring,
  useTransform,
  useInView,
  useReducedMotion,
  useMotionTemplate,
  MotionConfig,
} from "framer-motion";

import { HiArrowRight, HiPlay } from "react-icons/hi2";
import { SiReact, SiNodedotjs, SiMongodb, SiExpress, SiSocketdotio } from "react-icons/si";
import { useSelector } from "react-redux";

const EASE = [0.23, 1, 0.32, 1];

const display = "font-['Space_Grotesk',ui-sans-serif,system-ui,sans-serif]";
const mono = "font-['JetBrains_Mono',ui-monospace,monospace]";
const HAND = "font-['Caveat','Segoe_Script','Brush_Script_MT',cursive]";

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.95, ease: EASE } },
};

const FACTS = [
  ["Structured paths", "Lessons in an order that makes sense"],
  ["Track progress", "Mark lessons done and pick up where you left off"],
  ["Built by instructors", "Courses from people who ship for a living"],
];

const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

/* ------------------------------------------------------------------ */
/*  BUILD DESK                                                         */
/*                                                                     */
/*  Code is typed once, the chat app comes alive as each line lands,   */
/*  and a string of fairy lights between them is the socket: it lights */
/*  up when the server is live, and it stretches if you pull the two   */
/*  apart.                                                             */
/* ------------------------------------------------------------------ */

const SW = 540; // stage width
const SH = 620; // stage height

const TOK = { fn: "#ffb454", str: "#9bd8bd", v: "#f3ece0", p: "#71717a" };

const CODE = [
  [["io", "fn"], [".on(", "p"], ['"connection"', "str"], [", (", "p"], ["socket", "v"], [") => {", "p"]],
  [["  socket", "v"], [".join(", "p"], ["room", "v"], [");", "p"]],
  [["  socket", "v"], [".on(", "p"], ['"message"', "str"], [", (", "p"], ["msg", "v"], [") => {", "p"]],
  [["    io", "fn"], [".to(", "p"], ["room", "v"], [").emit(", "p"], ['"message"', "str"], [", ", "p"], ["msg", "v"], [");", "p"]],
  [["  });", "p"]],
  [["});", "p"]],
];

const LINE_LEN = CODE.map((l) => l.reduce((a, [t]) => a + t.length, 0));
const LINE_END = LINE_LEN.map((_, i) => LINE_LEN.slice(0, i + 1).reduce((a, b) => a + b, 0));
const TOTAL = LINE_END[LINE_END.length - 1];
const TYPING_TICKS = 32; // "typing..." before the last reply
const END = TOTAL + TYPING_TICKS; // the story plays once, then rests
const TICK = 38; // ms per typed character

const NOTE_ITEMS = ["Project setup", "Socket events", "Chat UI", "Avoid relatives"];

const BUILD_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&display=swap');
@keyframes cx-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.cx-caret { animation: cx-blink 1s steps(1) infinite; }
.cx-sticker { cursor: grab; touch-action: none; }
.cx-sticker.is-grabbing { cursor: grabbing; }
@keyframes cx-wave { 0%, 16%, 100% { transform: scale(1); } 8% { transform: scale(1.8); } }
.cx-bulb { transform-box: fill-box; transform-origin: center; transition: fill .5s, opacity .5s; }
.cx-bulb.is-live { animation: cx-wave 3.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .cx-bulb.is-live { animation: none; } }
`;

const renderLine = (tokens, count) => {
  let left = count;
  return tokens.map(([t, c], k) => {
    if (left <= 0) return null;
    const part = t.slice(0, left);
    left -= part.length;
    return (
      <span key={k} style={{ color: TOK[c] }}>
        {part}
      </span>
    );
  });
};

/* ---------- a draggable, throwable thing on the desk ---------- */

function usePiece() {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const tilt = useMotionValue(0);
  const spin = useSpring(tilt, { stiffness: 140, damping: 11, mass: 0.7 });
  return { x, y, tilt, spin };
}

function Layer({ id, piece, rot, z, top, onGrab, stageRef, reduce, delay = 0, className, children }) {
  const rotate = useTransform(piece.spin, (v) => v + rot);

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: -70, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 190, damping: 17, delay }}
      style={{ zIndex: top === id ? 60 : z }}
      className={`absolute ${className}`}
    >
      <motion.div
        drag
        dragConstraints={stageRef}
        dragElastic={0.2}
        dragTransition={{ power: 0.28, timeConstant: 280, bounceStiffness: 260, bounceDamping: 16 }}
        whileDrag={{ scale: 1.035 }}
        onDragStart={() => onGrab(id)}
        onDrag={(e, info) => {
          if (!reduce) piece.tilt.set(clampN(info.velocity.x * 0.012, -16, 16));
        }}
        onDragEnd={() => piece.tilt.set(0)}
        style={{ x: piece.x, y: piece.y, rotate, transformOrigin: "50% 15%", touchAction: "none" }}
        className="cursor-grab active:cursor-grabbing"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ---------- the socket, strung as fairy lights ---------- */

// where the wire is pinned on each device, and how that device sits on the desk
const PIN_EDITOR = { left: 0, top: 70, ox: 180, oy: 37, at: [200, 220], rot: -3 };
const PIN_PHONE = { left: 322, top: 128, ox: 100, oy: 60, at: [26, 300], rot: 4 };

const pin = ({ left, top, ox, oy, at, rot }, x, y, spin) => {
  const r = ((rot + spin) * Math.PI) / 180;
  const dx = at[0] - ox;
  const dy = at[1] - oy;
  return [
    left + ox + dx * Math.cos(r) - dy * Math.sin(r) + x,
    top + oy + dx * Math.sin(r) + dy * Math.cos(r) + y,
  ];
};

const bezier = ([a, b, c, d], t, axis) => {
  const u = 1 - t;
  return u * u * u * a[axis] + 3 * u * u * t * b[axis] + 3 * u * t * t * c[axis] + t * t * t * d[axis];
};

const BULBS = ["#ffb454", "#c2463b", "#f3ece0", "#8cc84b", "#ffb454", "#c2463b", "#f3ece0"];

function Bulb({ curve, t, i, color, live }) {
  const cx = useTransform(curve, (c) => bezier(c, t, 0));
  const cy = useTransform(curve, (c) => bezier(c, t, 1) + 6);
  const style = { animationDelay: `${i * 0.11}s` };

  return (
    <>
      <motion.circle
        cx={cx}
        cy={cy}
        r="11"
        fill={color}
        className={`cx-bulb ${live ? "is-live" : ""}`}
        style={{ ...style, opacity: live ? 0.2 : 0 }}
      />
      <motion.circle
        cx={cx}
        cy={cy}
        r="4.5"
        fill={live ? color : "#3a362e"}
        className={`cx-bulb ${live ? "is-live" : ""}`}
        style={style}
      />
    </>
  );
}

// a glowing dot that rides the wire each time a message is sent
function Packet({ curve, fire, from, to, reduce }) {
  const t = useMotionValue(from);
  const opacity = useMotionValue(0);
  const cx = useTransform([curve, t], ([c, v]) => bezier(c, v, 0));
  const cy = useTransform([curve, t], ([c, v]) => bezier(c, v, 1));

  useEffect(() => {
    if (!fire || reduce) return undefined;
    t.set(from);
    opacity.set(1);
    const run = animate(t, to, {
      duration: 0.9,
      ease: [0.45, 0, 0.25, 1],
      onComplete: () => opacity.set(0),
    });
    return () => run.stop();
  }, [fire, from, to, reduce, t, opacity]);

  return (
    <motion.g style={{ opacity }}>
      <motion.circle cx={cx} cy={cy} r="13" fill="#ffb454" opacity="0.25" />
      <motion.circle cx={cx} cy={cy} r="6" fill="#fff3dc" />
    </motion.g>
  );
}

function Wire({ editor, phone, live, sent, reduce }) {
  const curve = useTransform(
    [editor.x, editor.y, editor.spin, phone.x, phone.y, phone.spin],
    ([ex, ey, es, px, py, ps]) => {
      const a = pin(PIN_EDITOR, ex, ey, es);
      const b = pin(PIN_PHONE, px, py, ps);
      return [a, [a[0], a[1] + 150], [b[0] - 90, b[1] + 75], b];
    }
  );
  const d = useTransform(curve, ([a, b, c, e]) => `M${a} C${b} ${c} ${e}`);

  return (
    <motion.svg
      aria-hidden
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: reduce ? 0 : 1.1 }}
      width={SW}
      height={SH}
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      style={{ zIndex: 5 }}
    >
      <motion.path d={d} fill="none" stroke="#6b665c" strokeWidth="1.6" />
      {BULBS.map((color, i) => (
        <Bulb key={i} i={i} t={0.16 + i * 0.113} color={color} curve={curve} live={live} />
      ))}
      {/* server -> phone, phone -> server, server -> phone */}
      <Packet curve={curve} fire={sent[0]} from={0} to={1} reduce={reduce} />
      <Packet curve={curve} fire={sent[1]} from={1} to={0} reduce={reduce} />
      <Packet curve={curve} fire={sent[2]} from={0} to={1} reduce={reduce} />
    </motion.svg>
  );
}

/* ---------- editor ---------- */

function Editor({ n, L }) {
  const cur = LINE_END.findIndex((e) => n < e);
  const live = L >= 2;

  return (
    <div className="w-[360px] overflow-hidden rounded-2xl border border-white/10 bg-[#14130f] shadow-[0_40px_70px_-20px_rgba(0,0,0,0.95)]">
      <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-2.5">
        <span className="flex gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className="h-2.5 w-2.5 rounded-full bg-white/15" />
          ))}
        </span>
        <span className={`ml-2 flex items-center gap-2 text-[11px] text-zinc-400 ${mono}`}>
          <span className="h-1.5 w-1.5 rounded-full bg-[#ffb454]" />
          server.js
        </span>
        <span className={`ml-auto text-[10px] text-zinc-600 ${mono}`}>socket.io</span>
      </div>

      <div className={`px-4 py-4 text-[12.5px] leading-6 ${mono}`}>
        {CODE.map((tokens, i) => {
          const start = i ? LINE_END[i - 1] : 0;
          const count = clampN(n - start, 0, LINE_LEN[i]);
          const isCur = cur === i || (cur === -1 && i === CODE.length - 1);
          return (
            <div key={i} className="flex whitespace-pre">
              <span className="mr-4 w-6 shrink-0 select-none text-right text-zinc-700">{i + 1}</span>
              <span>
                {renderLine(tokens, count)}
                {isCur && (
                  <span className="cx-caret ml-px inline-block h-[15px] w-[7px] translate-y-[3px] bg-[#ffb454]" />
                )}
              </span>
            </div>
          );
        })}
      </div>

      <div
        className={`flex items-center justify-between border-t border-white/[0.07] px-4 py-2 text-[10px] text-zinc-600 ${mono}`}
      >
        <span>{L < CODE.length ? "writing server.js" : "saved"}</span>
        <span className="flex items-center gap-1.5">
          <span
            className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
              live ? "bg-[#ffb454]" : "bg-zinc-700"
            }`}
          />
          {live ? "live · 3 clients" : "offline"}
        </span>
      </div>
    </div>
  );
}

/* ---------- phone ---------- */

function Pop({ className = "", children }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Phone({ L, n, after }) {
  const joined = L >= 1;
  const online = L >= 2;
  const m1 = L >= 4;
  const m2 = L >= 5;
  const typing = n >= TOTAL && after < TYPING_TICKS;
  const m3 = after >= TYPING_TICKS;

  return (
    <div className="h-[400px] w-[200px] rounded-[36px] border border-white/15 bg-[#0c0b09] p-[7px] shadow-[0_40px_70px_-20px_rgba(0,0,0,0.95)]">
      <div className="flex h-full flex-col overflow-hidden rounded-[29px] bg-[#14130f]">
        <div className="mx-auto mt-2 h-[18px] w-16 shrink-0 rounded-full bg-[#0c0b09]" />

        <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-4 pb-2.5 pt-2">
          <span
            className={`grid h-7 w-7 place-items-center rounded-full bg-[#ffb454] text-[12px] font-bold text-[#1d1a16] ${display}`}
          >
            #
          </span>
          <div className="min-w-0">
            <p className={`text-[12.5px] font-semibold leading-none text-[#f3ece0] ${display}`}>
              team-chat
            </p>
            <p className="mt-1 flex items-center gap-1.5 text-[9px] text-zinc-500">
              <span
                className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
                  online ? "bg-[#8cc84b]" : "bg-zinc-600"
                }`}
              />
              {online ? "3 online" : "connecting…"}
            </p>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-end gap-2 px-3 pb-3">
          <AnimatePresence initial={false}>
            {joined && (
              <Pop key="join" className="self-center">
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[9px] text-zinc-500">
                  you joined #team-chat
                </span>
              </Pop>
            )}
            {m1 && (
              <Pop key="m1" className="max-w-[80%] self-start">
                <p className="mb-0.5 pl-1 text-[8.5px] text-zinc-600">maya</p>
                <p className="rounded-2xl rounded-bl-md bg-white/[0.07] px-3 py-2 text-[11px] leading-snug text-zinc-200">
                  are we live before 2027?
                </p>
              </Pop>
            )}
            {m2 && (
              <Pop key="m2" className="max-w-[80%] self-end">
                <p className="rounded-2xl rounded-br-md bg-[#ffb454] px-3 py-2 text-[11px] leading-snug text-[#1d1a16]">
                  define "live"
                </p>
              </Pop>
            )}
            {typing && (
              <Pop key="typing" className="self-start">
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white/[0.07] px-3 py-2.5">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.14 }}
                      className="h-1.5 w-1.5 rounded-full bg-zinc-400"
                    />
                  ))}
                </div>
              </Pop>
            )}
            {m3 && (
              <Pop key="m3" className="max-w-[80%] self-start">
                <p className="mb-0.5 pl-1 text-[8.5px] text-zinc-600">maya</p>
                <p className="rounded-2xl rounded-bl-md bg-white/[0.07] px-3 py-2 text-[11px] leading-snug text-zinc-200">
                  fireworks are booked. define it faster.
                </p>
              </Pop>
            )}
          </AnimatePresence>
        </div>

        <div className="mx-3 mb-3 flex shrink-0 items-center gap-2 rounded-full bg-white/[0.06] py-1.5 pl-3.5 pr-1.5">
          <span className="flex-1 truncate text-[10px] text-zinc-600">Message #team-chat</span>
          <span className="grid h-6 w-6 place-items-center rounded-full bg-[#ffb454] text-[#1d1a16]">
            <HiArrowRight className="h-3 w-3 -rotate-45" />
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------- sticky note ---------- */

function Note({ checks }) {
  return (
    <div className="relative w-[176px] rounded-[3px] bg-[#f1eadc] px-5 pb-6 pt-7 text-[#1d1a16] shadow-[0_18px_30px_-12px_rgba(0,0,0,0.8)]">
      <span className="absolute -top-3 left-1/2 h-6 w-16 -translate-x-1/2 -rotate-3 bg-[#ffb454]/70" />
      <p className={`text-[24px] leading-none ${HAND}`} style={{ fontWeight: 600 }}>
        before 2027:
      </p>
      <ul className="mt-3 space-y-2.5">
        {NOTE_ITEMS.map((t, i) => (
          <li key={t} className="relative flex items-center gap-2.5">
            <span className="relative h-4 w-4 shrink-0 rounded-[3px] border-[1.5px] border-[#1d1a16]/70">
              <svg viewBox="0 0 20 20" className="absolute -left-0.5 -top-1.5 h-5 w-5 overflow-visible">
                <motion.path
                  d="M3 10 L8 15 L18 3"
                  fill="none"
                  stroke="#b4561b"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={false}
                  animate={{ pathLength: checks[i] ? 1 : 0, opacity: checks[i] ? 1 : 0 }}
                  transition={{ duration: 0.4, ease: EASE }}
                />
              </svg>
            </span>
            <span className={`text-[20px] leading-none ${HAND}`} style={{ fontWeight: 500 }}>
              {t}
            </span>
            <motion.span
              aria-hidden
              initial={false}
              animate={{ scaleX: checks[i] ? 1 : 0 }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.1 }}
              style={{ originX: 0 }}
              className="absolute left-6 right-1 top-1/2 h-[2px] bg-[#1d1a16]/55"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- tech stickers: real circle physics ---------- */

const STICKERS = [
  { Icon: SiReact, label: "react", color: "#61dafb", r: 29 },
  { Icon: SiNodedotjs, label: "node", color: "#8cc84b", r: 27 },
  { Icon: SiMongodb, label: "mongo", color: "#4db33d", r: 28 },
  { Icon: SiExpress, label: "express", color: "#e6dfd3", r: 26 },
  { Icon: SiSocketdotio, label: "socket", color: "#f3ece0", r: 28 },
];

const FLOOR = SH - 8;
const PSTEP = 1 / 120;

function StickerPile({ stageRef, visibleRef, reduce }) {
  const els = useRef([]);
  const api = useRef({});

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const n = STICKERS.length;
    const R = STICKERS.map((s) => s.r);
    const X = new Float64Array(n);
    const Y = new Float64Array(n);
    const PX = new Float64Array(n);
    const PY = new Float64Array(n);
    const LX = new Float64Array(n); // positions last frame, to detect rest
    const LY = new Float64Array(n);
    const A = new Float64Array(n); // roll angle

    let seed = 11;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    for (let i = 0; i < n; i += 1) {
      if (reduce) {
        X[i] = 44 + (i * (SW - 88)) / (n - 1);
        Y[i] = FLOOR - R[i];
      } else {
        X[i] = 50 + rnd() * (SW - 100);
        Y[i] = -110 - i * 95 - rnd() * 40; // rain in one after another
      }
      PX[i] = X[i];
      PY[i] = Y[i];
      A[i] = rnd() * 6;
    }

    const drag = { i: -1, ox: 0, oy: 0, tx: 0, ty: 0 };

    const step = () => {
      const g = 2600 * PSTEP * PSTEP;

      for (let i = 0; i < n; i += 1) {
        if (drag.i === i) continue;
        const vx = (X[i] - PX[i]) * 0.9992;
        const vy = (Y[i] - PY[i]) * 0.9992;
        A[i] += vx / R[i];
        PX[i] = X[i];
        PY[i] = Y[i];
        X[i] += vx;
        Y[i] += vy + g;
      }

      if (drag.i >= 0) {
        const i = drag.i;
        PX[i] = X[i];
        PY[i] = Y[i];
        X[i] += (drag.tx - X[i]) * 0.35;
        Y[i] += (drag.ty - Y[i]) * 0.35;
      }

      for (let it = 0; it < 6; it += 1) {
        for (let i = 0; i < n; i += 1) {
          for (let j = i + 1; j < n; j += 1) {
            const dx = X[j] - X[i];
            const dy = Y[j] - Y[i];
            const m = R[i] + R[j];
            if (Math.abs(dx) > m || Math.abs(dy) > m) continue;
            const d = Math.hypot(dx, dy) || 1e-6;
            if (d >= m) continue;
            const c = (m - d) / d;
            const wi = drag.i === i ? 0 : 1;
            const wj = drag.i === j ? 0 : 1;
            const ws = wi + wj;
            if (ws === 0) continue;
            X[i] -= (dx * c * wi) / ws;
            Y[i] -= (dy * c * wi) / ws;
            X[j] += (dx * c * wj) / ws;
            Y[j] += (dy * c * wj) / ws;
          }
        }
      }

      for (let i = 0; i < n; i += 1) {
        if (drag.i === i) continue;
        if (X[i] < R[i]) {
          const v = X[i] - PX[i];
          X[i] = R[i];
          PX[i] = X[i] + v * 0.4;
        } else if (X[i] > SW - R[i]) {
          const v = X[i] - PX[i];
          X[i] = SW - R[i];
          PX[i] = X[i] + v * 0.4;
        }
        if (Y[i] > FLOOR - R[i]) {
          const v = Y[i] - PY[i];
          Y[i] = FLOOR - R[i];
          PY[i] = Y[i] + v * 0.32;
          PX[i] += (X[i] - PX[i]) * 0.1; // floor friction
        }
      }
    };

    const draw = () => {
      for (let i = 0; i < n; i += 1) {
        const el = els.current[i];
        if (!el) continue;
        // stay hidden while waiting above the desk, so they never sit on the text
        el.style.opacity = clampN((Y[i] + 100) / 60, 0, 1);
        el.style.transform = `translate3d(${(X[i] - R[i]).toFixed(2)}px, ${(Y[i] - R[i]).toFixed(2)}px, 0) rotate(${A[i].toFixed(3)}rad)`;
      }
    };

    let raf = 0;
    let still = 0;
    let last = performance.now();
    const t0 = last;
    let acc = 0;

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visibleRef.current && now - t0 > 900) {
        acc += dt;
        let k = 0;
        while (acc >= PSTEP && k < 6) {
          step();
          acc -= PSTEP;
          k += 1;
        }
        if (k === 6) acc = 0;

        if (k > 0) {
          let moved = 0;
          for (let i = 0; i < n; i += 1) {
            moved = Math.max(moved, Math.abs(X[i] - LX[i]), Math.abs(Y[i] - LY[i]));
            LX[i] = X[i];
            LY[i] = Y[i];
          }
          still = drag.i < 0 && moved < 0.08 ? still + 1 : 0;
        }
      }
      draw();
      // everything has settled: stop the loop until someone grabs a sticker
      raf = still > 60 ? 0 : requestAnimationFrame(tick);
    };

    const wake = () => {
      still = 0;
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const local = (e) => {
      const r = stage.getBoundingClientRect();
      const s = r.width / SW;
      return [(e.clientX - r.left) / s, (e.clientY - r.top) / s];
    };

    api.current.down = (i, e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const [px, py] = local(e);
      drag.i = i;
      drag.ox = px - X[i];
      drag.oy = py - Y[i];
      drag.tx = X[i];
      drag.ty = Y[i];
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch (err) {
        /* ignore */
      }
      e.currentTarget.classList.add("is-grabbing");
      e.currentTarget.style.zIndex = "70";
      wake();
    };

    api.current.move = (i, e) => {
      if (drag.i !== i) return;
      const [px, py] = local(e);
      drag.tx = clampN(px - drag.ox, R[i], SW - R[i]);
      drag.ty = clampN(py - drag.oy, -40, FLOOR - R[i]);
    };

    api.current.up = (i, e) => {
      if (drag.i !== i) return;
      drag.i = -1;
      e.currentTarget.classList.remove("is-grabbing");
      e.currentTarget.style.zIndex = "45";
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch (err) {
        /* ignore */
      }
    };

    draw();
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stageRef, visibleRef, reduce]);

  return (
    <>
      {STICKERS.map(({ Icon, label, color, r }, i) => (
        <div
          key={label}
          ref={(el) => {
            els.current[i] = el;
          }}
          className="cx-sticker absolute left-0 top-0 select-none"
          style={{
            width: r * 2,
            height: r * 2,
            zIndex: 45,
            willChange: "transform",
            opacity: 0,
            transform: `translate3d(0, ${-200}px, 0)`,
          }}
          onPointerDown={(e) => api.current.down?.(i, e)}
          onPointerMove={(e) => api.current.move?.(i, e)}
          onPointerUp={(e) => api.current.up?.(i, e)}
          onPointerCancel={(e) => api.current.up?.(i, e)}
        >
          <div className="relative h-full w-full rounded-full bg-[#f1eadc] shadow-[0_10px_18px_-6px_rgba(0,0,0,0.8)]">
            <div className="absolute inset-[3px] flex flex-col items-center justify-center rounded-full bg-[#14130f]">
              <Icon className="h-[40%] w-[40%]" style={{ color }} />
              <span className={`mt-0.5 text-[7px] uppercase tracking-wider text-zinc-400 ${mono}`}>
                {label}
              </span>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

/* ---------- lesson badge counter ---------- */

function CountUp({ to, delay = 0 }) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (reduce) return undefined;
    const run = animate(0, to, {
      duration: 1.4,
      delay,
      ease: EASE,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => run.stop();
  }, [to, delay, reduce]);

  return value;
}

/* ---------- the stage ---------- */

function BuildStage() {
  const reduce = useReducedMotion();
  const outerRef = useRef(null);
  const stageRef = useRef(null);
  const visibleRef = useRef(true);
  const inView = useInView(outerRef, { margin: "100px" });

  const [n, setN] = useState(() => (reduce ? END : 0));
  const [top, setTop] = useState(null);
  const done = n >= END;

  const editor = usePiece();
  const phone = usePiece();
  const note = usePiece();
  const badge = usePiece();

  useEffect(() => {
    visibleRef.current = inView;
  }, [inView]);

  useEffect(() => {
    if (!inView || done) return undefined;
    const id = setInterval(() => setN((v) => Math.min(v + 1, END)), TICK);
    return () => clearInterval(id);
  }, [inView, done]);

  const L = LINE_END.filter((e) => n >= e).length; // finished lines
  const after = Math.max(0, n - TOTAL);
  const checks = [L >= 1, L >= 4, L >= 5, after >= TYPING_TICKS];

  const shared = { stageRef, reduce, top, onGrab: setTop };

  return (
    <div
      ref={outerRef}
      className="relative mx-auto h-[388px] w-full max-w-[540px] min-[420px]:h-[446px] sm:h-[620px]"
    >
      <style>{BUILD_CSS}</style>

      <div
        ref={stageRef}
        className="absolute left-1/2 top-0 h-[620px] w-[540px] origin-top -translate-x-1/2 scale-[0.62] min-[420px]:scale-[0.72] sm:scale-100"
      >
        {/* faint dotted desk */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage: "radial-gradient(ellipse at 50% 45%, black 15%, transparent 72%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, black 15%, transparent 72%)",
          }}
        />

        {/* hand-drawn annotation */}
        <div aria-hidden className="pointer-events-none absolute left-[392px] top-[4px] z-[15] rotate-3">
          <p className={`text-[24px] leading-[0.95] text-[#ffb454] ${HAND}`} style={{ fontWeight: 600 }}>
            your code,
            <br />
            running live
          </p>
          <svg viewBox="0 0 70 64" className="-mt-0.5 ml-3 h-[64px] w-[70px] overflow-visible" fill="none">
            <motion.path
              d="M8 4 C 40 2, 62 22, 52 54"
              stroke="#ffb454"
              strokeWidth="2.2"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.9, ease: EASE, delay: 1.3 }}
            />
            <motion.path
              d="M43 44 L52 57 L63 47"
              stroke="#ffb454"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, ease: EASE, delay: 2.1 }}
            />
          </svg>
        </div>

        <p
          aria-hidden
          className={`pointer-events-none absolute left-3 top-2 text-[20px] text-zinc-500 ${HAND}`}
          style={{ transform: "rotate(-4deg)" }}
        >
          drag stuff. HR is on holiday
        </p>

        <p
          aria-hidden
          className={`pointer-events-none absolute left-[208px] top-[466px] w-[96px] -rotate-3 text-center text-[20px] leading-[0.95] text-zinc-500 ${HAND}`}
        >
          that's your socket
        </p>

        <Wire
          editor={editor}
          phone={phone}
          live={L >= 2}
          sent={[L >= 4, L >= 5, after >= TYPING_TICKS]}
          reduce={reduce}
        />

        <Layer id="editor" delay={0.35} piece={editor} rot={-3} z={10} className="left-0 top-[70px]" {...shared}>
          <Editor n={n} L={L} />
        </Layer>

        <Layer id="phone" delay={0.5} piece={phone} rot={4} z={20} className="left-[322px] top-[128px]" {...shared}>
          <Phone L={L} n={n} after={after} />
        </Layer>

        <Layer id="note" delay={0.65} piece={note} rot={-6} z={30} className="left-[14px] top-[332px]" {...shared}>
          <Note checks={checks} />
        </Layer>

        <Layer id="sticker" delay={0.8} piece={badge} rot={12} z={40} className="left-[462px] top-[104px]" {...shared}>
          <div className="relative grid h-[80px] w-[80px] place-items-center rounded-full bg-[#ffb454] text-center text-[#1d1a16] shadow-[0_14px_24px_-8px_rgba(0,0,0,0.8)]">
            <span aria-hidden className="absolute inset-1.5 rounded-full border border-dashed border-[#1d1a16]/40" />
            <span className={`relative text-[13px] font-semibold leading-[1.05] ${display}`}>
              <CountUp to={48} delay={1} />
              <br />
              lessons
            </span>
          </div>
        </Layer>

        {/* tech stickers raining onto the desk */}
        <StickerPile stageRef={stageRef} visibleRef={visibleRef} reduce={reduce} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Signature                                                          */
/*                                                                     */
/*  Written with a pen stroke, once. The name is revealed by a         */
/*  scribbling mask that sweeps across it, then an underline flourish  */
/*  is drawn. It plays the first time you scroll it into view and      */
/*  never again.                                                       */
/* ------------------------------------------------------------------ */

const FONT_CSS =
  "@import url('https://fonts.googleapis.com/css2?family=Mrs+Saint+Delafield&display=swap');";
const SIG_FONT = "'Mrs Saint Delafield','Segoe Script','Brush Script MT',cursive";

const Signature = () => {
  const reduce = useReducedMotion();
  const wrapRef = useRef(null);
  const measureRef = useRef(null);
  const maskPathRef = useRef(null);
  const flourishRef = useRef(null);
  const doneRef = useRef(false);
  const [box, setBox] = useState(null);
  const [credit, setCredit] = useState(false);
  const uid = useId().replace(/:/g, "");

  // once: true means this flips to true the first time it is seen and stays true
  const inView = useInView(wrapRef, { once: true, amount: 0.6 });

  // measure the text once the handwriting font has loaded
  useEffect(() => {
    let dead = false;
    const measure = () => {
      const t = measureRef.current;
      if (dead || !t || doneRef.current) return;
      const b = t.getBBox();
      if (b.width > 0) setBox({ x: b.x, y: b.y, w: b.width, h: b.height });
    };
    const fonts = typeof document !== "undefined" ? document.fonts : null;
    const timer = setTimeout(measure, 1800);
    if (fonts?.load) {
      Promise.race([
        fonts.load("100px 'Mrs Saint Delafield'"),
        new Promise((r) => setTimeout(r, 1500)),
      ])
        .then(() => setTimeout(measure, 60))
        .catch(measure);
      fonts.addEventListener?.("loadingdone", measure);
    }
    return () => {
      dead = true;
      clearTimeout(timer);
      fonts?.removeEventListener?.("loadingdone", measure);
    };
  }, []);

  // geometry for the scribble mask + underline
  let maskD = "";
  let flourishD = "";
  let vb = "0 0 400 140";
  if (box) {
    const N = 18;
    const top = box.y + box.h * 0.08;
    const bot = box.y + box.h * 0.92;
    const mid = box.y + box.h * 0.5;
    maskD = `M${(box.x - 6).toFixed(1)} ${mid.toFixed(1)}`;
    for (let i = 0; i < N; i += 1) {
      const x = box.x + ((i + 0.5) / N) * box.w;
      maskD += ` L${x.toFixed(1)} ${(i % 2 === 0 ? top : bot).toFixed(1)}`;
    }
    maskD += ` L${(box.x + box.w + 6).toFixed(1)} ${mid.toFixed(1)}`;

    const yb = box.y + box.h * 1.04;
    const x0 = box.x + box.w * 0.04;
    flourishD = `M${x0.toFixed(1)} ${yb.toFixed(1)} C ${(x0 + box.w * 0.25).toFixed(1)} ${(yb - box.h * 0.14).toFixed(1)}, ${(x0 + box.w * 0.5).toFixed(1)} ${(yb + box.h * 0.12).toFixed(1)}, ${(x0 + box.w * 0.72).toFixed(1)} ${(yb + box.h * 0.02).toFixed(1)} S ${(x0 + box.w * 0.92).toFixed(1)} ${(yb - box.h * 0.08).toFixed(1)}, ${(x0 + box.w * 0.96).toFixed(1)} ${(yb + box.h * 0.03).toFixed(1)}`;
    vb = `${(box.x - 8).toFixed(1)} ${(box.y - 6).toFixed(1)} ${(box.w + 16).toFixed(1)} ${(box.h * 1.5).toFixed(1)}`;
  }

  // play once
  useEffect(() => {
    if (!inView || !box || doneRef.current) return undefined;
    const mp = maskPathRef.current;
    const fp = flourishRef.current;
    if (!mp || !fp) return undefined;

    const ml = mp.getTotalLength();
    const fl = fp.getTotalLength();
    mp.style.strokeDasharray = `${ml}`;
    fp.style.strokeDasharray = `${fl}`;

    if (reduce) {
      mp.style.strokeDashoffset = "0";
      fp.style.strokeDashoffset = "0";
      doneRef.current = true;
      setCredit(true);
      return undefined;
    }

    mp.style.strokeDashoffset = `${ml}`;
    fp.style.strokeDashoffset = `${fl}`;

    let second;
    const first = animate(0, 1, {
      duration: 2.8,
      ease: [0.45, 0, 0.25, 1],
      onUpdate: (v) => {
        mp.style.strokeDashoffset = `${ml * (1 - v)}`;
      },
      onComplete: () => {
        setCredit(true);
        second = animate(0, 1, {
          duration: 0.9,
          ease: EASE,
          onUpdate: (v) => {
            fp.style.strokeDashoffset = `${fl * (1 - v)}`;
          },
          onComplete: () => {
            doneRef.current = true;
          },
        });
      },
    });

    return () => {
      first.stop();
      second?.stop();
    };
  }, [inView, box, reduce]);

  return (
    <div
      ref={wrapRef}
      className="pointer-events-none absolute bottom-6 right-6 z-10 select-none text-right sm:bottom-10 sm:right-10"
    >
      <style>{FONT_CSS}</style>

      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={inView ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.6 }}
        className={`text-[11px] tracking-wide text-zinc-600 ${mono}`}
      >
        Designed &amp; built by
      </motion.p>

      <div className="mt-1 h-[96px] w-[300px] -rotate-3 sm:h-[124px] sm:w-[380px]">
        <svg
          viewBox={vb}
          preserveAspectRatio="xMaxYMid meet"
          className="h-full w-full overflow-visible"
          fill="none"
          role="img"
          aria-label="Karan Sahu"
        >
          {/* invisible copy, only used to measure the real text size */}
          <text
            ref={measureRef}
            x="0"
            y="100"
            fontSize="100"
            visibility="hidden"
            style={{ fontFamily: SIG_FONT }}
          >
            Karan Sahu
          </text>

          {box && (
            <>
              <defs>
                <mask
                  id={`sigmask${uid}`}
                  maskUnits="userSpaceOnUse"
                  x={box.x - 40}
                  y={box.y - 40}
                  width={box.w + 80}
                  height={box.h + 80}
                >
                  <path
                    ref={maskPathRef}
                    d={maskD}
                    fill="none"
                    stroke="#fff"
                    strokeWidth={box.h * 0.4}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ strokeDasharray: 99999, strokeDashoffset: 99999 }}
                  />
                </mask>
              </defs>

              <text
                x="0"
                y="100"
                fontSize="100"
                fill="#f3ece0"
                mask={`url(#sigmask${uid})`}
                style={{ fontFamily: SIG_FONT }}
              >
                Karan Sahu
              </text>

              <path
                ref={flourishRef}
                d={flourishD}
                stroke="#ffb454"
                strokeWidth="2.6"
                strokeLinecap="round"
                style={{ strokeDasharray: 99999, strokeDashoffset: 99999 }}
              />
            </>
          )}
        </svg>
      </div>

      <motion.p
        initial={{ opacity: 0, y: 8 }}
        animate={credit ? { opacity: 1, y: 0 } : undefined}
        transition={{ duration: 0.7 }}
        className={`mt-1 text-[10px] tracking-[0.2em] text-zinc-700 ${mono}`}
      >
        codevolve <span className="text-amber-400">X</span> · 2026
      </motion.p>
    </div>
  );
};

/* ---------- subtle snowfall ---------- */

function Snowfall() {
  const flakes = Array.from({ length: 14 }, (_, i) => ({
    left: `${(i * 37 + 11) % 100}%`,
    delay: `${(i % 7) * -2.1}s`,
    duration: `${15 + (i % 5) * 2}s`,
    size: `${2 + (i % 3)}px`,
    opacity: 0.18 + (i % 4) * 0.07,
  }));

  return (
    <>
      <style>{`
        @keyframes cx-gentle-snow {
          0% { transform: translate3d(0, -8vh, 0); }
          100% { transform: translate3d(18px, 108vh, 0); }
        }
        .cx-snowflake {
          position: absolute;
          top: -10vh;
          border-radius: 9999px;
          background: #f3ece0;
          pointer-events: none;
          animation-name: cx-gentle-snow;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          will-change: transform;
        }
        @media (prefers-reduced-motion: reduce) {
          .cx-snowflake { animation: none; display: none; }
        }
      `}</style>
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {flakes.map((flake, i) => (
          <span
            key={i}
            className="cx-snowflake"
            style={{
              left: flake.left,
              width: flake.size,
              height: flake.size,
              opacity: flake.opacity,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
            }}
          />
        ))}
      </div>
    </>
  );
}

/* ---------- headline words rise out of a mask ---------- */

const headline = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const word = {
  hidden: { y: "115%", rotate: 5 },
  show: { y: "0%", rotate: 0, transition: { duration: 0.9, ease: EASE } },
};

function Word({ children, className = "" }) {
  return (
    <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
      <motion.span variants={word} className={`inline-block origin-bottom-left ${className}`}>
        {children}
      </motion.span>
    </span>
  );
}

/* ---------- button that leans toward the cursor ---------- */

function Magnetic({ children }) {
  const reduce = useReducedMotion();
  const x = useSpring(0, { stiffness: 220, damping: 14 });
  const y = useSpring(0, { stiffness: 220, damping: 14 });

  const move = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.18);
    y.set((e.clientY - r.top - r.height / 2) * 0.3);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div onPointerMove={move} onPointerLeave={reset}>
      <motion.div style={{ x, y }} whileTap={{ scale: 0.96 }}>
        {children}
      </motion.div>
    </div>
  );
}

const CTA =
  "group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#ffb454] px-8 py-4 text-sm font-semibold text-[#1d1a16] transition-colors duration-500 hover:bg-[#ffc272] sm:w-auto";
const SHINE =
  "pointer-events-none absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/40 blur-sm transition-[left] duration-700 group-hover:left-[120%]";

export default function HeroSection() {
  const { user } = useSelector((state) => state.profile);
  const [snowing, setSnowing] = useState(true);
  const [run, setRun] = useState(0);
  const deskRef = useRef(null);

  // warm light that trails the cursor
  const mx = useSpring(-600, { stiffness: 90, damping: 20 });
  const my = useSpring(-600, { stiffness: 90, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, rgba(255,180,84,0.09), transparent 70%)`;
  const follow = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  // "Watch demo" replays the desk from the start
  const replay = () => {
    setRun((v) => v + 1);
    deskRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <MotionConfig reducedMotion="user">
    <section
      onPointerMove={follow}
      className="relative overflow-hidden bg-[#100f0d] px-5 pb-52 pt-36 sm:px-8 sm:pb-56 lg:pt-44"
    >
      <motion.div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />
      {snowing && <Snowfall />}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
        {/* left: words */}
        <motion.div variants={container} initial="hidden" animate="show" className="max-w-2xl">
          <motion.div variants={item} className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#ffb454]" />
            <p className="text-sm text-zinc-500">
              {user?.firstName ? `Welcome back, ${user.firstName}` : "Winter 2026 · Video courses for developers"}
            </p>
          </motion.div>

          <motion.h1
            variants={headline}
            className={`mt-7 text-5xl font-semibold leading-[1.02] tracking-tight text-[#f3ece0] sm:text-6xl lg:text-[5.25rem] ${display}`}
          >
            <Word>Learn</Word> <Word>by</Word> <Word>building</Word>
            <br />
            <span className="relative inline-block">
              <Word className="text-[#ffb454]">real</Word>
              <svg
                aria-hidden
                viewBox="0 0 100 12"
                preserveAspectRatio="none"
                className="absolute -bottom-2 left-0 h-3 w-full overflow-visible"
                fill="none"
              >
                <motion.path
                  d="M2 9 C 30 2, 68 2, 98 7"
                  stroke="#ffb454"
                  strokeWidth="3"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ opacity: 0, pathLength: 0 }}
                  animate={{ opacity: 1, pathLength: 1 }}
                  transition={{ duration: 0.7, ease: EASE, delay: 1.1 }}
                />
              </svg>
            </span>{" "}
            <Word>
              things<span className="text-[#c2463b]">.</span>
            </Word>
          </motion.h1>

          <motion.p variants={item} className="mt-7 max-w-lg text-lg leading-relaxed text-zinc-400">
            Hands-on courses from working instructors. Go at your own pace, ship projects as you
            learn, and keep your progress wherever you left off.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Magnetic>
              <NavLink
                to={user?.accountType === "Instructor" ? "/dashboard/my-courses" : "/catalogue"}
                className={CTA}
              >
                <span aria-hidden className={SHINE} />
                {user?.accountType === "Instructor" ? "Your Courses" : "Explore Catalogue"}
                <HiArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
              </NavLink>
            </Magnetic>
            {user ? (
              <NavLink
                to={
                  user.accountType === "Student"
                    ? "/dashboard/enrolled-courses"
                    : "/dashboard/instructor"
                }
                className="group flex w-full items-center justify-center gap-2.5 rounded-full px-6 py-4 text-sm text-zinc-300 transition-colors duration-500 hover:text-[#ffb454] sm:w-auto"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-colors duration-500 group-hover:border-[#ffb454]/60">
                  <HiArrowRight className="h-3.5 w-3.5" />
                </span>
                Dashboard
              </NavLink>
            ) : (
              <button
                type="button"
                onClick={replay}
                className="group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-6 py-4 text-sm text-zinc-300 transition-colors duration-500 hover:text-[#ffb454] sm:w-auto"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-colors duration-500 group-hover:border-[#ffb454]/60">
                  <HiPlay className="h-3.5 w-3.5 translate-x-px" />
                </span>
                Watch demo
              </button>
            )}
          </motion.div>

          <motion.dl
            variants={container}
            className="mt-16 grid grid-cols-1 gap-6 border-t border-white/[0.07] pt-8 sm:grid-cols-3"
          >
            {FACTS.map(([title, text]) => (
              <motion.div key={title} variants={item} whileHover={{ y: -4 }}>
                <dt className={`text-[15px] font-medium text-[#f3ece0] ${display}`}>{title}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-zinc-500">{text}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </motion.div>

     
        <motion.div
          ref={deskRef}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.4 }}
          className="px-2 -mt-4 lg:-mt-28"
        >
          <BuildStage key={run} />
        </motion.div>
      </div>

      <button
        type="button"
        aria-pressed={snowing}
        onClick={() => setSnowing((v) => !v)}
        className={`absolute bottom-3 left-3 z-20 flex cursor-pointer items-center gap-2 rounded-full border border-white/10 bg-[#100f0d]/80 px-3 py-1.5 text-[11px] text-zinc-400 transition-colors hover:border-[#ffb454]/50 hover:text-[#f3ece0] ${mono}`}
      >
        <span aria-hidden>❄</span>
        {snowing ? "snow: on" : "snow: off"}
      </button>
      <Signature />
    </section>
    </MotionConfig>
  );
}
