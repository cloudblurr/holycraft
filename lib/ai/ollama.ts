import type {
  LanguageModelV3,
  LanguageModelV3CallOptions,
  LanguageModelV3FinishReason,
  LanguageModelV3Message,
  LanguageModelV3StreamPart,
  LanguageModelV3Usage,
  SharedV3Headers,
  SharedV3Warning,
} from "@ai-sdk/provider";

const DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434/api";
const TEXT_ID = "ollama-text";

type OllamaMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
};

type OllamaChatRequest = {
  model: string;
  messages: OllamaMessage[];
  stream: boolean;
  format?: "json" | Record<string, unknown>;
  options?: Record<string, unknown>;
  keep_alive?: string | number;
};

type OllamaChatResponse = {
  model?: string;
  created_at?: string;
  message?: {
    role?: string;
    content?: string;
  };
  done?: boolean;
  done_reason?: string;
  prompt_eval_count?: number;
  eval_count?: number;
};

function normalizeOllamaBaseUrl(baseUrl?: string) {
  return (baseUrl || DEFAULT_OLLAMA_BASE_URL).replace(/\/+$/, "");
}

export function getOllamaBaseUrl() {
  return normalizeOllamaBaseUrl(process.env.OLLAMA_BASE_URL);
}

export function isOllamaModel(modelId: string): boolean {
  return modelId.startsWith("ollama/");
}

export function getOllamaModelName(modelId: string): string {
  return modelId.replace(/^ollama\//, "");
}

export function createOllamaLanguageModel(modelId: string): LanguageModelV3 {
  return new OllamaLanguageModel(
    getOllamaModelName(modelId),
    getOllamaBaseUrl()
  );
}

class OllamaLanguageModel implements LanguageModelV3 {
  readonly specificationVersion = "v3";
  readonly provider = "ollama";
  readonly supportedUrls = {};
  readonly modelId: string;
  private readonly baseUrl: string;

  constructor(modelId: string, baseUrl: string) {
    this.modelId = modelId;
    this.baseUrl = baseUrl;
  }

  async doGenerate(
    options: LanguageModelV3CallOptions
  ): Promise<Awaited<ReturnType<LanguageModelV3["doGenerate"]>>> {
    const { body, warnings } = createOllamaChatRequest({
      modelId: this.modelId,
      options,
      stream: false,
    });
    const response = await postOllamaChat({
      baseUrl: this.baseUrl,
      body,
      abortSignal: options.abortSignal,
      headers: options.headers,
    });
    const json = (await response.json()) as OllamaChatResponse;
    const text = json.message?.content ?? "";

    return {
      content: text ? [{ type: "text", text }] : [],
      finishReason: mapFinishReason(json.done_reason),
      usage: createUsage(json),
      request: { body },
      response: {
        headers: headersToObject(response.headers),
        modelId: json.model ?? this.modelId,
        timestamp: json.created_at ? new Date(json.created_at) : new Date(),
      },
      warnings,
    };
  }

  async doStream(
    options: LanguageModelV3CallOptions
  ): Promise<Awaited<ReturnType<LanguageModelV3["doStream"]>>> {
    const { body, warnings } = createOllamaChatRequest({
      modelId: this.modelId,
      options,
      stream: true,
    });
    const response = await postOllamaChat({
      baseUrl: this.baseUrl,
      body,
      abortSignal: options.abortSignal,
      headers: options.headers,
    });

    if (!response.body) {
      throw new Error("Ollama returned an empty response body.");
    }

    const reader = response.body
      .pipeThrough(new TextDecoderStream())
      .getReader();
    const responseHeaders = headersToObject(response.headers);

    return {
      request: { body },
      response: { headers: responseHeaders },
      stream: new ReadableStream<LanguageModelV3StreamPart>({
        async start(controller) {
          let buffer = "";
          let sawTextStart = false;
          let sawTextEnd = false;
          let sawFinish = false;

          const startText = () => {
            if (!sawTextStart) {
              sawTextStart = true;
              controller.enqueue({ type: "text-start", id: TEXT_ID });
            }
          };

          const endText = () => {
            if (sawTextStart && !sawTextEnd) {
              sawTextEnd = true;
              controller.enqueue({ type: "text-end", id: TEXT_ID });
            }
          };

          const emitChunk = (chunk: OllamaChatResponse) => {
            if (chunk.created_at || chunk.model) {
              controller.enqueue({
                type: "response-metadata",
                modelId: chunk.model,
                timestamp: chunk.created_at
                  ? new Date(chunk.created_at)
                  : undefined,
              });
            }

            const delta = chunk.message?.content;
            if (delta) {
              startText();
              controller.enqueue({
                type: "text-delta",
                id: TEXT_ID,
                delta,
              });
            }

            if (chunk.done) {
              endText();
              sawFinish = true;
              controller.enqueue({
                type: "finish",
                finishReason: mapFinishReason(chunk.done_reason),
                usage: createUsage(chunk),
              });
            }
          };

          controller.enqueue({ type: "stream-start", warnings });

          try {
            while (true) {
              const { done, value } = await reader.read();

              if (done) {
                break;
              }

              buffer += value;
              const lines = buffer.split("\n");
              buffer = lines.pop() ?? "";

              for (const line of lines) {
                const trimmed = line.trim();
                if (!trimmed) {
                  continue;
                }
                emitChunk(JSON.parse(trimmed) as OllamaChatResponse);
              }
            }

            const finalLine = buffer.trim();
            if (finalLine) {
              emitChunk(JSON.parse(finalLine) as OllamaChatResponse);
            }

            endText();
            if (!sawFinish) {
              controller.enqueue({
                type: "finish",
                finishReason: mapFinishReason(),
                usage: createUsage(),
              });
            }
            controller.close();
          } catch (error) {
            controller.error(error);
          }
        },
        cancel() {
          return reader.cancel();
        },
      }),
    };
  }
}

function createOllamaChatRequest({
  modelId,
  options,
  stream,
}: {
  modelId: string;
  options: LanguageModelV3CallOptions;
  stream: boolean;
}): { body: OllamaChatRequest; warnings: SharedV3Warning[] } {
  const warnings: SharedV3Warning[] = [];
  const providerOptions = getOllamaProviderOptions(options);
  const ollamaOptions = removeUndefined({
    num_predict: options.maxOutputTokens,
    temperature: options.temperature,
    stop: options.stopSequences,
    top_p: options.topP,
    top_k: options.topK,
    presence_penalty: options.presencePenalty,
    frequency_penalty: options.frequencyPenalty,
    seed: options.seed,
    ...providerOptions.options,
  });

  if (options.tools?.length) {
    warnings.push({
      type: "unsupported",
      feature: "tools",
      details: "Ollama chat models are configured for text completions only.",
    });
  }

  const body = removeUndefined({
    model: modelId,
    messages: promptToOllamaMessages(options.prompt),
    stream,
    format:
      options.responseFormat?.type === "json"
        ? ((options.responseFormat.schema as
            | Record<string, unknown>
            | undefined) ?? "json")
        : undefined,
    options: Object.keys(ollamaOptions).length ? ollamaOptions : undefined,
    keep_alive: providerOptions.keepAlive,
  }) as OllamaChatRequest;

  return { body, warnings };
}

async function postOllamaChat({
  baseUrl,
  body,
  abortSignal,
  headers,
}: {
  baseUrl: string;
  body: OllamaChatRequest;
  abortSignal?: AbortSignal;
  headers?: Record<string, string | undefined>;
}) {
  const response = await fetch(`${baseUrl}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...definedHeaders(headers),
    },
    body: JSON.stringify(body),
    signal: abortSignal,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(
      `Ollama request failed with ${response.status} ${response.statusText}${
        text ? `: ${text}` : ""
      }`
    );
  }

  return response;
}

function promptToOllamaMessages(prompt: LanguageModelV3CallOptions["prompt"]) {
  return prompt
    .map((message): OllamaMessage | null => {
      const content = messageToText(message);
      if (!content) {
        return null;
      }
      return {
        role: message.role,
        content,
      };
    })
    .filter((message): message is OllamaMessage => Boolean(message));
}

function messageToText(message: LanguageModelV3Message): string {
  if (message.role === "system") {
    return message.content;
  }

  return message.content
    .map((part) => {
      switch (part.type) {
        case "text":
        case "reasoning":
          return part.text;
        case "file":
          return `[${part.mediaType} file${part.filename ? `: ${part.filename}` : ""}]`;
        case "tool-call":
          return `[Called ${part.toolName} with ${safeJson(part.input)}]`;
        case "tool-result":
          return `[${part.toolName} returned ${toolOutputToText(part.output)}]`;
        case "tool-approval-response":
          return `[Tool approval ${part.approved ? "approved" : "denied"}]`;
        default:
          return "";
      }
    })
    .filter(Boolean)
    .join("\n");
}

function toolOutputToText(output: unknown): string {
  if (typeof output === "object" && output && "type" in output) {
    const typedOutput = output as { type?: string; value?: unknown };
    if (typedOutput.type === "text" || typedOutput.type === "error-text") {
      return String(typedOutput.value ?? "");
    }
    return safeJson(typedOutput.value ?? output);
  }

  return safeJson(output);
}

function createUsage(response?: OllamaChatResponse): LanguageModelV3Usage {
  return {
    inputTokens: {
      total: response?.prompt_eval_count,
      noCache: undefined,
      cacheRead: undefined,
      cacheWrite: undefined,
    },
    outputTokens: {
      total: response?.eval_count,
      text: response?.eval_count,
      reasoning: undefined,
    },
  };
}

function mapFinishReason(doneReason?: string): LanguageModelV3FinishReason {
  if (doneReason === "length") {
    return { unified: "length", raw: doneReason };
  }

  if (doneReason === "stop" || !doneReason) {
    return { unified: "stop", raw: doneReason };
  }

  return { unified: "other", raw: doneReason };
}

function getOllamaProviderOptions(options: LanguageModelV3CallOptions) {
  const ollama = options.providerOptions?.ollama as
    | Record<string, unknown>
    | undefined;

  return {
    keepAlive:
      typeof ollama?.keepAlive === "string" ||
      typeof ollama?.keepAlive === "number"
        ? ollama.keepAlive
        : undefined,
    options: isRecord(ollama?.options) ? ollama.options : {},
  };
}

function definedHeaders(headers?: Record<string, string | undefined>) {
  return Object.fromEntries(
    Object.entries(headers ?? {}).filter(([, value]) => value !== undefined)
  ) as Record<string, string>;
}

function headersToObject(headers: Headers): SharedV3Headers {
  return Object.fromEntries(headers.entries());
}

function removeUndefined<T extends Record<string, unknown>>(object: T) {
  return Object.fromEntries(
    Object.entries(object).filter(([, value]) => value !== undefined)
  );
}

function safeJson(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
