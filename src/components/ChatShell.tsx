import Link from "next/link";
import type { ReactNode } from "react";
import { ChatMessageList } from "@/components/ChatMessageList";
import type { ChatMessage } from "@/lib/types";

type ChatShellProps = {
  label: string;
  title: string;
  description: string;
  flow: string[];
  messages: ChatMessage[];
  isLoading?: boolean;
  emptyText: string;
  children: ReactNode;
  sidePanel?: ReactNode;
  helper?: string;
};

export function ChatShell({
  label,
  title,
  description,
  flow,
  messages,
  isLoading = false,
  emptyText,
  children,
  sidePanel,
  helper,
}: ChatShellProps) {
  return (
    <main className="min-h-screen px-6 py-8 text-slate-200 sm:px-8 sm:py-10">
      <section className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="rounded-[2.2rem] border border-white/10 bg-black/40 p-6 shadow-[0_35px_120px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="inline-flex items-center rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-semibold text-blue-400 transition hover:border-blue-500/50 hover:bg-blue-500/20">
              ← Back to dashboard
            </Link>
            {helper ? (
              <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                {helper}
              </span>
            ) : null}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)] lg:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.32em] text-slate-500">{label}</p>
              <h1 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-6xl">{title}</h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-400">{description}</p>
            </div>
            <div className="rounded-[1.8rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">What makes this different</p>
              <div className="mt-4 space-y-3">
                {flow.map((item, index) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-6 text-slate-300">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <ChatMessageList messages={messages} isLoading={isLoading} emptyText={emptyText} />
            {children}
          </div>
        </div>

        <aside className="rounded-[2.2rem] border border-white/10 bg-black/60 p-6 text-white shadow-[0_30px_100px_rgba(0,0,0,0.5)] backdrop-blur-xl lg:sticky lg:top-6 lg:h-fit">
          {sidePanel ?? (
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-blue-400">Presentation note</p>
              <p className="mt-4 text-sm leading-6 text-slate-300">
                Trang này được thiết kế để giải thích rõ input, xử lý phía server và output cho phần thuyết trình.
              </p>
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}
