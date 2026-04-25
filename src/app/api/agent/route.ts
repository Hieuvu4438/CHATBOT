import { NextResponse } from "next/server";
import { formatAgentSteps, runDemoTool } from "@/lib/agent/tools";
import { generateAgentAnswer } from "@/lib/llm";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { question?: string };
    const question = body.question?.trim() ?? "";

    if (!question) {
      return NextResponse.json({ error: "Vui lòng nhập yêu cầu cho Agent." }, { status: 400 });
    }

    const toolResult = runDemoTool(question);
    const toolTrace = `${formatAgentSteps(toolResult.steps)}\n\nGợi ý trả lời: ${toolResult.answerHint}`;
    const result = await generateAgentAnswer(question, toolTrace);

    return NextResponse.json({
      answer: result.answer,
      stats: result.stats,
      steps: toolResult.steps,
      executionNote:
        toolResult.steps.length > 0
          ? `Agent đã dùng ${toolResult.steps.length} tool step để xử lý yêu cầu.`
          : "Yêu cầu này không cần tool, agent trả lời như chatbot thường.",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Không thể xử lý Agent request.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
