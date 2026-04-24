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
}: ChatShellProps) {
  return (
    <main className="min-h-screen bg-[linear-gradient(135deg,#f8fafc,#eef2ff)] px-6 py-10 text-slate-950">
      <section className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="rounded-[2rem] border border-white/70 bg-white/80 p-6 shadow-[0_30px_100px_rgba(15,23,42,0.10)] backdrop-blur sm:p-8">
          <Link href="/" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
            ← Back to dashboard
          </Link>
          <p className="mt-8 text-sm font-bold uppercase tracking-[0.3em] text-slate-400">{label}</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">{title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">{description}</p>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            {flow.map((item, index) => (
              <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
                  Step {index + 1}
                </span>
                <p className="mt-2 font-semibold text-slate-800">{item}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 space-y-4">
            <ChatMessageList messages={messages} isLoading={isLoading} emptyText={emptyText} />
            {children}
          </div>
        </div>

        <aside className="rounded-[2rem] border border-white/70 bg-slate-950 p-6 text-white shadow-[0_30px_100px_rgba(15,23,42,0.18)] lg:sticky lg:top-6 lg:h-fit">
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
