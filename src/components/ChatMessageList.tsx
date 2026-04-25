import type { ChatMessage } from "@/lib/types";

type ChatMessageListProps = {
  messages: ChatMessage[];
  isLoading?: boolean;
  emptyText: string;
};

export function ChatMessageList({ messages, isLoading = false, emptyText }: ChatMessageListProps) {
  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex min-h-[20rem] items-center justify-center rounded-[2rem] border border-dashed border-white/20 bg-black/20 p-8 text-center text-slate-400 shadow-inner backdrop-blur-sm">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-slate-500">Demo ready</p>
          <p className="mt-4 text-base leading-7 text-slate-300 sm:text-lg">{emptyText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[20rem] space-y-6 rounded-[2rem] border border-white/10 bg-black/40 p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_20px_60px_rgba(0,0,0,0.4)] backdrop-blur-xl">
      {messages.map((message) => {
        const isUser = message.role === "user";
        const isTool = message.role === "tool";
        const hasStats = !!message.stats;

        return (
          <div key={message.id} className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
            <div
              className={`max-w-[88%] rounded-[1.7rem] px-5 py-4 text-sm leading-6 shadow-sm sm:text-base ${
                isUser
                  ? "bg-blue-600 text-white shadow-[0_10px_30px_rgba(37,99,235,0.3)]"
                  : isTool
                    ? "border border-amber-500/30 bg-amber-500/10 text-amber-200"
                    : "border border-white/10 bg-white/5 text-slate-200 shadow-[0_10px_30px_rgba(0,0,0,0.2)]"
              }`}
            >
              <span
                className={`inline-flex rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.24em] ${
                  isUser
                    ? "bg-blue-950/40 text-blue-100"
                    : isTool
                      ? "bg-amber-500/20 text-amber-300"
                      : "bg-white/10 text-slate-400"
                }`}
              >
                {isUser ? "You" : isTool ? "Tool" : "Assistant"}
              </span>
              <p className="mt-3 whitespace-pre-wrap">{message.content}</p>
            </div>
            
            {hasStats && (
              <div className="mt-2 ml-2 flex flex-wrap gap-2 text-[11px] font-medium text-slate-500">
                <span className="flex items-center gap-1 rounded-full border border-white/5 bg-white/5 px-2.5 py-1">
                  ⏱ {message.stats!.latencyMs}ms
                </span>
                <span className="flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-emerald-400">
                  ↑ In: {message.stats!.inputTokens}
                </span>
                <span className="flex items-center gap-1 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-cyan-400">
                  ↓ Out: {message.stats!.outputTokens}
                </span>
                <span className="flex items-center gap-1 rounded-full border border-purple-500/20 bg-purple-500/10 px-2.5 py-1 text-purple-400">
                  🤖 {message.stats!.model}
                </span>
              </div>
            )}
          </div>
        );
      })}
      {isLoading && (
        <div className="flex justify-start">
          <div className="animate-pulse rounded-[1.7rem] border border-white/10 bg-white/5 px-5 py-4 text-sm font-medium text-slate-400 shadow-sm">
            Assistant đang xử lý...
          </div>
        </div>
      )}
    </div>
  );
}
