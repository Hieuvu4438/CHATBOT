export type KnowledgeItem = {
  id: string;
  title: string;
  content: string;
};

export const knowledgeBase: KnowledgeItem[] = [
  {
    id: "chatbot-basic",
    title: "Chatbot cơ bản",
    content:
      "Chatbot cơ bản nhận câu hỏi dạng văn bản, gửi nội dung đó tới mô hình ngôn ngữ lớn, rồi hiển thị câu trả lời cho người dùng. Đây là kiến trúc đơn giản nhất để minh họa input, xử lý và output.",
  },
  {
    id: "llm",
    title: "LLM trong chatbot",
    content:
      "LLM là mô hình ngôn ngữ lớn có khả năng hiểu prompt và sinh phản hồi dạng văn bản. Trong demo này, LLM được gọi từ server API route để API key không bị lộ ở trình duyệt.",
  },
  {
    id: "voice-pipeline",
    title: "Voice chatbot pipeline",
    content:
      "Voice chatbot thường gồm ba bước: speech-to-text để chuyển giọng nói thành chữ, LLM để tạo câu trả lời, và text-to-speech để đọc câu trả lời. Trình duyệt hiện đại có thể hỗ trợ Web Speech API và speechSynthesis.",
  },
  {
    id: "rag",
    title: "RAG là gì",
    content:
      "RAG là Retrieval Augmented Generation. Hệ thống tìm các đoạn tài liệu liên quan trước, đưa chúng vào context cho LLM, rồi yêu cầu LLM trả lời dựa trên context đó. RAG giúp chatbot trả lời theo nguồn dữ liệu cụ thể.",
  },
  {
    id: "agent",
    title: "Agent chatbot",
    content:
      "Agent chatbot không chỉ trả lời trực tiếp mà còn có thể chọn công cụ để hoàn thành tác vụ. Ví dụ đơn giản gồm máy tính, lấy ngày giờ hiện tại, hoặc tạo kế hoạch học tập.",
  },
  {
    id: "project-goal",
    title: "Mục tiêu dự án demo",
    content:
      "Dự án này hướng tới báo cáo thuyết trình cho sinh viên, nên ưu tiên giao diện rõ ràng, flow dễ giải thích và code vừa đủ. Bốn chế độ chatbot được tách riêng để dễ so sánh.",
  },
  {
    id: "rag-vs-chatbot",
    title: "Khác nhau giữa chatbot thường và RAG",
    content:
      "Chatbot thường trả lời trực tiếp từ mô hình. RAG thêm bước truy xuất tài liệu trước khi trả lời, nên người xem có thể kiểm tra nguồn nào đã được dùng.",
  },
  {
    id: "agent-vs-chatbot",
    title: "Khác nhau giữa chatbot thường và Agent",
    content:
      "Agent không chỉ sinh văn bản mà còn quyết định khi nào nên dùng tool để hoàn thành tác vụ. Điểm quan trọng của demo là hiển thị rõ step chọn tool và kết quả tool.",
  },
  {
    id: "presentation-tip",
    title: "Cách thuyết trình website demo",
    content:
      "Khi demo, nên bắt đầu từ Asking chatbot để làm baseline, sau đó chuyển sang Voice, RAG và Agent để chỉ ra phần khác biệt. Với RAG hãy chỉ vào source panel, với Agent hãy chỉ vào tool trace.",
  },
];
