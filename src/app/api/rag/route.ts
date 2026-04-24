import { NextResponse } from "next/server";
import { generateRagAnswer } from "@/lib/llm";
import { formatSourcesForPrompt, retrieveSources } from "@/lib/rag";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { question?: string };
    const question = body.question?.trim() ?? "";

    if (!question) {
      return NextResponse.json({ error: "Vui lòng nhập câu hỏi RAG." }, { status: 400 });
    }

    const sources = retrieveSources(question);
    const context = formatSourcesForPrompt(sources);
    const answer = await generateRagAnswer(question, context);

    return NextResponse.json({ answer, sources });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể xử lý RAG request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
