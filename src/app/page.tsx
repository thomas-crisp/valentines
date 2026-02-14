// ╔═══════════════════════════════════════════════════════════════╗
// ║              🌹 PERSONALISATION GUIDE 🌹                    ║
// ║                                                              ║
// ║  1. THEIR_NAME — Change the name on the intro screen        ║
// ║  2. NO_MESSAGES — Edit the teasing messages array            ║
// ║  3. CELEBRATION_TEXT — Edit the celebration paragraph         ║
// ║                                                              ║
// ╚═══════════════════════════════════════════════════════════════╝
"use client";

import { useState, useEffect, useRef, useCallback } from "react";

// 👋 Change this to your girlfriend's name
const THEIR_NAME = "Babe";

// Teasing messages when "No" is clicked
const NO_MESSAGES = [
  "Are you sure? 👉👈",
  "That's not the right answer bestie...",
  "My heart is breaking... 💔",
  "The bear is crying 🐻😭",
  "Last chance I promise...",
  "Okay this is getting embarrassing",
  "I'm not mad, just disappointed",
  "...really?",
  "PLEASE 🥺",
];

// 💌 Edit the celebration paragraph here
const CELEBRATION_TEXT =
  "You've just made me the happiest person ever. Now let's go eat something overpriced and pretend to be classy 🍷";

// Valentine's palette for fireworks
const FIREWORK_COLORS = [
  "#ff6b9d",
  "#ff4757",
  "#ffa502",
  "#ff6348",
  "#eccc68",
];
const HEART_EMOJIS = ["❤️", "💕", "🌸"];

// ─── Fireworks Canvas ────────────────────────────────────────────
function useFireworks(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      size: number;
    }[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const burst = () => {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height * 0.6;
      const color =
        FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      for (let i = 0; i < 30; i++) {
        const angle = (Math.PI * 2 * i) / 30;
        const speed = 1.5 + Math.random() * 3;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          size: 2 + Math.random() * 2,
        });
      }
    };

    // Initial bursts
    for (let i = 0; i < 6; i++) setTimeout(burst, i * 300);
    const burstInterval = setInterval(burst, 1200);

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles = particles.filter((p) => p.alpha > 0.01);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04; // gravity
        p.alpha -= 0.012;
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      clearInterval(burstInterval);
      window.removeEventListener("resize", resize);
    };
  }, [canvasRef]);
}

// ─── Floating Hearts (DOM injection) ─────────────────────────────
function useFloatingHearts(active: boolean) {
  useEffect(() => {
    if (!active) return;

    const interval = setInterval(() => {
      const heart = document.createElement("div");
      heart.className = "floating-heart";
      heart.textContent =
        HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
      heart.style.left = Math.random() * 100 + "vw";
      heart.style.setProperty(
        "--duration",
        4 + Math.random() * 3 + "s"
      );
      heart.style.setProperty(
        "--drift",
        (Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 40) + "px"
      );
      heart.style.fontSize = 1 + Math.random() * 1.5 + "rem";
      document.body.appendChild(heart);

      heart.addEventListener("animationend", () => heart.remove());
    }, 600);

    return () => clearInterval(interval);
  }, [active]);
}

// ─── Decorative hearts around a card ─────────────────────────────
function DecorativeHearts() {
  const hearts = [
    { emoji: "💗", top: "-12px", left: "-12px", delay: "0s" },
    { emoji: "💕", top: "-10px", right: "20px", delay: "0.5s" },
    { emoji: "🌸", bottom: "-10px", left: "30px", delay: "1s" },
    { emoji: "❤️", bottom: "-12px", right: "-8px", delay: "1.5s" },
    { emoji: "💖", top: "40%", left: "-18px", delay: "0.8s" },
    { emoji: "🌹", top: "30%", right: "-16px", delay: "1.2s" },
  ];

  return (
    <>
      {hearts.map((h, i) => (
        <span
          key={i}
          className="absolute text-lg sm:text-xl animate-float-around pointer-events-none select-none"
          style={{
            top: h.top,
            left: h.left,
            right: h.right,
            bottom: h.bottom,
            animationDelay: h.delay,
          }}
        >
          {h.emoji}
        </span>
      ))}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MAIN PAGE COMPONENT
// ═══════════════════════════════════════════════════════════════════
export default function ValentinePage() {
  const [stage, setStage] = useState<"intro" | "game" | "celebration">("intro");
  const [transitioning, setTransitioning] = useState(false);
  const [noClickCount, setNoClickCount] = useState(0);
  const [yesScale, setYesScale] = useState(1);
  const [noDisabled, setNoDisabled] = useState(false);
  const [noButtonOffset, setNoButtonOffset] = useState({ x: 0, y: 0 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const gameContainerRef = useRef<HTMLDivElement>(null);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useFireworks(stage === "celebration" ? canvasRef : { current: null });
  useFloatingHearts(stage === "celebration");

  // Detect touch device
  useEffect(() => {
    setIsTouchDevice("ontouchstart" in window);
  }, []);

  // Stage transition helper
  const goToStage = useCallback(
    (next: "intro" | "game" | "celebration") => {
      setTransitioning(true);
      setTimeout(() => {
        setStage(next);
        setTransitioning(false);
      }, 500);
    },
    []
  );

  // ── No button click handler ──
  const handleNoClick = () => {
    if (noDisabled) return;

    const newCount = noClickCount + 1;
    setNoClickCount(newCount);
    setYesScale((s) => Math.min(s + 0.35, 4.5));

    if (newCount >= 7) {
      setNoDisabled(true);
    }
  };

  // ── No button dodge (desktop only) ──
  const handleNoMouseEnter = () => {
    if (isTouchDevice || noDisabled) return;

    const container = gameContainerRef.current;
    const btn = noButtonRef.current;
    if (!container || !btn) return;

    const containerRect = container.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();

    // Random flee direction
    const fleeX = (Math.random() > 0.5 ? 1 : -1) * (80 + Math.random() * 120);
    const fleeY = (Math.random() > 0.5 ? 1 : -1) * (60 + Math.random() * 100);

    // Compute new position and clamp within container
    let newX = noButtonOffset.x + fleeX;
    let newY = noButtonOffset.y + fleeY;

    const maxX = containerRect.width / 2 - btnRect.width / 2 - 10;
    const maxY = containerRect.height / 2 - btnRect.height / 2 - 10;

    newX = Math.max(-maxX, Math.min(maxX, newX));
    newY = Math.max(-maxY, Math.min(maxY, newY));

    setNoButtonOffset({ x: newX, y: newY });
  };

  // ── Yes click handler ──
  const handleYesClick = () => goToStage("celebration");

  // Current teasing subtitle
  const currentMessage =
    noClickCount > 0
      ? NO_MESSAGES[Math.min(noClickCount - 1, NO_MESSAGES.length - 1)]
      : null;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4">
      {/* ═══ STAGE 1: INTRO ═══ */}
      {stage === "intro" && (
        <div
          className={`flex flex-col items-center text-center transition-opacity duration-500 ${
            transitioning ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Bouncing mascots */}
          <div className="flex items-end gap-6 sm:gap-10 mb-6">
            <div className="animate-bounce-in flex flex-col items-center">
              <div className="text-7xl sm:text-8xl">🐻</div>
              <span
                className="text-xl sm:text-2xl font-bold text-pink-500 -mt-1"
                style={{ fontFamily: "var(--font-pacifico)" }}
              >
                T
              </span>
            </div>
            <div className="animate-bounce-in flex flex-col items-center" style={{ animationDelay: "0.15s" }}>
              <div className="text-7xl sm:text-8xl">🐻</div>
              <span
                className="text-xl sm:text-2xl font-bold text-pink-500 -mt-1"
                style={{ fontFamily: "var(--font-pacifico)" }}
              >
                L
              </span>
            </div>
          </div>

          {/* Heading */}
          <h1
            className="font-[var(--font-pacifico)] text-4xl sm:text-5xl text-pink-600 mb-3 animate-fade-in"
            style={{ fontFamily: "var(--font-pacifico)", animationDelay: "0.3s" }}
          >
            Hey {THEIR_NAME} 🌸
          </h1>

          {/* Subheading */}
          <p
            className="text-lg sm:text-xl text-pink-400 mb-10 animate-fade-in"
            style={{ animationDelay: "0.6s" }}
          >
            I have a very important question for you...
          </p>

          {/* Open button */}
          <button
            onClick={() => goToStage("game")}
            className="animate-glow-pulse animate-fade-in rounded-full bg-linear-to-r from-pink-500 to-rose-500 px-10 py-4 text-lg font-bold text-white shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{ animationDelay: "0.9s" }}
          >
            Open 💌
          </button>
        </div>
      )}

      {/* ═══ STAGE 2: GAME ═══ */}
      {stage === "game" && (
        <div
          ref={gameContainerRef}
          className={`relative flex flex-col items-center text-center transition-opacity duration-500 w-full max-w-md mx-auto ${
            transitioning ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Card */}
          <div className="relative rounded-3xl bg-white/80 backdrop-blur-md shadow-2xl p-8 sm:p-10 w-full">
            <DecorativeHearts />

            {/* Question heading */}
            <h2
              className="text-3xl sm:text-4xl text-pink-600 mb-2"
              style={{ fontFamily: "var(--font-pacifico)" }}
            >
              Will you be my Valentine? 💕
            </h2>

            {/* Teasing subtitle */}
            <p className="text-pink-400 text-base sm:text-lg mb-8 min-h-[28px] transition-all duration-300">
              {currentMessage ?? "\u00A0"}
            </p>

            {/* Buttons container */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-6 min-h-[120px]">
              {/* YES button */}
              <button
                onClick={handleYesClick}
                className="rounded-full bg-linear-to-r from-green-400 to-emerald-500 px-8 py-3 font-bold text-white shadow-lg transition-transform duration-300 hover:brightness-110 active:scale-95 origin-center z-10"
                style={{
                  transform: `scale(${yesScale})`,
                }}
              >
                Yes! 💖
              </button>

              {/* NO button */}
              <button
                ref={noButtonRef}
                onClick={handleNoClick}
                onMouseEnter={handleNoMouseEnter}
                disabled={noDisabled}
                title={noDisabled ? "This button has retired 😔" : undefined}
                className={`rounded-full px-8 py-3 font-bold shadow-lg transition-all duration-300 origin-center z-10 ${
                  noDisabled
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed line-through"
                    : "bg-linear-to-r from-red-400 to-rose-500 text-white hover:brightness-110 active:scale-95"
                }`}
                style={{
                  transform: noDisabled
                    ? "scale(0.8)"
                    : isTouchDevice
                    ? `scale(${Math.max(0.5, 1 - noClickCount * 0.08)})`
                    : `translate(${noButtonOffset.x}px, ${noButtonOffset.y}px)`,
                  transition: "all 0.3s ease",
                }}
              >
                {noDisabled ? "No" : "No 😤"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ STAGE 3: CELEBRATION ═══ */}
      {stage === "celebration" && (
        <>
          {/* Fireworks canvas */}
          <canvas
            ref={canvasRef}
            className="fixed inset-0 z-0 pointer-events-none"
          />

          <div
            className={`relative z-10 flex flex-col items-center text-center px-4 transition-opacity duration-500 ${
              transitioning ? "opacity-0" : "opacity-100"
            }`}
          >
            <h1
              className="animate-bouncy-celebration text-5xl sm:text-7xl text-pink-600 mb-4"
              style={{ fontFamily: "var(--font-pacifico)" }}
            >
              YAY!! 🎉
            </h1>

            <p
              className="text-xl sm:text-2xl text-pink-500 mb-6 animate-fade-in"
              style={{ animationDelay: "0.3s" }}
            >
              I knew you&apos;d say yes 😏💕
            </p>

            {/* 💌 Edit CELEBRATION_TEXT at the top of this file */}
            <p
              className="max-w-md text-base sm:text-lg text-pink-400 leading-relaxed animate-fade-in"
              style={{ animationDelay: "0.6s" }}
            >
              {CELEBRATION_TEXT}
            </p>

            <div
              className="mt-8 text-6xl animate-bounce-in"
              style={{ animationDelay: "0.9s" }}
            >
              🐻❤️
            </div>
          </div>
        </>
      )}
    </div>
  );
}
