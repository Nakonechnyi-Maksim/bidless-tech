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

interface LlamaCppConfig extends HttpProviderConfig {
  apiKey?: string;
}

export class LlamaCppProvider implements ModerationProvider {
  readonly name = "llama.cpp";

  constructor(private readonly config: LlamaCppConfig) {}

  get model() {
    return this.config.model;
  }

  async analyze(input: ModerationInput): Promise<ModerationResult> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };

    if (this.config.apiKey) {
      headers.Authorization = `Bearer ${this.config.apiKey}`;
    }

    const response = await fetchWithTimeout(
      `${this.config.url}/v1/chat/completions`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({
          model: this.model,
          temperature: this.config.temperature,
          max_tokens: this.config.maxTokens,
          stream: false,
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "moderation_result",
              strict: true,
              schema: moderationJsonSchema,
            },
          },
          messages: [
            { role: "system", content: MODERATION_SYSTEM_PROMPT },
            { role: "user", content: createModerationPrompt(input) },
          ],
        }),
      },
      this.config.timeout,
    );

    const data = (await readJson(response)) as {
      choices?: Array<{
        message?: { content?: string };
      }>;
    };

    const content = data.choices?.[0]?.message?.content;

    if (typeof content !== "string") {
      throw new Error("llama.cpp returned an empty response");
    }

    return parseModerationResult(JSON.parse(content));
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetchWithTimeout(
        `${this.config.url}/health`,
        {},
        5000,
      );

      return response.ok;
    } catch {
      return false;
    }
  }
}
