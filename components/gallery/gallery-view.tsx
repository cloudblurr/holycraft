"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ImageIcon, PlusIcon, VideoIcon, XIcon } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { GalleryItem } from "@/lib/character";
import jesusProfile from "@/lib/character";

function GalleryCard({
  item,
  onClick,
}: {
  item: GalleryItem;
  onClick: () => void;
}) {
  return (
    <motion.button
      animate={{ opacity: 1, scale: 1 }}
      className="group relative aspect-square overflow-hidden rounded-xl border border-border/40 bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      initial={{ opacity: 0, scale: 0.95 }}
      onClick={onClick}
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      {item.type === "image" ? (
        <Image
          alt={item.title}
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          fill
          src={item.src}
        />
      ) : (
        <video
          className="size-full object-cover"
          muted
          playsInline
          src={item.src}
        />
      )}

      {/* Overlay */}
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <p className="line-clamp-1 text-left text-xs font-medium text-white">
          {item.title}
        </p>
        {item.description && (
          <p className="mt-0.5 line-clamp-2 text-left text-[10px] text-white/70">
            {item.description}
          </p>
        )}
      </div>

      {/* Type badge */}
      <div className="absolute right-2 top-2 rounded-md bg-black/50 p-1 backdrop-blur-sm">
        {item.type === "video" ? (
          <VideoIcon className="size-3 text-white" />
        ) : (
          <ImageIcon className="size-3 text-white" />
        )}
      </div>
    </motion.button>
  );
}

function LightboxModal({
  item,
  onClose,
}: {
  item: GalleryItem;
  onClose: () => void;
}) {
  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      exit={{ opacity: 0 }}
      initial={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        animate={{ scale: 1, opacity: 1 }}
        className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl bg-card shadow-2xl"
        exit={{ scale: 0.95, opacity: 0 }}
        initial={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <button
          aria-label="Close lightbox"
          className="absolute right-3 top-3 z-10 rounded-full bg-black/50 p-1.5 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
          onClick={onClose}
          type="button"
        >
          <XIcon className="size-4" />
        </button>

        {item.type === "image" ? (
          <div className="relative aspect-video w-full min-w-[320px]">
            <Image
              alt={item.title}
              className="object-contain"
              fill
              src={item.src}
            />
          </div>
        ) : (
          // biome-ignore lint/a11y/useMediaCaption: User-uploaded videos may not include caption tracks.
          <video
            autoPlay
            className="max-h-[70vh] w-full"
            controls
            src={item.src}
          />
        )}

        <div className="p-4">
          <h3 className="font-semibold text-foreground">{item.title}</h3>
          {item.description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {item.description}
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function GalleryView() {
  const [items, setItems] = useState<GalleryItem[]>(jesusProfile.gallery);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered =
    filter === "all" ? items : items.filter((i) => i.type === filter);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const newItems: GalleryItem[] = files.map((file) => ({
      id: `gallery-${Date.now()}-${file.name}`,
      title: file.name.replace(/\.[^.]+$/, ""),
      src: URL.createObjectURL(file),
      type: file.type.startsWith("video/") ? "video" : "image",
      description: "",
    }));
    setItems((prev) => [...prev, ...newItems]);
    if (e.target) {
      e.target.value = "";
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border/40 bg-sidebar px-6 py-6">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div>
            <h1 className="font-bold text-xl tracking-tight text-foreground">
              Gallery
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {items.length} {items.length === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter tabs */}
            <div className="flex rounded-lg border border-border/40 bg-muted p-0.5">
              {(["all", "image", "video"] as const).map((f) => (
                <button
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    filter === f
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  key={f}
                  onClick={() => setFilter(f)}
                  type="button"
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>

            <input
              accept="image/*,video/*"
              className="hidden"
              multiple
              onChange={handleFileUpload}
              ref={fileInputRef}
              type="file"
            />
            <Button
              className="h-8 gap-1.5 text-xs"
              onClick={() => fileInputRef.current?.click()}
              size="sm"
              type="button"
            >
              <PlusIcon className="size-3.5" />
              Add Media
            </Button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="mx-auto w-full max-w-5xl flex-1 px-6 py-8">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <div className="rounded-full bg-muted p-4">
              <ImageIcon className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground">
              No {filter === "all" ? "media" : `${filter}s`} yet. Add some
              above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {filtered.map((item, i) => (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                initial={{ opacity: 0, y: 8 }}
                key={item.id}
                transition={{ delay: i * 0.04, duration: 0.3 }}
              >
                <GalleryCard item={item} onClick={() => setSelected(item)} />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selected && (
          <LightboxModal item={selected} onClose={() => setSelected(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
