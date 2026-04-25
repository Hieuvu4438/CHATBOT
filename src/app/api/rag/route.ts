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
    const result = await generateRagAnswer(question, context);

    return NextResponse.json({
      answer: result.answer,
      stats: result.stats,
      sources,
      retrievalNote:
        sources.length > 0
          ? `Đã tìm thấy ${sources.length} source phù hợp trong knowledge base demo.`
          : "Knowledge base demo chưa có source đủ phù hợp cho câu hỏi này.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể xử lý RAG request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
