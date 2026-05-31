export const GLOBAL_SYSTEM_PROMPT_STORAGE_KEY =
  "holycraft-global-system-prompt";

export const GLOBAL_SYSTEM_PROMPT_MAX_LENGTH = 8000;

export function normalizeGlobalSystemPrompt(value: string | null | undefined) {
  return (value ?? "").trim().slice(0, GLOBAL_SYSTEM_PROMPT_MAX_LENGTH);
}
