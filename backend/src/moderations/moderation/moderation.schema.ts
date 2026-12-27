import { MODERATION_TAGS } from "./moderation.types.js";

export const moderationJsonSchema = {
  type: "object",
  properties: {
    tags: {
      type: "array",
      items: {
        type: "string",
        enum: [...MODERATION_TAGS],
      },
    },
    summary: {
      type: "string",
    },
    reason: {
      type: "string",
    },
    confidence: {
      type: "number",
      minimum: 0,
      maximum: 1,
    },
  },
  required: ["tags", "summary", "reason", "confidence"],
  additionalProperties: false,
} as const;

export function parseModerationResult(value: unknown) {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid moderation response");
  }

  const result = value as Record<string, unknown>;

  if (
    !Array.isArray(result.tags) ||
    !result.tags.every(
      (tag) =>
        typeof tag === "string" &&
        MODERATION_TAGS.includes(tag as (typeof MODERATION_TAGS)[number]),
    )
  ) {
    throw new Error("Invalid moderation tags");
  }

  if (
    typeof result.summary !== "string" ||
    typeof result.reason !== "string" ||
    typeof result.confidence !== "number" ||
    !Number.isFinite(result.confidence) ||
    result.confidence < 0 ||
    result.confidence > 1
  ) {
    throw new Error("Invalid moderation fields");
  }

  return {
    tags: [...new Set(result.tags)],
    summary: result.summary,
    reason: result.reason,
    confidence: result.confidence,
  };
}
