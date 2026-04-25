export type ChatRole = "user" | "assistant" | "system" | "tool";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  stats?: GenerationStats;
};

export type RetrievedSource = {
  id: string;
  title: string;
  content: string;
  score: number;
  matchedTerms: string[];
  citation: number;
};

export type AgentStep = {
  tool: string;
  label: string;
  reason?: string;
  input: unknown;
  output: string;
};

export type GenerationStats = {
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  model: string;
};
