# Student Chatbot Demo Lab

Website demo cho báo cáo sinh viên, gồm 4 chế độ chatbot tách riêng để dễ so sánh:

1. **Asking Chatbot** — hỏi đáp văn bản thông thường qua Gemini.
2. **Voice Chatbot** — nhập bằng giọng nói qua Azure Speech, gọi LLM, rồi đọc câu trả lời bằng Azure TTS.
3. **RAG Chatbot** — truy xuất snippet từ knowledge base cục bộ và trả lời kèm nguồn.
4. **Agent Chatbot** — chọn tool demo an toàn như calculator, ngày giờ, hoặc kế hoạch học tập.

## Cài đặt

```bash
npm install
```

Tạo file `.env.local` ở thư mục gốc nếu muốn gọi Gemini và Azure Speech thật:

```bash
GEMINI_API_KEY=your_api_key_here
AZURE_SPEECH_KEY=your_azure_speech_key_here
AZURE_SPEECH_REGION=southeastasia
AZURE_SPEECH_VOICE=vi-VN-HoaiMyNeural
```

Nếu chưa có API key, giao diện vẫn chạy được nhưng các API route liên quan sẽ trả thông báo cấu hình thiếu key.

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
2. Vào `/ask`, hỏi một câu bình thường để minh họa input → API route → Gemini → output.
3. Vào `/voice`, thử Azure STT hoặc typed fallback, rồi bấm nút đọc câu trả lời để demo Azure TTS.
4. Vào `/rag`, hỏi “RAG là gì?” hoặc “Khác nhau giữa chatbot thường và RAG là gì?” để thấy retrieved sources và matched terms ở panel bên phải.
5. Vào `/agent`, thử “Tính 24 * 7”, “Hôm nay ngày mấy?”, hoặc “Lập kế hoạch học chatbot trong 4 buổi”.

## Ghi chú kỹ thuật

- Stack: Next.js App Router, TypeScript, Tailwind CSS v4, Google Gemini SDK.
- LLM chỉ được gọi từ server API routes trong `src/app/api/*/route.ts` để không lộ API key ở browser.
- Voice dùng Azure Speech token route cho STT và server route cho TTS, đồng thời vẫn giữ typed fallback và browser fallback khi cần.
- RAG dùng keyword overlap đơn giản trong dữ liệu cục bộ để dễ giải thích khi thuyết trình.
- Agent dùng rule-based router và tool trace hiển thị rõ, không dùng tool có side effect.
