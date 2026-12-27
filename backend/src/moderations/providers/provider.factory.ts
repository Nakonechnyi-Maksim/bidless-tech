import { OllamaProvider } from "./ollama.provider.js";
import { LlamaCppProvider } from "./llama-cpp.provider.js";

import type { ModerationProvider } from "../moderation/moderation.types.js";

function numberEnv(name: string, fallback: number): number {
  const value = process.env[name];

  if (value === undefined) return fallback;

  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new Error(`Invalid environment variable: ${name}`);
  }

  return parsed;
}

export function createModerationProvider(): ModerationProvider {
  const common = {
    timeout: numberEnv("LLM_TIMEOUT", 60000),
    temperature: numberEnv("LLM_TEMPERATURE", 0),
    maxTokens: numberEnv("LLM_MAX_TOKENS", 300),
  };

  switch (process.env.LLM_PROVIDER ?? "ollama") {
    case "ollama":
      return new OllamaProvider({
        ...common,
        url: process.env.OLLAMA_URL ?? "http://127.0.0.1:11434",
        model: process.env.OLLAMA_MODEL ?? "bidless-moderator",
      });

    case "llama.cpp":
      return new LlamaCppProvider({
        ...common,
        url: process.env.LLAMA_CPP_URL ?? "http://127.0.0.1:8080",
        model: process.env.LLAMA_CPP_MODEL ?? "bidless-moderator",
        apiKey: process.env.LLAMA_CPP_API_KEY,
      });

    default:
      throw new Error("Unsupported LLM_PROVIDER");
  }
}
