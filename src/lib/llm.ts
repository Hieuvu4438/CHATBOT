import Anthropic from "@anthropic-ai/sdk";
import type { ChatMessage } from "@/lib/types";

const MODEL = "claude-opus-4-7";

const ASKING_SYSTEM_PROMPT = `Bạn là trợ lý chatbot demo cho sinh viên.
Trả lời ngắn gọn, dễ hiểu, ưu tiên tiếng Việt nếu người dùng dùng tiếng Việt.
Nếu câu hỏi liên quan tới dự án, giải thích theo hướng dễ thuyết trình trước lớp.`;

const RAG_SYSTEM_PROMPT = `Bạn là chatbot RAG demo cho sinh viên.
Chỉ dùng context được cung cấp để trả lời phần kiến thức cụ thể.
Nếu context không đủ, nói rõ rằng dữ liệu demo chưa có thông tin đó.
Trả lời ngắn gọn, dễ hiểu, và phù hợp để thuyết trình.`;

const AGENT_SYSTEM_PROMPT = `Bạn là chatbot Agent demo cho sinh viên.
Giải thích kết quả dựa trên tool trace đã được cung cấp.
Trả lời ngắn gọn, rõ ràng, và nêu tool đã giúp gì khi có tool result.`;

function getClient() {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("Missing ANTHROPIC_API_KEY. Hãy tạo file .env.local và thêm API key để gọi Claude.");
  }

  return new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
}

function toAnthropicMessages(messages: ChatMessage[]): Anthropic.MessageParam[] {
  return messages
    .filter((message) => message.role === "user" || message.role === "assistant")
    .map((message) => ({
      role: message.role as "user" | "assistant",
      content: message.content,
    }));
}

function extractText(response: Anthropic.Message) {
  return response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();
}

async function createMessage(systemPrompt: string, messages: Anthropic.MessageParam[], maxTokens = 1200) {
  const client = getClient();
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: [{ type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } }],
    messages,
  });

  return extractText(response) || "Claude không trả về nội dung văn bản.";
}

export async function generateAskAnswer(messages: ChatMessage[]) {
  return createMessage(ASKING_SYSTEM_PROMPT, toAnthropicMessages(messages));
}

export async function generateRagAnswer(question: string, context: string) {
  return createMessage(RAG_SYSTEM_PROMPT, [
    {
      role: "user",
      content: `Context truy xuất được:\n${context}\n\nCâu hỏi: ${question}`,
    },
  ]);
}

export async function generateAgentAnswer(question: string, toolTrace: string) {
  return createMessage(AGENT_SYSTEM_PROMPT, [
    {
      role: "user",
      content: `Yêu cầu người dùng: ${question}\n\nTool trace:\n${toolTrace || "Không cần dùng tool."}`,
    },
  ]);
}
