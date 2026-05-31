import type { LanguageModel } from "ai";
import { customProvider, gateway } from "ai";
import { isTestEnvironment } from "../constants";
import { titleModel } from "./models";
import { createOllamaLanguageModel, isOllamaModel } from "./ollama";

export const myProvider = isTestEnvironment
  ? (() => {
      const {
        chatModel,
        titleModel: mockTitleModel,
      } = require("./models.mock");
      return customProvider({
        languageModels: {
          "chat-model": chatModel,
          "title-model": mockTitleModel,
        },
      });
    })()
  : null;

export function getLanguageModel(modelId: string): LanguageModel {
  if (isTestEnvironment && myProvider) {
    return myProvider.languageModel("chat-model");
  }

  if (isOllamaModel(modelId)) {
    return createOllamaLanguageModel(modelId);
  }

  return gateway.languageModel(modelId);
}

export function getTitleModel(modelId = titleModel.id): LanguageModel {
  if (isTestEnvironment && myProvider) {
    return myProvider.languageModel("title-model");
  }

  if (isOllamaModel(modelId)) {
    return createOllamaLanguageModel(modelId);
  }

  return gateway.languageModel(modelId);
}
