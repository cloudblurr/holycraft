"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpenIcon,
  ChevronDownIcon,
  PlusIcon,
  SearchIcon,
  TagIcon,
  ToggleLeftIcon,
  ToggleRightIcon,
  TrashIcon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { LoreEntry } from "@/lib/character";
import jesusProfile from "@/lib/character";

const CATEGORY_COLORS: Record<LoreEntry["category"], string> = {
  historical: "oklch(0.65 0.18 200)",
  theological: "oklch(0.65 0.18 45)",
  cultural: "oklch(0.65 0.18 160)",
  personal: "oklch(0.65 0.18 300)",
};

const CATEGORY_LABELS: Record<LoreEntry["category"], string> = {
  historical: "Historical",
  theological: "Theological",
  cultural: "Cultural",
  personal: "Personal",
};

function CategoryBadge({ category }: { category: LoreEntry["category"] }) {
  const color = CATEGORY_COLORS[category];
  return (
    <span
      className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
      style={{
        background: `${color.replace(")", " / 0.12)")}`,
        color,
        border: `1px solid ${color.replace(")", " / 0.3)")}`,
      }}
    >
      {CATEGORY_LABELS[category]}
    </span>
  );
}

function LoreCard({
  entry,
  onToggle,
  onDelete,
}: {
  entry: LoreEntry;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl border bg-card transition-colors ${
        entry.enabled ? "border-border/40" : "border-border/20 opacity-60"
      }`}
      initial={{ opacity: 0, y: 8 }}
      layout
    >
      <div className="flex items-start gap-3 p-4">
        {/* Toggle */}
        <button
          aria-label={entry.enabled ? "Disable entry" : "Enable entry"}
          className="mt-0.5 shrink-0 text-muted-foreground transition-colors hover:text-foreground"
          onClick={onToggle}
          type="button"
        >
          {entry.enabled ? (
            <ToggleRightIcon
              className="size-5"
              style={{ color: "oklch(0.65 0.18 45)" }}
            />
          ) : (
            <ToggleLeftIcon className="size-5" />
          )}
        </button>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-sm text-foreground">
              {entry.title}
            </h3>
            <CategoryBadge category={entry.category} />
          </div>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                animate={{ height: "auto", opacity: 1 }}
                className="overflow-hidden"
                exit={{ height: 0, opacity: 0 }}
                initial={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="mt-2 text-sm leading-relaxed text-foreground/70">
                  {entry.content}
                </p>
                {entry.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <TagIcon className="size-3 text-muted-foreground" />
                    {entry.tags.map((tag) => (
                      <span
                        className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                        key={tag}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {!expanded && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {entry.content}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            aria-label={expanded ? "Collapse" : "Expand"}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            onClick={() => setExpanded((v) => !v)}
            type="button"
          >
            <ChevronDownIcon
              className={`size-4 transition-transform ${expanded ? "rotate-180" : ""}`}
            />
          </button>
          <button
            aria-label="Delete entry"
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
            onClick={onDelete}
            type="button"
          >
            <TrashIcon className="size-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

type NewEntryForm = {
  title: string;
  category: LoreEntry["category"];
  content: string;
  tags: string;
};

const EMPTY_FORM: NewEntryForm = {
  title: "",
  category: "historical",
  content: "",
  tags: "",
};

export function LorebookView() {
  const [entries, setEntries] = useState<LoreEntry[]>(jesusProfile.lore);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    LoreEntry["category"] | "all"
  >("all");
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState<NewEntryForm>(EMPTY_FORM);

  const filtered = entries.filter((e) => {
    const matchesSearch =
      search === "" ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.content.toLowerCase().includes(search.toLowerCase()) ||
      e.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory =
      categoryFilter === "all" || e.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const enabledCount = entries.filter((e) => e.enabled).length;

  const handleToggle = (id: string) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e))
    );
  };

  const handleDelete = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleAdd = () => {
    if (!form.title.trim() || !form.content.trim()) {
      return;
    }
    const newEntry: LoreEntry = {
      id: `lore-${Date.now()}`,
      title: form.title.trim(),
      category: form.category,
      content: form.content.trim(),
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      enabled: true,
    };
    setEntries((prev) => [...prev, newEntry]);
    setForm(EMPTY_FORM);
    setShowAddForm(false);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border/40 bg-sidebar px-6 py-6">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-bold text-xl tracking-tight text-foreground">
                Lorebook
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {enabledCount} of {entries.length} entries active
              </p>
            </div>
            <Button
              className="h-8 gap-1.5 text-xs"
              onClick={() => setShowAddForm((v) => !v)}
              size="sm"
              type="button"
            >
              <PlusIcon className="size-3.5" />
              Add Entry
            </Button>
          </div>

          {/* Search + filter */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <SearchIcon className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                className="h-8 w-full rounded-lg border border-border/40 bg-background pl-8 pr-3 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-ring"
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search entries..."
                type="search"
                value={search}
              />
            </div>
            <div className="flex rounded-lg border border-border/40 bg-muted p-0.5">
              {(
                [
                  "all",
                  "historical",
                  "theological",
                  "cultural",
                  "personal",
                ] as const
              ).map((cat) => (
                <button
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    categoryFilter === cat
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  type="button"
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add form */}
      <AnimatePresence>
        {showAddForm && (
          <motion.div
            animate={{ height: "auto", opacity: 1 }}
            className="overflow-hidden border-b border-border/40 bg-card"
            exit={{ height: 0, opacity: 0 }}
            initial={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mx-auto max-w-3xl px-6 py-6">
              <h2 className="mb-4 font-semibold text-sm text-foreground">
                New Lore Entry
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <label
                    className="text-xs font-medium text-muted-foreground"
                    htmlFor="lore-title"
                  >
                    Title
                  </label>
                  <input
                    className="h-8 rounded-lg border border-border/40 bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    id="lore-title"
                    onChange={(e) =>
                      setForm((f) => ({ ...f, title: e.target.value }))
                    }
                    placeholder="Entry title..."
                    type="text"
                    value={form.title}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label
                    className="text-xs font-medium text-muted-foreground"
                    htmlFor="lore-category"
                  >
                    Category
                  </label>
                  <select
                    className="h-8 rounded-lg border border-border/40 bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    id="lore-category"
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        category: e.target.value as LoreEntry["category"],
                      }))
                    }
                    value={form.category}
                  >
                    <option value="historical">Historical</option>
                    <option value="theological">Theological</option>
                    <option value="cultural">Cultural</option>
                    <option value="personal">Personal</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label
                    className="text-xs font-medium text-muted-foreground"
                    htmlFor="lore-content"
                  >
                    Content
                  </label>
                  <textarea
                    className="min-h-24 rounded-lg border border-border/40 bg-background px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-1 focus:ring-ring"
                    id="lore-content"
                    onChange={(e) =>
                      setForm((f) => ({ ...f, content: e.target.value }))
                    }
                    placeholder="Historical or contextual information..."
                    value={form.content}
                  />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <label
                    className="text-xs font-medium text-muted-foreground"
                    htmlFor="lore-tags"
                  >
                    Tags{" "}
                    <span className="font-normal text-muted-foreground/60">
                      (comma-separated)
                    </span>
                  </label>
                  <input
                    className="h-8 rounded-lg border border-border/40 bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                    id="lore-tags"
                    onChange={(e) =>
                      setForm((f) => ({ ...f, tags: e.target.value }))
                    }
                    placeholder="galilee, sermon, disciples..."
                    type="text"
                    value={form.tags}
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <Button
                  onClick={() => {
                    setShowAddForm(false);
                    setForm(EMPTY_FORM);
                  }}
                  size="sm"
                  type="button"
                  variant="ghost"
                >
                  Cancel
                </Button>
                <Button
                  disabled={!form.title.trim() || !form.content.trim()}
                  onClick={handleAdd}
                  size="sm"
                  type="button"
                >
                  Add Entry
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Entries */}
      <div className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <div className="rounded-full bg-muted p-4">
              <BookOpenIcon className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              {search || categoryFilter !== "all"
                ? "No entries match your search."
                : "No lore entries yet. Add one above."}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence mode="popLayout">
              {filtered.map((entry) => (
                <LoreCard
                  entry={entry}
                  key={entry.id}
                  onDelete={() => handleDelete(entry.id)}
                  onToggle={() => handleToggle(entry.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
