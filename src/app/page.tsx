import { ModeCard } from "@/components/ModeCard";

const modes = [
  {
    href: "/ask",
    title: "Asking Chatbot",
    badge: "Text Q&A",
    description: "Chatbot hỏi đáp thông thường để minh họa luồng prompt, gọi LLM và hiển thị câu trả lời.",
    accent: "bg-blue-500",
    steps: ["Nhập câu hỏi", "Gửi tới LLM", "Nhận câu trả lời"],
  },
  {
    href: "/voice",
    title: "Voice Chatbot",
    badge: "STT + TTS",
    description: "Demo chuyển giọng nói thành chữ, gửi qua LLM, rồi đọc câu trả lời bằng giọng nói trình duyệt.",
    accent: "bg-emerald-500",
    steps: ["Nói vào micro", "LLM trả lời", "Trình duyệt đọc lại"],
  },
  {
    href: "/rag",
    title: "RAG Chatbot",
    badge: "Retrieval",
    description: "Chatbot truy xuất kiến thức cục bộ trước khi trả lời, giúp sinh viên thấy rõ nguồn được dùng.",
    accent: "bg-amber-500",
    steps: ["Tìm tài liệu liên quan", "Đưa vào context", "Trả lời kèm nguồn"],
  },
  {
    href: "/agent",
    title: "Agent Chatbot",
    badge: "Tool Use",
    description: "Agent đơn giản chọn công cụ an toàn như máy tính, ngày giờ hoặc lập kế hoạch học tập.",
    accent: "bg-rose-500",
    steps: ["Hiểu yêu cầu", "Chọn tool phù hợp", "Trả lời với kết quả"],
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,#dbeafe,transparent_34%),radial-gradient(circle_at_top_right,#fef3c7,transparent_30%),linear-gradient(135deg,#f8fafc,#eef2ff)] px-6 py-10 text-slate-950 sm:px-10">
      <section className="mx-auto flex max-w-6xl flex-col gap-10">
        <div className="rounded-[2rem] border border-white/70 bg-white/70 p-8 shadow-[0_30px_100px_rgba(15,23,42,0.10)] backdrop-blur sm:p-12">
          <p className="text-sm font-bold uppercase tracking-[0.34em] text-blue-600">Student chatbot demo lab</p>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <h1 className="max-w-4xl text-5xl font-black tracking-tight text-slate-950 sm:text-7xl">
                4 kiểu chatbot trong một website demo dễ thuyết trình.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                Dự án này minh họa bốn cách xây dựng chatbot: hỏi đáp cơ bản, giọng nói, RAG truy xuất tài liệu và Agent dùng công cụ. Mỗi phần được giữ đơn giản để sinh viên khác có thể hiểu nhanh luồng xử lý.
              </p>
            </div>
            <div className="rounded-3xl bg-slate-950 p-6 text-white shadow-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-blue-200">Demo flow</p>
              <div className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
                <p>1. Chọn một loại chatbot từ dashboard.</p>
                <p>2. Nhập, nói hoặc đặt câu hỏi theo kịch bản.</p>
                <p>3. Quan sát response, nguồn RAG hoặc tool steps.</p>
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
