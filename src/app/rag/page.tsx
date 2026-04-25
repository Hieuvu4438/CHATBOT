"use client";

import { useState } from "react";
import { ChatInput } from "@/components/ChatInput";
import { ChatShell } from "@/components/ChatShell";
import { SourceList } from "@/components/SourceList";
import type { ChatMessage, RetrievedSource, GenerationStats } from "@/lib/types";

function createMessage(role: ChatMessage["role"], content: string, stats?: GenerationStats): ChatMessage {
  return { id: crypto.randomUUID(), role, content, stats };
}

const suggestions = [
  "RAG là gì?",
  "Khác nhau giữa chatbot thường và RAG là gì?",
  "Voice chatbot gồm những bước nào?",
  "Cách thuyết trình website demo này?",
];

export default function RagPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sources, setSources] = useState<RetrievedSource[]>([]);
  const [retrievalNote, setRetrievalNote] = useState("");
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
        retrievalNote?: string;
        error?: string;
        stats?: GenerationStats;
      };

      setSources(data.sources ?? []);
      setRetrievalNote(data.retrievalNote ?? "");
      setMessages((current) => [...current, createMessage("assistant", data.answer ?? data.error ?? "Có lỗi xảy ra.", data.stats)]);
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
      description="Mode này tìm source trong knowledge base cục bộ trước, đẩy source vào context, rồi mới sinh câu trả lời để người xem thấy rõ chatbot đang bám nguồn nào."
      flow={["Tách từ khóa câu hỏi", "Chọn source có điểm match cao", "Trả lời và trích nguồn"]}
      messages={messages}
      isLoading={isLoading}
      emptyText="Hãy hỏi thử: 'RAG là gì?' hoặc 'Khác nhau giữa chatbot thường và RAG là gì?'."
      helper="RAG = chat có nguồn"
      sidePanel={
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-amber-200">Retrieved sources</p>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Mode này không trả lời ngay. Nó tìm source trong knowledge base trước, rồi mới gửi context đó cho model.
          </p>
          <div className="mt-5 rounded-[1.4rem] bg-white/8 p-4 text-sm leading-6 text-slate-200">
            {retrievalNote || "Chưa chạy retrieval cho câu hỏi nào."}
          </div>
          <div className="mt-5">
            <SourceList sources={sources} />
          </div>
        </div>
      }
    >
      <ChatInput
        placeholder="Hỏi về RAG, chatbot, voice hoặc agent..."
        isLoading={isLoading}
        onSend={sendQuestion}
        suggestions={suggestions}
      />
    </ChatShell>
  );
}
