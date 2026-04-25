import type { AgentStep } from "@/lib/types";

type AgentStepListProps = {
  steps: AgentStep[];
};

export function AgentStepList({ steps }: AgentStepListProps) {
  if (steps.length === 0) {
    return (
      <div className="rounded-[1.4rem] border border-white/10 bg-white/8 p-4 text-sm text-slate-300">
        Chưa có tool nào được gọi. Hãy thử hỏi: “Tính 12 * 8”, “Hôm nay ngày mấy?” hoặc “Lập kế hoạch học chatbot”.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {steps.map((step, index) => (
        <div key={`${step.tool}-${index}`} className="rounded-[1.5rem] border border-white/10 bg-white/8 p-4 text-sm leading-6 text-slate-200">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-rose-200">{step.tool}</p>
              <h3 className="mt-1 font-bold text-white">{step.label}</h3>
            </div>
            <span className="rounded-full bg-rose-400/20 px-2 py-1 text-xs font-bold text-rose-100">
              step {index + 1}
            </span>
          </div>
          {step.reason ? (
            <div className="mt-3 rounded-xl bg-white/6 p-3 text-sm text-slate-300">
              <span className="font-semibold text-white">Why:</span> {step.reason}
            </div>
          ) : null}
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Input</p>
          <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-950/60 p-3 text-xs text-slate-200">
            {JSON.stringify(step.input, null, 2)}
          </pre>
          <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Output</p>
          <p className="mt-2 whitespace-pre-wrap text-slate-300">{step.output}</p>
        </div>
      ))}
    </div>
  );
}
