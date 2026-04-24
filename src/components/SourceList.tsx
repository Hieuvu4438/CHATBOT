import type { RetrievedSource } from "@/lib/types";

type SourceListProps = {
  sources: RetrievedSource[];
};

export function SourceList({ sources }: SourceListProps) {
  if (sources.length === 0) {
    return (
      <div className="rounded-2xl bg-white/10 p-4 text-sm text-slate-300">
        Chưa có source nào được truy xuất. Hãy hỏi về chatbot, RAG, voice hoặc agent.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sources.map((source) => (
        <div key={source.id} className="rounded-2xl bg-white/10 p-4 text-sm leading-6 text-slate-200">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-bold text-white">{source.title}</h3>
            <span className="rounded-full bg-amber-400/20 px-2 py-1 text-xs font-bold text-amber-100">
              score {source.score}
            </span>
          </div>
          <p className="mt-3 text-slate-300">{source.content}</p>
        </div>
      ))}
    </div>
  );
}
