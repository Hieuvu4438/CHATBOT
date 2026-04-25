import { GoogleGenAI, type Content } from "@google/genai";
import type { ChatMessage } from "@/lib/types";

const MODEL = "gemini-2.5-flash";

const ASKING_SYSTEM_PROMPT = `Bạn là trợ lý chatbot demo cho sinh viên.
Trả lời ngắn gọn, dễ hiểu, ưu tiên tiếng Việt nếu người dùng dùng tiếng Việt.
Nếu câu hỏi liên quan tới dự án, giải thích theo hướng dễ thuyết trình trước lớp.`;

const RAG_SYSTEM_PROMPT = `Bạn là chatbot RAG demo cho sinh viên.
Chỉ dùng context được cung cấp để trả lời phần kiến thức cụ thể.
Nếu context không đủ, nói rõ rằng dữ liệu demo chưa có thông tin đó.
Khi dùng source, ưu tiên trích số nguồn dạng [1], [2], [3] trong câu trả lời.
Trả lời ngắn gọn, dễ hiểu, và phù hợp để thuyết trình.`;

const AGENT_SYSTEM_PROMPT = `Bạn là chatbot Agent demo cho sinh viên.
Giải thích kết quả dựa trên tool trace đã được cung cấp.
Nếu có tool, nói rõ tool nào đã hỗ trợ và vì sao nó phù hợp với yêu cầu.
Nếu không có tool, nói rõ đây là câu trả lời kiểu chatbot thường.
Trả lời ngắn gọn, rõ ràng, và dễ thuyết trình.`;

function getClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("Missing GEMINI_API_KEY. Hãy tạo file .env.local và thêm API key để gọi Gemini.");
  }

  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

function toGeminiContents(messages: ChatMessage[]): Content[] {
  return messages
    .filter((message) => message.role === "user" || message.role === "assistant")
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));
}

async function createMessage(systemPrompt: string, contents: Content[], maxTokens = 1200) {
  const client = getClient();
  const startTime = Date.now();
  const response = await client.models.generateContent({
    model: MODEL,
    contents,
    config: {
      systemInstruction: systemPrompt,
      maxOutputTokens: maxTokens,
    },
  });
  const endTime = Date.now();

  const answer = response.text?.trim() || "Gemini không trả về nội dung văn bản.";
  const stats = {
    latencyMs: endTime - startTime,
    inputTokens: response.usageMetadata?.promptTokenCount || 0,
    outputTokens: response.usageMetadata?.candidatesTokenCount || 0,
    model: MODEL,
  };

  return { answer, stats };
}

export async function generateAskAnswer(messages: ChatMessage[]) {
  return createMessage(ASKING_SYSTEM_PROMPT, toGeminiContents(messages));
}

export async function generateRagAnswer(question: string, context: string) {
  return createMessage(RAG_SYSTEM_PROMPT, [
    {
      role: "user",
      parts: [{ text: `Context truy xuất được:\n${context}\n\nCâu hỏi: ${question}` }],
    },
  ]);
}

export async function generateAgentAnswer(question: string, toolTrace: string) {
  return createMessage(AGENT_SYSTEM_PROMPT, [
    {
      role: "user",
      parts: [{ text: `Yêu cầu người dùng: ${question}\n\nTool trace:\n${toolTrace || "Không cần dùng tool."}` }],
    },
  ]);
}
