import Link from "next/link";

type DemoPageProps = {
  title: string;
  label: string;
  description: string;
  flow: string[];
};

export function DemoPage({ title, label, description, flow }: DemoPageProps) {
  return (
    <main className="min-h-screen bg-[linear-gradient(135deg,#f8fafc,#eef2ff)] px-6 py-10 text-slate-950">
      <section className="mx-auto max-w-5xl rounded-[2rem] border border-white/70 bg-white/80 p-8 shadow-[0_30px_100px_rgba(15,23,42,0.10)] backdrop-blur sm:p-12">
        <Link href="/" className="text-sm font-semibold text-blue-600 hover:text-blue-800">
          ← Back to dashboard
        </Link>
        <p className="mt-8 text-sm font-bold uppercase tracking-[0.3em] text-slate-400">{label}</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">{title}</h1>
        <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">{description}</p>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {flow.map((item, index) => (
            <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <span className="flex size-9 items-center justify-center rounded-full bg-slate-950 text-sm font-bold text-white">
                {index + 1}
              </span>
              <p className="mt-4 font-semibold text-slate-800">{item}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          Chat UI sẽ được triển khai ở bước tiếp theo.
        </div>
      </section>
    </main>
  );
}
