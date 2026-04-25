"use client";

import { useState } from "react";
import { AgentStepList } from "@/components/AgentStepList";
import { ChatInput } from "@/components/ChatInput";
import { ChatShell } from "@/components/ChatShell";
import type { AgentStep, ChatMessage, GenerationStats } from "@/lib/types";

function createMessage(role: ChatMessage["role"], content: string, stats?: GenerationStats): ChatMessage {
  return { id: crypto.randomUUID(), role, content, stats };
}

const suggestions = [
  "Tính 24 * 7",
  "Hôm nay ngày mấy?",
  "Lập kế hoạch học chatbot trong 4 buổi",
  "Agent khác chatbot thường ở điểm nào?",
];

export default function AgentPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [executionNote, setExecutionNote] = useState("");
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
        executionNote?: string;
        error?: string;
        stats?: GenerationStats;
      };

      setSteps(data.steps ?? []);
      setExecutionNote(data.executionNote ?? "");
      setMessages((current) => [...current, createMessage("assistant", data.answer ?? data.error ?? "Có lỗi xảy ra.", data.stats)]);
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
      description="Mode này không chỉ chat. Nó quyết định có nên dùng calculator, ngày giờ hay study planner trước khi trả lời, nên người xem thấy rõ step tool use."
      flow={["Hiểu ý định", "Quyết định có cần tool không", "Trả lời dựa trên tool trace"]}
      messages={messages}
      isLoading={isLoading}
      emptyText="Hãy thử hỏi: 'Tính 24 * 7', 'Hôm nay ngày mấy?' hoặc 'Lập kế hoạch học chatbot trong 4 buổi'."
      helper="Agent = chat có tool"
      sidePanel={
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-rose-200">Tool trace</p>
          <p className="mt-4 text-sm leading-6 text-slate-300">
            Agent demo chỉ dùng các tool an toàn và không thay đổi dữ liệu. Điểm quan trọng là giải thích vì sao tool được chọn.
          </p>
          <div className="mt-5 rounded-[1.4rem] bg-white/8 p-4 text-sm leading-6 text-slate-200">
            {executionNote || "Chưa có bước tool nào để hiển thị."}
          </div>
          <div className="mt-5">
            <AgentStepList steps={steps} />
          </div>
        </div>
      }
    >
      <ChatInput
        placeholder="Yêu cầu agent tính toán, xem ngày giờ hoặc lập kế hoạch..."
        isLoading={isLoading}
        onSend={sendQuestion}
        suggestions={suggestions}
      />
    </ChatShell>
  );
}
