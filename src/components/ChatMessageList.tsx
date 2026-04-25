import type { ChatMessage } from "@/lib/types";

type ChatMessageListProps = {
  messages: ChatMessage[];
  isLoading?: boolean;
  emptyText: string;
};

export function ChatMessageList({ messages, isLoading = false, emptyText }: ChatMessageListProps) {
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex min-h-[20rem] items-center justify-center rounded-[1.9rem] border border-dashed border-slate-300/80 bg-white/70 p-8 text-center text-slate-500 shadow-inner">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-slate-400">Demo ready</p>
          <p className="mt-4 text-base leading-7 text-slate-500 sm:text-lg">{emptyText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[20rem] space-y-4 rounded-[1.9rem] border border-white/80 bg-white/70 p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur">
      {messages.map((message) => {
        const isUser = message.role === "user";
        const isTool = message.role === "tool";

        return (
          <div key={message.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[88%] rounded-[1.7rem] px-5 py-4 text-sm leading-6 shadow-sm sm:text-base ${
                isUser
                  ? "bg-slate-950 text-white shadow-[0_18px_40px_rgba(15,23,42,0.18)]"
                  : isTool
                    ? "border border-amber-200 bg-amber-50 text-amber-950"
                    : "border border-slate-200/80 bg-white text-slate-800"
              }`}
            >
              <span
                className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] ${
                  isUser
                    ? "bg-white/10 text-slate-200"
                    : isTool
                      ? "bg-amber-100 text-amber-800"
                      : "bg-slate-100 text-slate-500"
                }`}
              >
                {isUser ? "You" : isTool ? "Tool" : "Assistant"}
              </span>
              <p className="mt-3 whitespace-pre-wrap">{message.content}</p>
            </div>
          </div>
        );
      })}
      {isLoading && (
        <div className="flex justify-start">
          <div className="rounded-[1.7rem] border border-slate-200 bg-white px-5 py-4 text-sm font-medium text-slate-500 shadow-sm">
            Assistant đang xử lý...
          </div>
        </div>
      )}
    </div>
  );
}
