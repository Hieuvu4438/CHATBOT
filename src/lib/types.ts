export type ChatRole = "user" | "assistant" | "system" | "tool";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

export type RetrievedSource = {
  id: string;
  title: string;
  content: string;
  score: number;
};

export type AgentStep = {
  tool: string;
  input: unknown;
  output: string;
};
