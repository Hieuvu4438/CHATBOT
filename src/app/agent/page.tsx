"use client";

import { useState } from "react";
import { AgentStepList } from "@/components/AgentStepList";
import { ChatInput } from "@/components/ChatInput";
import { ChatShell } from "@/components/ChatShell";
import type { AgentStep, ChatMessage } from "@/lib/types";

function createMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return { id: crypto.randomUUID(), role, content };
}

export default function AgentPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  async function sendQuestion(question: string) {
    setMessages((current) => [...current, createMessage("user", question)]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = (await response.json()) as {
        answer?: string;
        steps?: AgentStep[];
        error?: string;
      };

      setSteps(data.steps ?? []);
      setMessages((current) => [...current, createMessage("assistant", data.answer ?? data.error ?? "Có lỗi xảy ra.")]);
    } catch {
      setMessages((current) => [...current, createMessage("assistant", "Không thể kết nối tới Agent API route.")]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <ChatShell
      label="Constrained tool use"
      title="Agent Chatbot"
      description="Agent demo phân loại yêu cầu, chọn tool an toàn như calculator, ngày giờ hoặc kế hoạch học tập, rồi trả lời kèm tool trace để dễ giải thích."
      flow={["Nhận yêu cầu", "Chọn tool phù hợp", "Trả lời kèm steps"]}
      messages={messages}
      isLoading={isLoading}
      emptyText="Hãy thử hỏi: 'Tính 24 * 7', 'Hôm nay ngày mấy?' hoặc 'Lập kế hoạch học chatbot trong 3 buổi'."
      sidePanel={
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-rose-200">Tool trace</p>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Agent demo chỉ dùng các tool không thay đổi dữ liệu: tính toán, xem ngày giờ và tạo kế hoạch học tập.
          </p>
          <div className="mt-5">
            <AgentStepList steps={steps} />
          </div>
        </div>
      }
    >
      <ChatInput placeholder="Yêu cầu agent tính toán, xem ngày giờ hoặc lập kế hoạch..." isLoading={isLoading} onSend={sendQuestion} />
    </ChatShell>
  );
}
