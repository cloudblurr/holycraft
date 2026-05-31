import { connection } from "next/server";
import {
  getAllGatewayModels,
  getAvailableOllamaModels,
  getCapabilities,
  isDemo,
} from "@/lib/ai/models";

export async function GET() {
  await connection();

  const headers = {
    "Cache-Control": "private, max-age=15",
  };

  const [curatedCapabilities, ollamaModels] = await Promise.all([
    getCapabilities(),
    getAvailableOllamaModels(),
  ]);
  const ollamaCapabilities = Object.fromEntries(
    ollamaModels.map((model) => [
      model.id,
      curatedCapabilities[model.id] ?? {
        tools: false,
        vision: false,
        reasoning: false,
      },
    ])
  );

  if (isDemo) {
    const models = await getAllGatewayModels();
    const capabilities = Object.fromEntries(
      [...ollamaModels, ...models].map((m) => [
        m.id,
        curatedCapabilities[m.id] ??
          ("capabilities" in m ? m.capabilities : ollamaCapabilities[m.id]),
      ])
    );

    return Response.json(
      { capabilities, models: [...ollamaModels, ...models] },
      { headers }
    );
  }

  return Response.json(
    { capabilities: ollamaCapabilities, models: ollamaModels },
    { headers }
  );
}
