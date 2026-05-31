"use client";

import { motion } from "framer-motion";
import {
  BookOpenIcon,
  GlobeIcon,
  MapPinIcon,
  ScrollTextIcon,
  SparklesIcon,
  UserIcon,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import jesusProfile from "@/lib/character";

type Tab = "profile" | "traits" | "instructions";

const STAT_COLORS: Record<string, string> = {
  Wisdom: "oklch(0.65 0.18 250)",
  Compassion: "oklch(0.65 0.18 25)",
  Courage: "oklch(0.65 0.18 45)",
  Patience: "oklch(0.65 0.18 160)",
  Conviction: "oklch(0.65 0.18 300)",
  Humility: "oklch(0.65 0.18 200)",
};

function StatBar({ label, value }: { label: string; value: number }) {
  const color = STAT_COLORS[label] ?? "oklch(0.65 0.18 45)";
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-foreground/80">{label}</span>
        <span className="tabular-nums text-muted-foreground">{value}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          animate={{ width: `${value}%` }}
          className="h-full rounded-full"
          initial={{ width: 0 }}
          style={{ background: color }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
        />
      </div>
    </div>
  );
}

const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: "profile", label: "Profile", icon: <UserIcon className="size-3.5" /> },
  {
    id: "traits",
    label: "Traits & Stats",
    icon: <SparklesIcon className="size-3.5" />,
  },
  {
    id: "instructions",
    label: "Roleplay Guide",
    icon: <ScrollTextIcon className="size-3.5" />,
  },
];

export function CharacterDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const profile = jesusProfile;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Hero banner */}
      <div className="relative overflow-hidden border-b border-border/40 bg-sidebar">
        {/* Background glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 60% at 50% 100%, oklch(0.65 0.18 45 / 0.12), transparent 70%)",
          }}
        />

        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-6 py-12 md:flex-row md:items-end md:gap-8 md:py-16">
          {/* Avatar */}
          <motion.div
            animate={{ opacity: 1, scale: 1 }}
            className="relative shrink-0"
            initial={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="absolute -inset-1 rounded-2xl opacity-60"
              style={{
                background:
                  "linear-gradient(135deg, oklch(0.65 0.18 45), oklch(0.65 0.18 25))",
                filter: "blur(8px)",
              }}
            />
            <div className="relative size-28 overflow-hidden rounded-2xl border-2 border-[oklch(0.65_0.18_45_/_0.4)] md:size-36">
              <Image
                alt={profile.name}
                fill
                priority
                src={profile.avatar}
                style={{ objectFit: "cover" }}
              />
            </div>
          </motion.div>

          {/* Info */}
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-2 text-center md:items-start md:text-left"
            initial={{ opacity: 0, y: 12 }}
            transition={{
              delay: 0.15,
              duration: 0.5,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-[oklch(0.65_0.18_45_/_0.4)] bg-[oklch(0.65_0.18_45_/_0.1)] px-2.5 py-0.5 text-[11px] font-medium text-[oklch(0.65_0.18_45)] uppercase tracking-wider">
                Character
              </span>
            </div>
            <h1 className="font-bold text-2xl tracking-tight text-foreground md:text-3xl">
              {profile.fullName}
            </h1>
            <p className="text-muted-foreground text-sm">{profile.tagline}</p>
            <div className="mt-1 flex flex-wrap items-center justify-center gap-3 text-xs text-muted-foreground md:justify-start">
              <span className="flex items-center gap-1">
                <MapPinIcon className="size-3" />
                {profile.origin}
              </span>
              <span className="flex items-center gap-1">
                <GlobeIcon className="size-3" />
                {profile.era}
              </span>
              <span className="flex items-center gap-1">
                <BookOpenIcon className="size-3" />
                {profile.languages.join(", ")}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="relative mx-auto flex max-w-4xl gap-1 px-6 pb-0">
          {tabs.map((tab) => (
            <button
              className={`flex items-center gap-1.5 rounded-t-lg border border-b-0 px-4 py-2 text-[13px] font-medium transition-colors ${
                activeTab === tab.id
                  ? "border-border/40 bg-background text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              type="button"
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="mx-auto w-full max-w-4xl flex-1 px-6 py-8">
        {activeTab === "profile" && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-6 md:grid-cols-2"
            initial={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
          >
            {/* Bio */}
            <div className="md:col-span-2">
              <div className="rounded-xl border border-border/40 bg-card p-6">
                <h2 className="mb-3 font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                  Biography
                </h2>
                <p className="text-sm leading-relaxed text-foreground/80">
                  {profile.bio}
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="rounded-xl border border-border/40 bg-card p-6">
              <h2 className="mb-4 font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                Character Stats
              </h2>
              <div className="flex flex-col gap-4">
                {profile.stats.map((stat) => (
                  <StatBar
                    key={stat.label}
                    label={stat.label}
                    value={stat.value}
                  />
                ))}
              </div>
            </div>

            {/* Languages */}
            <div className="rounded-xl border border-border/40 bg-card p-6">
              <h2 className="mb-4 font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                Languages
              </h2>
              <div className="flex flex-wrap gap-2">
                {profile.languages.map((lang) => (
                  <span
                    className="rounded-lg border border-border/50 bg-muted px-3 py-1.5 text-xs font-medium text-foreground/80"
                    key={lang}
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "traits" && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            initial={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
          >
            {profile.traits.map((trait, i) => (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-border/40 bg-card p-5"
                initial={{ opacity: 0, y: 8 }}
                key={trait.label}
                transition={{ delay: i * 0.05, duration: 0.3 }}
              >
                <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {trait.label}
                </div>
                <div className="text-sm font-medium text-foreground">
                  {trait.value}
                </div>
              </motion.div>
            ))}

            {/* Stats card */}
            <div className="rounded-xl border border-border/40 bg-card p-5 sm:col-span-2 lg:col-span-3">
              <h2 className="mb-4 font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                Attribute Scores
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {profile.stats.map((stat) => (
                  <StatBar
                    key={stat.label}
                    label={stat.label}
                    value={stat.value}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "instructions" && (
          <motion.div
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-6"
            initial={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.3 }}
          >
            <div className="rounded-xl border border-border/40 bg-card p-6">
              <h2 className="mb-3 font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                Roleplay Instructions
              </h2>
              <p className="text-sm leading-relaxed text-foreground/80">
                {profile.roleplayInstructions}
              </p>
            </div>
            <div className="rounded-xl border border-border/40 bg-card p-6">
              <h2 className="mb-3 font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                System Prompt
              </h2>
              <pre className="whitespace-pre-wrap rounded-lg bg-muted p-4 text-xs leading-relaxed text-foreground/80">
                {profile.systemPrompt}
              </pre>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
