"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";

type SplashScreenProps = {
  onComplete: () => void;
};

// Glitch clip-path keyframes — rendered via inline style animation
const GLITCH_CLIPS = [
  "inset(0 0 0 0)",
  "inset(10% 0 80% 0)",
  "inset(40% 0 30% 0)",
  "inset(70% 0 10% 0)",
  "inset(0 0 0 0)",
];

function GlitchLayer({
  color,
  offset,
  delay,
}: {
  color: string;
  offset: number;
  delay: number;
}) {
  return (
    <motion.div
      animate={{
        x: [0, offset, -offset, offset / 2, 0],
        clipPath: GLITCH_CLIPS,
        opacity: [0, 0.7, 0.5, 0.8, 0],
      }}
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
      initial={{ opacity: 0 }}
      style={{ mixBlendMode: "screen" }}
      transition={{
        delay,
        duration: 0.18,
        repeat: 3,
        repeatDelay: 0.6,
        ease: "easeInOut",
      }}
    >
      <div
        className="relative size-32 md:size-44"
        style={{ filter: `drop-shadow(0 0 12px ${color})` }}
      >
        <Image
          alt=""
          aria-hidden="true"
          fill
          src="/logo.jpg"
          style={{ objectFit: "contain" }}
        />
      </div>
    </motion.div>
  );
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<"enter" | "glitch" | "exit">("enter");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("glitch"), 800);
    const t2 = setTimeout(() => setPhase("exit"), 2600);
    const t3 = setTimeout(() => onComplete(), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "exit" && (
        <motion.div
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[oklch(0.08_0_0)]"
          exit={{ opacity: 0 }}
          initial={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        >
          {/* Radial glow background */}
          <motion.div
            animate={{
              opacity: [0.15, 0.35, 0.15],
              scale: [1, 1.15, 1],
            }}
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 60% 50% at 50% 50%, oklch(0.65 0.18 45 / 0.25), transparent 70%)",
            }}
            transition={{
              duration: 2.5,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          />

          {/* Scanlines overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 2px, oklch(1 0 0) 2px, oklch(1 0 0) 4px)",
            }}
          />

          {/* Logo container */}
          <div className="relative flex items-center justify-center">
            {/* Pulse ring */}
            <motion.div
              animate={{
                scale: [1, 1.6, 1],
                opacity: [0.4, 0, 0.4],
              }}
              className="absolute size-48 rounded-full border border-[oklch(0.65_0.18_45_/_0.4)] md:size-64"
              transition={{
                duration: 2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeOut",
              }}
            />
            <motion.div
              animate={{
                scale: [1, 1.9, 1],
                opacity: [0.2, 0, 0.2],
              }}
              className="absolute size-48 rounded-full border border-[oklch(0.65_0.18_45_/_0.2)] md:size-64"
              transition={{
                delay: 0.4,
                duration: 2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeOut",
              }}
            />

            {/* Main logo */}
            <motion.div
              animate={{
                opacity: 1,
                scale: 1,
                filter: [
                  "drop-shadow(0 0 8px oklch(0.65 0.18 45 / 0.4))",
                  "drop-shadow(0 0 24px oklch(0.65 0.18 45 / 0.8))",
                  "drop-shadow(0 0 8px oklch(0.65 0.18 45 / 0.4))",
                ],
              }}
              className="relative size-32 overflow-hidden rounded-2xl md:size-44"
              initial={{ opacity: 0, scale: 0.8 }}
              transition={{
                opacity: { duration: 0.5 },
                scale: { duration: 0.5, ease: [0.34, 1.56, 0.64, 1] },
                filter: {
                  duration: 2,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                },
              }}
            >
              <Image
                alt="HolyCraft logo"
                fill
                priority
                src="/logo.jpg"
                style={{ objectFit: "cover" }}
              />
            </motion.div>

            {/* Glitch layers */}
            {phase === "glitch" && (
              <>
                <GlitchLayer color="oklch(0.7 0.25 25)" delay={0} offset={6} />
                <GlitchLayer
                  color="oklch(0.7 0.2 200)"
                  delay={0.08}
                  offset={-5}
                />
              </>
            )}
          </div>

          {/* App name */}
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 flex flex-col items-center gap-2"
            initial={{ opacity: 0, y: 12 }}
            transition={{ delay: 0.4, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1 className="font-bold text-3xl tracking-[0.15em] text-[oklch(0.92_0.04_45)] md:text-4xl">
              HOLY<span className="text-[oklch(0.65_0.18_45)]">CRAFT</span>
            </h1>
            <motion.p
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              className="text-[oklch(0.55_0.06_45)] text-xs tracking-[0.3em] uppercase"
              transition={{ duration: 2.5, repeat: Number.POSITIVE_INFINITY }}
            >
              Roleplay Engine
            </motion.p>
          </motion.div>

          {/* Loading bar */}
          <motion.div className="absolute bottom-12 h-px w-32 overflow-hidden rounded-full bg-[oklch(0.25_0_0)]">
            <motion.div
              animate={{ x: ["−100%", "100%"] }}
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[oklch(0.65_0.18_45)] to-transparent"
              initial={{ x: "-100%" }}
              transition={{
                duration: 1.2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "easeInOut",
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
