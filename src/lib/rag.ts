import { knowledgeBase, type KnowledgeItem } from "@/data/knowledge-base";
import type { RetrievedSource } from "@/lib/types";

const stopWords = new Set([
  "là",
  "gì",
  "và",
  "của",
  "cho",
  "một",
  "các",
  "the",
  "is",
  "what",
  "how",
  "to",
  "a",
  "an",
  "of",
]);

function tokenize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !stopWords.has(word));
}

function scoreItem(queryTokens: string[], item: KnowledgeItem) {
  const documentTokens = new Set(tokenize(`${item.title} ${item.content}`));
  return queryTokens.reduce((score, token) => score + (documentTokens.has(token) ? 1 : 0), 0);
}

export function retrieveSources(query: string, limit = 3): RetrievedSource[] {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  return knowledgeBase
    .map((item) => ({ ...item, score: scoreItem(queryTokens, item) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function formatSourcesForPrompt(sources: RetrievedSource[]) {
  if (sources.length === 0) return "Không tìm thấy nguồn phù hợp trong knowledge base demo.";

  return sources
    .map((source, index) => `[${index + 1}] ${source.title}\n${source.content}`)
    .join("\n\n");
}
