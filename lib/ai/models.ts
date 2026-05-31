export const DEFAULT_CHAT_MODEL = "ollama/llama3.2";

export const titleModel = {
  id: "ollama/llama3.2",
  name: "Llama 3.2 (Ollama)",
  provider: "ollama",
  description: "Local Ollama model for title generation",
  gatewayOrder: undefined as string[] | undefined,
};

export type ModelCapabilities = {
  tools: boolean;
  vision: boolean;
  reasoning: boolean;
};

export type ChatModel = {
  id: string;
  name: string;
  provider: string;
  description: string;
  gatewayOrder?: string[];
  reasoningEffort?: "none" | "minimal" | "low" | "medium" | "high";
};

export const chatModels: ChatModel[] = [
  {
    id: "ollama/llama3.2",
    name: "Llama 3.2",
    provider: "ollama",
    description: "Local Llama 3.2 via Ollama (default)",
  },
  {
    id: "ollama/llama3.1",
    name: "Llama 3.1",
    provider: "ollama",
    description: "Local Llama 3.1 via Ollama",
  },
  {
    id: "ollama/mistral",
    name: "Mistral",
    provider: "ollama",
    description: "Local Mistral via Ollama",
  },
  {
    id: "ollama/gemma3",
    name: "Gemma 3",
    provider: "ollama",
    description: "Local Gemma 3 via Ollama",
  },
  {
    id: "ollama/phi4",
    name: "Phi-4",
    provider: "ollama",
    description: "Local Microsoft Phi-4 via Ollama",
  },
];

type OllamaTagsResponse = {
  models?: Array<{
    name?: string;
    model?: string;
    size?: number;
    details?: {
      family?: string;
      parameter_size?: string;
    };
  }>;
};

function getOllamaBaseUrl() {
  return (process.env.OLLAMA_BASE_URL ?? "http://localhost:11434/api").replace(
    /\/+$/,
    ""
  );
}

function formatOllamaModelName(modelName: string) {
  return modelName
    .replace(":latest", "")
    .split(/[/:_-]/)
    .filter(Boolean)
    .map((part) =>
      part.length <= 3
        ? part.toUpperCase()
        : part[0].toUpperCase() + part.slice(1)
    )
    .join(" ");
}

function mergeOllamaModels(installedModels: ChatModel[]) {
  if (installedModels.length === 0) {
    return chatModels;
  }

  const installedIds = new Set(installedModels.map((model) => model.id));
  const curatedInstalledModels = chatModels.filter((model) =>
    installedIds.has(model.id)
  );
  const curatedIds = new Set(chatModels.map((model) => model.id));
  const customInstalledModels = installedModels.filter(
    (model) => !curatedIds.has(model.id)
  );

  return [...curatedInstalledModels, ...customInstalledModels];
}

export async function getAvailableOllamaModels(): Promise<ChatModel[]> {
  try {
    const res = await fetch(`${getOllamaBaseUrl()}/tags`, {
      next: { revalidate: 15 },
    });

    if (!res.ok) {
      return chatModels;
    }

    const json = (await res.json()) as OllamaTagsResponse;
    const installedModels =
      json.models
        ?.map((model) => ({
          modelName: model.name ?? model.model,
          size: model.size ?? Number.MAX_SAFE_INTEGER,
          details: model.details,
        }))
        .filter(
          (
            model
          ): model is {
            modelName: string;
            size: number;
            details: NonNullable<
              OllamaTagsResponse["models"]
            >[number]["details"];
          } => Boolean(model.modelName)
        )
        .sort((a, b) => a.size - b.size)
        .map(({ details, modelName }) => {
          const size = details?.parameter_size
            ? ` ${details.parameter_size}`
            : "";
          const family = details?.family ? ` (${details.family}${size})` : "";

          return {
            id: `ollama/${modelName}`,
            name: formatOllamaModelName(modelName),
            provider: "ollama",
            description: `Installed Ollama model${family}`,
          };
        }) ?? [];

    return mergeOllamaModels(installedModels);
  } catch {
    return chatModels;
  }
}

export async function resolveChatModelId(modelId: string) {
  if (!modelId.startsWith("ollama/")) {
    return allowedModelIds.has(modelId) ? modelId : DEFAULT_CHAT_MODEL;
  }

  const availableModels = await getAvailableOllamaModels();
  const availableIds = new Set(availableModels.map((model) => model.id));

  if (availableIds.has(modelId)) {
    return modelId;
  }

  if (availableIds.has(DEFAULT_CHAT_MODEL)) {
    return DEFAULT_CHAT_MODEL;
  }

  return availableModels[0]?.id ?? DEFAULT_CHAT_MODEL;
}

export async function getCapabilities(): Promise<
  Record<string, ModelCapabilities>
> {
  const results = await Promise.all(
    chatModels.map(async (model) => {
      // Ollama models run locally — assume basic capabilities
      if (model.id.startsWith("ollama/")) {
        return [model.id, { tools: false, vision: false, reasoning: false }];
      }

      try {
        const res = await fetch(
          `https://ai-gateway.vercel.sh/v1/models/${model.id}/endpoints`,
          { next: { revalidate: 86_400 } }
        );
        if (!res.ok) {
          return [model.id, { tools: false, vision: false, reasoning: false }];
        }

        const json = await res.json();
        const endpoints = json.data?.endpoints ?? [];
        const params = new Set(
          endpoints.flatMap(
            (e: { supported_parameters?: string[] }) =>
              e.supported_parameters ?? []
          )
        );
        const inputModalities = new Set(
          json.data?.architecture?.input_modalities ?? []
        );

        return [
          model.id,
          {
            tools: params.has("tools"),
            vision: inputModalities.has("image"),
            reasoning: params.has("reasoning"),
          },
        ];
      } catch {
        return [model.id, { tools: false, vision: false, reasoning: false }];
      }
    })
  );

  return Object.fromEntries(results);
}

export const isDemo = process.env.IS_DEMO === "1";

type GatewayModel = {
  id: string;
  name: string;
  type?: string;
  tags?: string[];
};

export type GatewayModelWithCapabilities = ChatModel & {
  capabilities: ModelCapabilities;
};

export async function getAllGatewayModels(): Promise<
  GatewayModelWithCapabilities[]
> {
  try {
    const res = await fetch("https://ai-gateway.vercel.sh/v1/models", {
      next: { revalidate: 86_400 },
    });
    if (!res.ok) {
      return [];
    }

    const json = await res.json();
    return (json.data ?? [])
      .filter((m: GatewayModel) => m.type === "language")
      .map((m: GatewayModel) => ({
        id: m.id,
        name: m.name,
        provider: m.id.split("/")[0],
        description: "",
        capabilities: {
          tools: m.tags?.includes("tool-use") ?? false,
          vision: m.tags?.includes("vision") ?? false,
          reasoning: m.tags?.includes("reasoning") ?? false,
        },
      }));
  } catch {
    return [];
  }
}

export function getActiveModels(): ChatModel[] {
  return chatModels;
}

export const allowedModelIds = new Set(chatModels.map((m) => m.id));

export const modelsByProvider = chatModels.reduce(
  (acc, model) => {
    if (!acc[model.provider]) {
      acc[model.provider] = [];
    }
    acc[model.provider].push(model);
    return acc;
  },
  {} as Record<string, ChatModel[]>
);
