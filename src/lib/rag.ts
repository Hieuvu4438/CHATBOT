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

function getMatchedTerms(queryTokens: string[], item: KnowledgeItem) {
  const documentTokens = new Set(tokenize(`${item.title} ${item.content}`));
  return queryTokens.filter((token) => documentTokens.has(token));
}

function scoreItem(queryTokens: string[], item: KnowledgeItem) {
  return getMatchedTerms(queryTokens, item).length;
}

export function retrieveSources(query: string, limit = 3): RetrievedSource[] {
  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return [];

  return knowledgeBase
    .map((item) => ({
      ...item,
      score: scoreItem(queryTokens, item),
      matchedTerms: getMatchedTerms(queryTokens, item),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item, index) => ({ ...item, citation: index + 1 }));
}

export function formatSourcesForPrompt(sources: RetrievedSource[]) {
  if (sources.length === 0) return "Không tìm thấy nguồn phù hợp trong knowledge base demo.";

  return sources
    .map(
      (source) =>
        `[${source.citation}] ${source.title}\nMatched terms: ${source.matchedTerms.join(", ") || "không có"}\n${source.content}`,
    )
    .join("\n\n");
}
