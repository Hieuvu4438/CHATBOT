import { ModeCard } from "@/components/ModeCard";

const modes = [
  {
    href: "/ask",
    title: "Asking Chatbot",
    badge: "Text Q&A",
    tagline: "Chatbot cơ bản để giải thích prompt → model → answer.",
    bestFor: "Minh họa nhanh luồng gọi LLM cơ bản mà chưa cần retrieval, tool hay voice.",
    description: "Chatbot hỏi đáp thông thường để minh họa luồng prompt, gọi LLM và hiển thị câu trả lời.",
    accent: "bg-blue-500",
    steps: ["Nhập câu hỏi", "Gửi tới LLM", "Nhận câu trả lời"],
  },
  {
    href: "/voice",
    title: "Voice Chatbot",
    badge: "Azure Speech",
    tagline: "Nói vào micro, chuyển thành text, rồi nghe bot đọc lại.",
    bestFor: "Trình bày voice pipeline và sự khác nhau giữa speech-to-text, LLM, và text-to-speech.",
    description: "Demo voice dùng Azure Speech cho STT/TTS và vẫn giữ typed fallback để dễ chạy trong lớp.",
    accent: "bg-emerald-500",
    steps: ["Nói vào micro", "LLM trả lời", "Azure đọc lại"],
  },
  {
    href: "/rag",
    title: "RAG Chatbot",
    badge: "Retrieval",
    tagline: "Tìm nguồn phù hợp trước rồi mới trả lời.",
    bestFor: "Cho người xem thấy câu trả lời dựa trên knowledge base cục bộ chứ không chỉ chat chung chung.",
    description: "Chatbot truy xuất kiến thức cục bộ trước khi trả lời, giúp sinh viên thấy rõ nguồn và từ khóa match.",
    accent: "bg-amber-500",
    steps: ["Tìm tài liệu liên quan", "Đưa vào context", "Trả lời kèm nguồn"],
  },
  {
    href: "/agent",
    title: "Agent Chatbot",
    badge: "Tool Use",
    tagline: "Quyết định có cần tool an toàn hay không trước khi trả lời.",
    bestFor: "Giải thích sự khác nhau giữa chatbot thường và chatbot biết dùng calculator, ngày giờ, kế hoạch.",
    description: "Agent đơn giản chọn công cụ an toàn như máy tính, ngày giờ hoặc lập kế hoạch học tập và hiển thị trace rõ ràng.",
    accent: "bg-rose-500",
    steps: ["Hiểu yêu cầu", "Chọn tool phù hợp", "Trả lời với kết quả"],
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden px-6 py-8 text-slate-200 sm:px-10 sm:py-10">
      <section className="mx-auto flex max-w-6xl flex-col gap-10">
        <div className="rounded-[2.4rem] border border-white/10 bg-black/40 p-8 shadow-[0_35px_120px_rgba(0,0,0,0.5)] backdrop-blur-xl sm:p-12">
          <p className="text-sm font-bold uppercase tracking-[0.34em] text-blue-500">Student chatbot demo lab</p>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
            <div>
              <h1 className="max-w-4xl text-5xl font-black tracking-tight text-white sm:text-7xl">
                4 kiểu chatbot trong một website demo dễ so sánh trước lớp.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
                Dự án này minh họa bốn cách xây dựng chatbot: hỏi đáp cơ bản, voice pipeline, RAG truy xuất tài liệu và Agent dùng tool. Mỗi mode đều có UI riêng để người xem nhận ra ngay nó khác chatbot thường ở điểm nào.
              </p>
            </div>
            <div className="space-y-4">
              <div className="rounded-[1.8rem] border border-white/10 bg-white/5 p-6 text-white shadow-2xl backdrop-blur-md">
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-400">Demo flow</p>
                <div className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
                  <p>1. Chọn một mode từ dashboard.</p>
                  <p>2. Dùng prompt gợi ý để demo nhanh đúng tính năng.</p>
                  <p>3. Chỉ vào side panel để giải thích nguồn, tool hoặc voice pipeline.</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                <div className="rounded-[1.4rem] border border-blue-500/30 bg-blue-500/10 p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-blue-400">Ask</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">Chatbot thường</p>
                </div>
                <div className="rounded-[1.4rem] border border-amber-500/30 bg-amber-500/10 p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-400">RAG</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">Chatbot có nguồn</p>
                </div>
                <div className="rounded-[1.4rem] border border-rose-500/30 bg-rose-500/10 p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-rose-400">Agent</p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">Chatbot có tool</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {modes.map((mode) => (
            <ModeCard key={mode.href} {...mode} />
          ))}
        </div>
      </section>
    </main>
  );
}
