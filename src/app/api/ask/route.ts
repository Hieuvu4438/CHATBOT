import { NextResponse } from "next/server";
import { generateAskAnswer } from "@/lib/llm";
import type { ChatMessage } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { messages?: ChatMessage[] };
    const messages = body.messages ?? [];
    const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");

    if (!latestUserMessage?.content.trim()) {
      return NextResponse.json({ error: "Vui lòng nhập câu hỏi trước khi gửi." }, { status: 400 });
    }

    const result = await generateAskAnswer(messages);
    return NextResponse.json({ answer: result.answer, stats: result.stats });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể gọi Gemini API.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
