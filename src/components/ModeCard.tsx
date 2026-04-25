import Link from "next/link";

type ModeCardProps = {
  href: string;
  title: string;
  badge: string;
  description: string;
  accent: string;
  steps: string[];
  tagline: string;
  bestFor: string;
};

export function ModeCard({ href, title, badge, description, accent, steps, tagline, bestFor }: ModeCardProps) {
  return (
    <Link
      href={href}
      className="group relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/86 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur transition hover:-translate-y-1.5 hover:shadow-[0_32px_90px_rgba(15,23,42,0.14)]"
    >
      <div className={`absolute inset-x-0 top-0 h-1.5 ${accent}`} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">{badge}</p>
          <h2 className="mt-3 text-2xl font-bold text-slate-950">{title}</h2>
          <p className="mt-3 text-sm font-medium text-slate-500">{tagline}</p>
        </div>
        <span className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-slate-800">
          Try demo
        </span>
      </div>
      <p className="mt-5 text-base leading-7 text-slate-600">{description}</p>
      <div className="mt-5 rounded-[1.4rem] border border-slate-200 bg-slate-50/90 p-4">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-slate-400">Best for</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">{bestFor}</p>
      </div>
      <div className="mt-6 space-y-3">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-3 text-sm text-slate-500">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-700">
              {index + 1}
            </span>
            <span>{step}</span>
          </div>
        ))}
      </div>
    </Link>
  );
}
