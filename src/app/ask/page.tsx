"use client";

import { useState } from "react";
import { ChatInput } from "@/components/ChatInput";
import { ChatShell } from "@/components/ChatShell";
import type { ChatMessage, GenerationStats } from "@/lib/types";

function createMessage(role: ChatMessage["role"], content: string, stats?: GenerationStats): ChatMessage {
  return {
    id: crypto.randomUUID(),
    role,
    content,
    stats,
  };
}

export default function AskPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function sendMessage(content: string) {
    const nextMessages = [...messages, createMessage("user", content)];
    setMessages(nextMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = (await response.json()) as { answer?: string; error?: string; stats?: GenerationStats };

      setMessages((current) => [
        ...current,
        createMessage(response.ok ? "assistant" : "assistant", data.answer ?? data.error ?? "Có lỗi xảy ra.", data.stats),
      ]);
    } catch {
      setMessages((current) => [...current, createMessage("assistant", "Không thể kết nối tới API route.")]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ChatShell
      label="Text Q&A"
      title="Asking Chatbot"
      description="Chatbot hỏi đáp cơ bản: người dùng nhập câu hỏi, server gọi Gemini, sau đó giao diện hiển thị câu trả lời. Đây là nền tảng cho các chế độ còn lại."
      flow={["Nhập câu hỏi", "Gọi API LLM", "Hiển thị câu trả lời"]}
      messages={messages}
      isLoading={isLoading}
      emptyText="Hãy hỏi thử: 'Chatbot là gì?' hoặc 'Giải thích LLM trong 2 câu'."
      sidePanel={
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-blue-200">How it works</p>
          <div className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
            <p>1. Frontend giữ lịch sử chat trong state.</p>
            <p>2. `/api/ask` nhận messages và gọi Gemini ở server.</p>
            <p>3. API key chỉ nằm trong `.env.local`, không lộ ra browser.</p>
          </div>
        </div>
      }
    >
      <ChatInput placeholder="Nhập câu hỏi cho chatbot..." isLoading={isLoading} onSend={sendMessage} />
    </ChatShell>
  );
}
