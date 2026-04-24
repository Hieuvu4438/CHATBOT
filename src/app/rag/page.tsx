"use client";

import { useState } from "react";
import { ChatInput } from "@/components/ChatInput";
import { ChatShell } from "@/components/ChatShell";
import { SourceList } from "@/components/SourceList";
import type { ChatMessage, RetrievedSource } from "@/lib/types";

function createMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return { id: crypto.randomUUID(), role, content };
}

export default function RagPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sources, setSources] = useState<RetrievedSource[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function sendQuestion(question: string) {
    setMessages((current) => [...current, createMessage("user", question)]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = (await response.json()) as {
        answer?: string;
        sources?: RetrievedSource[];
        error?: string;
      };

      setSources(data.sources ?? []);
      setMessages((current) => [...current, createMessage("assistant", data.answer ?? data.error ?? "Có lỗi xảy ra.")]);
    } catch {
      setMessages((current) => [...current, createMessage("assistant", "Không thể kết nối tới RAG API route.")]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ChatShell
      label="Retrieval augmented generation"
      title="RAG Chatbot"
      description="Chatbot RAG tìm các đoạn kiến thức liên quan trong dữ liệu cục bộ, đưa chúng vào context, rồi trả lời kèm nguồn để giải thích luồng truy xuất."
      flow={["Tìm nguồn phù hợp", "Đưa nguồn vào prompt", "Trả lời kèm trích đoạn"]}
      messages={messages}
      isLoading={isLoading}
      emptyText="Hãy hỏi thử: 'RAG là gì?' hoặc 'Voice chatbot gồm những bước nào?'."
      sidePanel={
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-200">Retrieved sources</p>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Các source dưới đây được chọn bằng keyword overlap đơn giản từ knowledge base cục bộ.
          </p>
          <div className="mt-5">
            <SourceList sources={sources} />
          </div>
        </div>
      }
    >
      <ChatInput placeholder="Hỏi về RAG, chatbot, voice hoặc agent..." isLoading={isLoading} onSend={sendQuestion} />
    </ChatShell>
  );
}
