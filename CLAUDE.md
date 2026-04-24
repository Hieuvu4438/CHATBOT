# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project context

This is a student presentation demo website with four chatbot modes: Asking, Voice, RAG, and Agent. The implementation should stay simple, visually clear, and easy to explain to classmates rather than production-grade.

## Commands

- `npm run dev` — run the Next.js development server.
- `npm run lint` — run ESLint.
- `npm run build` — run the production build and TypeScript checks.
- `npm run start` — serve the production build.

There is no test script configured yet.

## Architecture

- Next.js App Router lives under `src/app`.
- Chat pages are split by mode: `/ask`, `/voice`, `/rag`, and `/agent`.
- Server API routes live under `src/app/api/*/route.ts` and call Claude using `@anthropic-ai/sdk`.
- Shared UI components live under `src/components`.
- Shared types live in `src/lib/types.ts`.
- Claude helper functions live in `src/lib/llm.ts`.
- RAG demo data and retrieval live in `src/data/knowledge-base.ts` and `src/lib/rag.ts`.
- Agent demo tools live in `src/lib/agent/tools.ts`.

## Implementation guidance

- Keep changes small and verify each slice with `npm run lint` and `npm run build`.
- Keep chatbot behavior explainable for a presentation; avoid complex frameworks or hidden magic.
- Keep LLM calls server-side so `ANTHROPIC_API_KEY` never reaches browser code.
- Voice features should use browser-native APIs and keep typed fallback because browser support varies.
- RAG should remain a simple local keyword-overlap demo unless the user asks for vector search.
- Agent tools should stay constrained, safe, and side-effect-free.
