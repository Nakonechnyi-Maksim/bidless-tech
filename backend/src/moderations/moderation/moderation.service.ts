import type {
  ModerationInput,
  ModerationResponse,
} from "./moderation.types.js";

import { createModerationProvider } from "../providers/provider.factory.js";

const provider = createModerationProvider();

export const moderationService = {
  async analyze(input: ModerationInput): Promise<ModerationResponse> {
    const start = performance.now();

    const result = await provider.analyze(input);

    return {
      ...result,
      provider: provider.name,
      model: provider.model,
      duration: Math.round(performance.now() - start),
    };
  },

  async health() {
    return {
      provider: provider.name,
      model: provider.model,
      available: await provider.healthCheck(),
    };
  },
};
