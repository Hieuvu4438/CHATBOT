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
    <main className="min-h-screen px-6 py-8 text-slate-950 sm:px-8 sm:py-10">
      <section className="mx-auto grid max-w-7xl gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="rounded-[2.2rem] border border-white/80 bg-white/78 p-6 shadow-[0_35px_120px_rgba(15,23,42,0.10)] backdrop-blur sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 transition hover:border-blue-200 hover:bg-blue-100">
              ← Back to dashboard
            </Link>
            {helper ? (
              <span className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                {helper}
              </span>
            ) : null}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)] lg:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.32em] text-slate-400">{label}</p>
              <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">{title}</h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{description}</p>
            </div>
            <div className="rounded-[1.8rem] border border-slate-200/80 bg-slate-50/85 p-5">
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">What makes this different</p>
              <div className="mt-4 space-y-3">
                {flow.map((item, index) => (
                  <div key={item} className="flex items-start gap-3">
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-slate-950 text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    <p className="text-sm leading-6 text-slate-600">{item}</p>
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

        <aside className="rounded-[2.2rem] border border-white/70 bg-slate-950 p-6 text-white shadow-[0_30px_100px_rgba(15,23,42,0.18)] lg:sticky lg:top-6 lg:h-fit">
          {sidePanel ?? (
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.3em] text-blue-200">Presentation note</p>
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
