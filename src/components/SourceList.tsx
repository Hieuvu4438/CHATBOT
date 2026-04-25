import type { RetrievedSource } from "@/lib/types";

type SourceListProps = {
  sources: RetrievedSource[];
};

export function SourceList({ sources }: SourceListProps) {
  if (sources.length === 0) {
    return (
      <div className="rounded-[1.4rem] border border-white/10 bg-white/8 p-4 text-sm text-slate-300">
        Chưa có source nào được truy xuất. Hãy hỏi về chatbot, RAG, voice hoặc agent để thấy knowledge base match ra sao.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {sources.map((source) => (
        <div key={source.id} className="rounded-[1.5rem] border border-white/10 bg-white/8 p-4 text-sm leading-6 text-slate-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-8 items-center justify-center rounded-full bg-amber-300/20 text-xs font-bold text-amber-100">
                [{source.citation}]
              </span>
              <h3 className="font-bold text-white">{source.title}</h3>
            </div>
            <span className="rounded-full bg-amber-400/20 px-2 py-1 text-xs font-bold text-amber-100">
              score {source.score}
            </span>
          </div>
          <p className="mt-3 line-clamp-4 text-slate-300">{source.content}</p>
          <div className="mt-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">Matched terms</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {source.matchedTerms.map((term) => (
                <span key={`${source.id}-${term}`} className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-200">
                  {term}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
