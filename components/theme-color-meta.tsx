"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";
import { DARK_THEME_COLOR, LIGHT_THEME_COLOR } from "@/lib/theme-colors";

export function ThemeColorMeta() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const activeTheme =
      resolvedTheme ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    const themeColor =
      activeTheme === "dark" ? DARK_THEME_COLOR : LIGHT_THEME_COLOR;
    const existingMeta = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]'
    );

    if (existingMeta) {
      existingMeta.content = themeColor;
      return;
    }

    const meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = themeColor;
    document.head.appendChild(meta);
  }, [resolvedTheme]);

  return null;
}
