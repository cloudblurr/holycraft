"use client";

import { PanelLeftIcon, Settings2Icon } from "lucide-react";
import Link from "next/link";
import { memo, useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSidebar } from "@/components/ui/sidebar";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  GLOBAL_SYSTEM_PROMPT_MAX_LENGTH,
  GLOBAL_SYSTEM_PROMPT_STORAGE_KEY,
  normalizeGlobalSystemPrompt,
} from "@/lib/ai/prompt-settings";
import { VercelIcon } from "./icons";
import { VisibilitySelector, type VisibilityType } from "./visibility-selector";

function PureChatHeader({
  chatId,
  selectedVisibilityType,
  isReadonly,
}: {
  chatId: string;
  selectedVisibilityType: VisibilityType;
  isReadonly: boolean;
}) {
  const { state, toggleSidebar, isMobile } = useSidebar();

  if (state === "collapsed" && !isMobile) {
    return null;
  }

  return (
    <header className="sticky top-0 flex h-14 items-center gap-2 bg-sidebar px-3">
      <Button
        className="md:hidden"
        onClick={toggleSidebar}
        size="icon-sm"
        variant="ghost"
      >
        <PanelLeftIcon className="size-4" />
      </Button>

      <Link
        className="flex size-8 items-center justify-center rounded-lg md:hidden"
        href="https://vercel.com/templates/next.js/chatbot"
        rel="noopener noreferrer"
        target="_blank"
      >
        <VercelIcon size={14} />
      </Link>

      {!isReadonly && (
        <VisibilitySelector
          chatId={chatId}
          selectedVisibilityType={selectedVisibilityType}
        />
      )}

      <div className="ml-auto flex items-center gap-2">
        <GlobalSystemPromptButton />

        <Button
          asChild
          className="hidden rounded-lg bg-foreground px-4 text-background hover:bg-foreground/90 md:flex"
        >
          <Link
            href="https://vercel.com/templates/next.js/chatbot"
            rel="noopener noreferrer"
            target="_blank"
          >
            <VercelIcon size={16} />
            Deploy with Vercel
          </Link>
        </Button>
      </div>
    </header>
  );
}

function GlobalSystemPromptButton() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");

  const loadPrompt = useCallback(() => {
    setDraft(
      normalizeGlobalSystemPrompt(
        window.localStorage.getItem(GLOBAL_SYSTEM_PROMPT_STORAGE_KEY)
      )
    );
  }, []);

  useEffect(() => {
    loadPrompt();
  }, [loadPrompt]);

  useEffect(() => {
    if (open) {
      loadPrompt();
    }
  }, [loadPrompt, open]);

  const savePrompt = () => {
    const normalized = normalizeGlobalSystemPrompt(draft);
    if (normalized) {
      window.localStorage.setItem(GLOBAL_SYSTEM_PROMPT_STORAGE_KEY, normalized);
    } else {
      window.localStorage.removeItem(GLOBAL_SYSTEM_PROMPT_STORAGE_KEY);
    }
    setDraft(normalized);
    setOpen(false);
  };

  const clearPrompt = () => {
    window.localStorage.removeItem(GLOBAL_SYSTEM_PROMPT_STORAGE_KEY);
    setDraft("");
  };

  return (
    <Dialog onOpenChange={setOpen} open={open}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            className="text-muted-foreground"
            onClick={() => setOpen(true)}
            size="icon-sm"
            type="button"
            variant="ghost"
          >
            <Settings2Icon className="size-4" />
            <span className="sr-only">Global system prompt</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Global system prompt</TooltipContent>
      </Tooltip>

      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Global System Prompt</DialogTitle>
          <DialogDescription>
            Applied after the character prompt for every chat request.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <Textarea
            className="min-h-56 resize-y font-mono text-xs leading-relaxed"
            maxLength={GLOBAL_SYSTEM_PROMPT_MAX_LENGTH}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Change tone, format, boundaries, or roleplay style..."
            value={draft}
          />
          <div className="text-right text-[11px] text-muted-foreground">
            {draft.length}/{GLOBAL_SYSTEM_PROMPT_MAX_LENGTH}
          </div>
        </div>

        <DialogFooter>
          <Button onClick={clearPrompt} type="button" variant="ghost">
            Clear
          </Button>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              Cancel
            </Button>
          </DialogClose>
          <Button onClick={savePrompt} type="button">
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const ChatHeader = memo(PureChatHeader, (prevProps, nextProps) => {
  return (
    prevProps.chatId === nextProps.chatId &&
    prevProps.selectedVisibilityType === nextProps.selectedVisibilityType &&
    prevProps.isReadonly === nextProps.isReadonly
  );
});
