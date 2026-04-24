import type { ChatMessage } from "@/lib/types";

type ChatMessageListProps = {
  messages: ChatMessage[];
  isLoading?: boolean;
  emptyText: string;
};

export function ChatMessageList({ messages, isLoading = false, emptyText }: ChatMessageListProps) {
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex min-h-[18rem] items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/70 p-8 text-center text-slate-500">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="min-h-[18rem] space-y-4 rounded-3xl border border-slate-200 bg-white/75 p-4 shadow-inner">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
        >
          <div
            className={`max-w-[85%] rounded-3xl px-5 py-4 text-sm leading-6 shadow-sm sm:text-base ${
              message.role === "user"
                ? "bg-slate-950 text-white"
                : message.role === "tool"
                  ? "bg-amber-50 text-amber-950 ring-1 ring-amber-200"
                  : "bg-slate-100 text-slate-800"
            }`}
          >
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] opacity-60">
              {message.role === "user" ? "You" : message.role === "tool" ? "Tool" : "Bot"}
            </p>
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        </div>
      ))}
      {isLoading && (
        <div className="flex justify-start">
          <div className="rounded-3xl bg-slate-100 px-5 py-4 text-sm font-medium text-slate-500">
            Bot đang suy nghĩ...
          </div>
        </div>
      )}
    </div>
  );
}
