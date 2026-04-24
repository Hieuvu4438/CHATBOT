# Student Chatbot Demo Lab

Website demo cho báo cáo sinh viên, gồm 4 chế độ chatbot tách riêng để dễ so sánh:

1. **Asking Chatbot** — hỏi đáp văn bản thông thường qua Claude.
2. **Voice Chatbot** — nhập bằng giọng nói, gọi LLM, rồi đọc câu trả lời bằng TTS của trình duyệt.
3. **RAG Chatbot** — truy xuất snippet từ knowledge base cục bộ và trả lời kèm nguồn.
4. **Agent Chatbot** — chọn tool demo an toàn như calculator, ngày giờ, hoặc kế hoạch học tập.

## Cài đặt

```bash
npm install
```

Tạo file `.env.local` ở thư mục gốc nếu muốn gọi Claude thật:

```bash
ANTHROPIC_API_KEY=your_api_key_here
```

Nếu chưa có API key, giao diện vẫn chạy được nhưng các API route sẽ trả thông báo cấu hình thiếu key.

## Lệnh phát triển

```bash
npm run dev
npm run lint
npm run build
npm run start
```

- `npm run dev`: chạy server phát triển.
- `npm run lint`: kiểm tra ESLint.
- `npm run build`: build production và kiểm tra TypeScript.
- `npm run start`: chạy bản production sau khi build.

## Luồng demo gợi ý

1. Mở trang chủ và giới thiệu 4 card chatbot.
2. Vào `/ask`, hỏi một câu bình thường để minh họa input → API route → Claude → output.
3. Vào `/voice`, thử typed fallback trước; nếu dùng Chrome/Edge, thử speech-to-text và nút đọc câu trả lời.
4. Vào `/rag`, hỏi “RAG là gì?” để thấy retrieved sources ở panel bên phải.
5. Vào `/agent`, thử “Tính 24 * 7”, “Hôm nay ngày mấy?”, hoặc “Lập kế hoạch học chatbot”.

## Ghi chú kỹ thuật

- Stack: Next.js App Router, TypeScript, Tailwind CSS v4, Anthropic TypeScript SDK.
- LLM chỉ được gọi từ server API routes trong `src/app/api/*/route.ts` để không lộ API key ở browser.
- Voice dùng Web Speech API và `speechSynthesis`, nên tính năng giọng nói phụ thuộc trình duyệt.
- RAG dùng keyword overlap đơn giản trong dữ liệu cục bộ để dễ giải thích khi thuyết trình.
- Agent dùng rule-based router và tool trace hiển thị rõ, không dùng tool có side effect.
