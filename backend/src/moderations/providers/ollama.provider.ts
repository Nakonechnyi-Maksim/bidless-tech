import type {
  ModerationInput,
  ModerationProvider,
  ModerationResult,
} from "../moderation/moderation.types.js";

import {
  moderationJsonSchema,
  parseModerationResult,
} from "../moderation/moderation.schema.js";

import {
  MODERATION_SYSTEM_PROMPT,
  createModerationPrompt,
} from "../moderation/moderation.prompt.js";

import {
  fetchWithTimeout,
  readJson,
  type HttpProviderConfig,
} from "./moderation.provider.js";

export class OllamaProvider implements ModerationProvider {
  readonly name = "ollama";

  constructor(private readonly config: HttpProviderConfig) {}

  get model() {
    return this.config.model;
  }

  async analyze(input: ModerationInput): Promise<ModerationResult> {
    const response = await fetchWithTimeout(
      `${this.config.url}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: this.model,
          stream: false,
          format: moderationJsonSchema,
          messages: [
            { role: "system", content: MODERATION_SYSTEM_PROMPT },
            { role: "user", content: createModerationPrompt(input) },
          ],
          options: {
            temperature: this.config.temperature,
            num_predict: this.config.maxTokens,
          },
        }),
      },
      this.config.timeout,
    );

    const data = (await readJson(response)) as {
      message?: { content?: string };
    };

    if (typeof data.message?.content !== "string") {
      throw new Error("Ollama returned an empty response");
    }

    return parseModerationResult(JSON.parse(data.message.content));
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(
        `${this.config.url}/api/tags`,
        {},
        5000,
      );

      return response.ok;
    } catch {
      return false;
    }
  }
}
