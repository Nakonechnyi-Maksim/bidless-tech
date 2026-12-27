export const MODERATION_TAGS = [
  "spam",
  "advertising",
  "scam",
  "insult",
  "hate",
  "sexual",
  "violence",
  "illegal",
  "off_topic",
  "suspicious",
] as const;

export type ModerationTag = (typeof MODERATION_TAGS)[number];

export interface ModerationInput {
  theme: string;
  content: string;
  tag?: string;
}

export interface ModerationResult {
  tags: ModerationTag[];
  summary: string;
  reason: string;
  confidence: number;
}

export interface ModerationResponse extends ModerationResult {
  provider: string;
  model: string;
  duration: number;
}

export interface ModerationProvider {
  readonly name: string;
  readonly model: string;

  analyze(input: ModerationInput): Promise<ModerationResult>;

  healthCheck(): Promise<boolean>;
}
