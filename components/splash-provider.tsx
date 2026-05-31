"use client";

import { useEffect, useState } from "react";
import { SplashScreen } from "./splash-screen";

const SPLASH_KEY = "holycraft_splash_shown";

export function SplashProvider({ children }: { children: React.ReactNode }) {
  const [showSplash, setShowSplash] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const shown = sessionStorage.getItem(SPLASH_KEY);
    if (!shown) {
      setShowSplash(true);
    }
  }, []);

  const handleComplete = () => {
    sessionStorage.setItem(SPLASH_KEY, "1");
    setShowSplash(false);
  };

  if (!mounted) {
    return null;
  }

  return (
    <>
      {showSplash && <SplashScreen onComplete={handleComplete} />}
      <div
        style={{
          opacity: showSplash ? 0 : 1,
          transition: "opacity 0.4s ease",
          pointerEvents: showSplash ? "none" : "auto",
        }}
      >
        {children}
      </div>
    </>
  );
}
