import React, { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { SiGithub } from "react-icons/si";
import { FaLinkedinIn, FaTwitter } from "react-icons/fa";
import { HiArrowRight, HiArrowUp } from "react-icons/hi2";

const EASE = [0.23, 1, 0.32, 1];

const display = "font-['Space_Grotesk',ui-sans-serif,system-ui,sans-serif]";
const mono = "font-['JetBrains_Mono',ui-monospace,monospace]";

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

const LINKS = {
  Platform: [
    ["Courses", "/catalogue"],
    ["Learning Paths", "#"],
    ["Instructors", "#"],
    ["Pricing", "#"],
  ],
  Company: [
    ["About Us", "#"],
    ["Careers", "#"],
    ["Blog", "#"],
    ["Press", "#"],
  ],
  Support: [
    ["Help Centre", "#"],
    ["Contact Us", "#"],
    ["Community", "#"],
    ["Status", "#"],
  ],
  Legal: [
    ["Privacy Policy", "#"],
    ["Terms of Service", "#"],
    ["Cookie Policy", "#"],
  ],
};

const SOCIALS = [
  { Icon: FaTwitter, href: "#", label: "Twitter" },
  { Icon: FaLinkedinIn, href: "https://www.linkedin.com/in/karan-sahu7", label: "LinkedIn" },
  { Icon: SiGithub, href: "https://www.github.com/iamkaran00", label: "GitHub" },
];

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
};
const item = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.95, ease: EASE } },
};

const WORD = "codevolveX".split("");
// every letter travels at its own speed, so they rise out of the bottom
// edge at different rates and line up as you reach the end of the page
const SPEEDS = [1.0, 1.7, 0.8, 2.0, 1.25, 1.8, 0.9, 1.55, 1.1, 1.9];
const TRAVEL = 120; // px, scaled by each letter's speed

const WORD_STYLE = { WebkitTextStroke: "1.5px rgba(243,236,224,0.22)" };

const Hat = ({ className }) => (
  <svg aria-hidden viewBox="0 0 40 32" className={`pointer-events-none absolute ${className}`} style={{ WebkitTextStroke: 0 }}>
    <path d="M5 25 C6 8 20 -1 36 10 C28 10 27 16 28 25Z" fill="#a83a31" />
    <circle cx="35" cy="12" r="4.5" fill="#f3ece0" />
    <rect x="1" y="21" width="32" height="9" rx="4.5" fill="#f3ece0" />
  </svg>
);

const Letters = () =>
  WORD.map((c, i) => (
    <span
      key={i}
      data-l={i}
      className="inline-block will-change-transform"
      style={{ transform: `translateY(${SPEEDS[i] * TRAVEL}px)` }}
    >
      <span className="relative inline-block transition-[transform,color] duration-300 ease-out hover:-translate-y-[1.6vw] hover:text-[#a83a31]">
        {c}
        {c === "X" && <Hat className="-right-[3.2vw] -top-[2.6vw] h-[7.2vw] w-[9vw] rotate-12" />}
      </span>
    </span>
  ));

const SANTA_LINES = [
  "i see you scrolled all the way down.",
  "you have 37 unfinished tutorials. i checked.",
  "naughty: you pushed to main on a friday.",
  "nice: you actually read a footer.",
  "i asked for cookies. your site gave me 3rd party ones.",
  "ho ho ho. now go finish that course.",
];

function Santa() {
  const svgRef = useRef(null);
  const eyes = useRef(null);
  const [line, setLine] = useState(-1);

  useEffect(() => {
    const look = (e) => {
      const svg = svgRef.current;
      if (!svg || !eyes.current) return;
      const r = svg.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.55);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 120);
      eyes.current.setAttribute(
        "transform",
        `translate(${((dx / d) * 3.2 * k).toFixed(2)} ${((dy / d) * 2.6 * k).toFixed(2)})`
      );
    };
    window.addEventListener("pointermove", look, { passive: true });
    return () => window.removeEventListener("pointermove", look);
  }, []);

  return (
    <div className="absolute bottom-full left-1/2 z-10 -translate-x-1/2">
      <AnimatePresence mode="wait">
        <motion.p
          key={line}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          aria-live="polite"
          className="pointer-events-none absolute bottom-full left-1/2 mb-2 w-max max-w-[230px] -translate-x-1/2 rounded-2xl bg-[#f3ece0] px-4 py-2 text-center text-[13px] leading-snug text-[#1d1a16]"
        >
          {line < 0 ? "psst. click me." : SANTA_LINES[line % SANTA_LINES.length]}
        </motion.p>
      </AnimatePresence>

      <motion.button
        type="button"
        aria-label="Talk to Santa"
        onClick={() => setLine((v) => v + 1)}
        initial={{ y: 60 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true }}
        transition={{ type: "spring", stiffness: 160, damping: 13, delay: 0.3 }}
        whileTap={{ scaleY: 0.9, scaleX: 1.07 }}
        style={{ originY: 1 }}
        className="block cursor-pointer"
      >
        <svg ref={svgRef} viewBox="0 0 220 150" className="block h-[118px] w-[173px] sm:h-[150px] sm:w-[220px]">
          <circle cx="110" cy="98" r="50" fill="#e8b79d" />
          <path d="M58 104 C38 112 44 138 62 140 C64 156 90 162 110 150 C130 162 156 156 158 140 C176 138 182 112 162 104 C150 128 70 128 58 104Z" fill="#f3ece0" />
          <path d="M58 72 C58 18 120 -2 176 34 C152 34 150 50 162 72Z" fill="#a83a31" />
          <circle cx="179" cy="39" r="15" fill="#f3ece0" />
          <rect x="48" y="62" width="124" height="25" rx="12.5" fill="#f3ece0" />
          <circle cx="90" cy="102" r="10" fill="#fff" />
          <circle cx="130" cy="102" r="10" fill="#fff" />
          <g ref={eyes}>
            <circle cx="90" cy="102" r="5" fill="#1d1a16" />
            <circle cx="130" cy="102" r="5" fill="#1d1a16" />
          </g>
          <circle cx="110" cy="122" r="12" fill="#d98a78" />
          <path d="M110 133 C92 118 66 128 74 141 C88 149 102 146 110 137 C118 146 132 149 146 141 C154 128 128 118 110 133Z" fill="#fff" />
          <path d="M10 150 V136 C10 116 44 116 44 136 V150Z M176 150 V136 C176 116 210 116 210 136 V150Z" fill="#a83a31" />
          <path d="M21 128 V140 M33 128 V140 M187 128 V140 M199 128 V140" stroke="#7d2721" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </motion.button>
    </div>
  );
}

function SleighRide({ id, onDone }) {
  return (
    <motion.div
      key={id}
      aria-hidden
      className="pointer-events-none fixed bottom-6 right-4 z-[80] text-[#f3ece0]"
      initial={{ x: 0, y: 0, rotate: -12, opacity: 0 }}
      animate={{ x: "-85vw", y: "-105vh", rotate: -38, opacity: [0, 1, 1, 1] }}
      transition={{ duration: 2.4, ease: [0.5, 0, 0.75, 0.6] }}
      onAnimationComplete={onDone}
    >
      <svg viewBox="0 0 230 60" className="h-[58px] w-[222px] -scale-x-100" fill="currentColor">
        <path d="M14 18 q16 -2 16 14 h30 q10 0 14 -10 v22 H24 q-14 0 -10 -26 M12 50 H78 q12 0 12 -10 h-4 q0 6 -8 6 H12z" fill="#a83a31" />
        <circle cx="46" cy="18" r="11" />
        <path d="M80 34 L128 32" stroke="currentColor" strokeWidth="1.5" />
        <path d="M126 24 h38 l10 -16 h12 v10 h-9 l-6 16 v18 h-5 V38 h-28 v14 h-5 V36z M178 8 l-4 -8 M182 8 l5 -8" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="189" cy="13" r="4" fill="#c2463b" />
      </svg>
    </motion.div>
  );
}

 export const Footer = () => {
  const year = new Date().getFullYear();
  const reduce = useReducedMotion();

  const footerRef = useRef(null);
  const wordRef = useRef(null);
  const [ride, setRide] = useState(null);
 
  useEffect(() => {
    if (!wordRef.current) return undefined;
    const letters = wordRef.current.querySelectorAll("[data-l]");
    let raf;

    const update = () => {
      if (!footerRef.current) return;
      const rect = footerRef.current.getBoundingClientRect();
      const p = Math.max(
        0,
        Math.min(1, (window.innerHeight - rect.top) / rect.height)
      );
      letters.forEach((el) => {
        const i = Number(el.dataset.l);
        el.style.transform = `translateY(${(1 - p) * SPEEDS[i] * TRAVEL}px)`;
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const toTop = () => {
    if (!reduce) setRide(Date.now());
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <footer
      ref={footerRef}
      className="relative overflow-hidden border-t border-white/[0.07] bg-[#100f0d] pt-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{ backgroundImage: GRAIN }}
      />

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-40px" }}
        className="relative mx-auto max-w-7xl px-5 sm:px-8"
      >
        {/* closing CTA */}
        <motion.div
          variants={item}
          className="flex flex-col justify-between gap-8 border-b border-white/[0.07] pb-16 lg:flex-row lg:items-end"
        >
          <div>
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#ffb454]" />
              <p className={`text-[11px] uppercase tracking-[0.25em] text-zinc-500 ${mono}`}>
                Santa checked your GitHub. He has concerns.
              </p>
            </div>
            <h2
              className={`mt-6 text-4xl font-semibold leading-[1.04] tracking-tight text-[#f3ece0] sm:text-6xl ${display}`}
            >
              Go build something
              <br />
              <span className="text-[#ffb454]">real</span>
              <span className="text-[#c2463b]">.</span>
            </h2>
          </div>

          <NavLink
            to="/catalogue"
            className="group flex w-full items-center justify-center gap-2 rounded-full bg-[#ffb454] px-8 py-4 text-sm font-semibold text-[#1d1a16] transition-all duration-500 hover:bg-[#ffc272] active:scale-[0.98] sm:w-auto"
          >
            Explore Catalogue
            <HiArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
          </NavLink>
        </motion.div>

        {/* brand + links */}
        <div className="grid grid-cols-1 gap-14 py-16 lg:grid-cols-12 lg:gap-8">
          <motion.div variants={item} className="flex flex-col items-start lg:col-span-4">
            <NavLink
              to="/"
              className={`mb-6 text-2xl font-semibold tracking-tight text-[#f3ece0] ${display}`}
            >
              codevolve
              <span className="relative inline-block text-[#ffb454]">
                X
                <Hat className="-right-[13px] -top-[10px] h-[22px] w-[28px] rotate-12" />
              </span>
            </NavLink>
            <p className="mb-8 max-w-[320px] text-[15px] leading-relaxed text-zinc-500">
              The modern platform for developers who build, not just learn. Elf approved.
              Master the stack, ship real code, and elevate your engineering
              journey.
            </p>

            <div className="flex gap-3">
              {SOCIALS.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-zinc-500 transition-all duration-500 hover:-translate-y-1 hover:border-[#ffb454] hover:bg-[#ffb454] hover:text-[#1d1a16]"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8 lg:pl-10">
            {Object.entries(LINKS).map(([heading, items]) => (
              <motion.div key={heading} variants={item}>
                <p className={`mb-6 text-[11px] uppercase tracking-[0.25em] text-zinc-600 ${mono}`}>
                  {heading}
                </p>
                <ul className="flex flex-col gap-3.5">
                  {items.map(([label, to]) => (
                    <li key={label}>
                      <NavLink
                        to={to}
                        className="group inline-flex items-center gap-2 text-[14px] text-zinc-400 transition-colors duration-500 hover:text-[#ffb454]"
                      >
                        <span className="h-px w-0 bg-[#ffb454] transition-all duration-500 group-hover:w-3" />
                        {label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* giant wordmark: letters rise on scroll, hop on hover */}
      <div className="relative mx-auto -mb-[2.2vw] max-w-[1800px] select-none overflow-hidden px-2 pt-[5vw]">
        <div ref={wordRef} className="flex justify-center">
          <span
            aria-hidden
            className={`block whitespace-nowrap pr-[2vw] text-[17vw] font-bold leading-[0.85] tracking-tighter text-transparent ${display}`}
            style={WORD_STYLE}
          >
            <Letters />
          </span>
        </div>
      </div>

      {/* bottom bar */}
      <div className="relative mt-24 border-t border-white/[0.07] bg-[#100f0d] sm:mt-28">
        <Santa />
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-6 sm:flex-row sm:px-8">
          <p className="text-[13px] text-zinc-600">
            © {year} <span className="text-zinc-400">codevolveX</span>. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8">
            

            <p className="hidden text-[13px] text-zinc-600 sm:block">
              Built with <span className="text-[#c2463b]">♥</span> and questionable amounts of cocoa.
            </p>

            <button
              onClick={toTop}
              aria-label="Back to top"
              className="group flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 text-zinc-400 transition-all duration-500 hover:border-[#ffb454] hover:bg-[#ffb454] hover:text-[#1d1a16]"
            >
              <HiArrowUp className="transition-transform duration-500 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
      {ride && <SleighRide key={ride} id={ride} onDone={() => setRide(null)} />}
    </footer>
  );
};
