# Báo cáo chatbot trong dự án CHATBOT

## 1. Giới thiệu tổng quan

Dự án `CHATBOT` là một website demo phục vụ mục đích học tập và thuyết trình, được xây dựng để minh họa **4 phương pháp triển khai chatbot khác nhau** trong cùng một hệ thống:

1. **Asking Chatbot** — chatbot hỏi đáp văn bản cơ bản.
2. **Voice Chatbot** — chatbot giọng nói dùng Azure Speech cho STT/TTS.
3. **RAG Chatbot** — chatbot truy xuất dữ liệu cục bộ trước khi trả lời.
4. **Agent Chatbot** — chatbot có khả năng chọn tool an toàn để xử lý tác vụ.

Mục tiêu của dự án không phải là xây dựng một hệ thống production phức tạp, mà là tạo ra một demo:

- dễ hiểu,
- dễ trình bày,
- dễ so sánh giữa các phương pháp,
- và đủ rõ để người xem nhận ra sự khác nhau giữa chatbot thường, chatbot có nguồn và chatbot có tool.

---

## 2. Công nghệ sử dụng

### Frontend
- **Next.js App Router**
- **React**
- **TypeScript**
- **Tailwind CSS v4**

### AI / LLM
- **Google Gemini** qua package `@google/genai`
- Model hiện tại: `gemini-2.5-flash`

### Voice
- **Azure Speech Service**
  - Speech-to-Text thông qua token tạm thời
  - Text-to-Speech thông qua server route
- Browser fallback bằng hook `useSpeech()` nếu cần

### Cấu hình môi trường
Các API key được giữ trong `.env.local`, không đưa xuống client:

```env
GEMINI_API_KEY=...
AZURE_SPEECH_KEY=...
AZURE_SPEECH_REGION=southeastasia
AZURE_SPEECH_VOICE=vi-VN-HoaiMyNeural
```

---

## 3. Kiến trúc tổng thể của dự án

### 3.1. Tổ chức thư mục chính

- `src/app` — các trang giao diện và API routes
- `src/components` — component giao diện dùng chung
- `src/lib` — logic chatbot, RAG, Agent, Azure Speech
- `src/data` — knowledge base cục bộ cho RAG
- `src/hooks` — hook hỗ trợ speech fallback ở browser

### 3.2. Luồng kiến trúc chung

Tất cả các mode chatbot đều đi theo nguyên tắc chung:

1. Người dùng thao tác trên giao diện.
2. Frontend gửi request đến API route nội bộ của Next.js.
3. API route xử lý logic cần thiết.
4. Server gọi Gemini hoặc Azure nếu cần.
5. Kết quả được trả về frontend để hiển thị.

Điểm quan trọng là:

- **LLM chỉ được gọi ở server-side**, giúp không lộ `GEMINI_API_KEY`.
- **Azure Speech key cũng chỉ nằm ở server-side**.
- Frontend chỉ nhận dữ liệu đã xử lý, không cầm key bí mật.

---

## 4. Giao diện và trải nghiệm người dùng

Dự án dùng một số component chung để giữ UI đồng nhất:

### `src/components/ChatShell.tsx`
Đây là khung giao diện chính của các page chatbot. Thành phần này chịu trách nhiệm:

- hiển thị tiêu đề mode,
- mô tả mode,
- khối giải thích “What makes this different”,
- vùng chat chính,
- side panel giải thích pipeline hoặc trace.

### `src/components/ChatInput.tsx`
Component nhập liệu dùng chung, hỗ trợ:

- textarea,
- Enter để gửi,
- Shift + Enter xuống dòng,
- prompt chips gợi ý nhanh.

### `src/components/ChatMessageList.tsx`
Hiển thị hội thoại theo từng bubble:

- phân biệt `user`, `assistant`, `tool`,
- loading state,
- hiển thị thêm **GenerationStats** như:
  - latency,
  - input tokens,
  - output tokens,
  - model.

Điều này giúp dự án không chỉ minh họa chatbot, mà còn minh họa cách quan sát hiệu năng sinh nội dung của mô hình.

---

## 5. Phương pháp 1: Asking Chatbot

### 5.1. Mục đích
Asking Chatbot là dạng chatbot đơn giản nhất, dùng để làm baseline cho cả dự án. Mode này chỉ minh họa luồng:

**câu hỏi → LLM → câu trả lời**

### 5.2. File liên quan
- `src/app/ask/page.tsx`
- `src/app/api/ask/route.ts`
- `src/lib/llm.ts`

### 5.3. Cách hoạt động

#### Frontend
Trong `src/app/ask/page.tsx`:

- lịch sử chat được giữ trong state `messages`,
- khi người dùng gửi câu hỏi, frontend gọi `fetch("/api/ask")`,
- request body chứa toàn bộ danh sách `messages`.

#### Backend
Trong `src/app/api/ask/route.ts`:

- server nhận `messages`,
- tìm message gần nhất có role `user`,
- kiểm tra dữ liệu đầu vào,
- gọi `generateAskAnswer(messages)` trong `src/lib/llm.ts`.

#### LLM layer
Trong `src/lib/llm.ts`:

- dữ liệu chat được convert sang định dạng mà Gemini cần,
- hệ thống dùng system prompt cho chatbot cơ bản,
- Gemini sinh phản hồi,
- server trả về:
  - `answer`
  - `stats`

### 5.4. Đặc điểm phương pháp

#### Ưu điểm
- đơn giản nhất,
- dễ giải thích,
- dễ triển khai,
- phù hợp để làm chatbot nền tảng.

#### Hạn chế
- không có nguồn tri thức cụ thể,
- không có truy xuất tài liệu,
- không có tool,
- model có thể trả lời theo kiến thức tổng quát thay vì bám dữ liệu nội bộ.

---

## 6. Phương pháp 2: Voice Chatbot

### 6.1. Mục đích
Voice Chatbot mở rộng chatbot cơ bản bằng cách thêm tương tác giọng nói, gồm:

1. **Speech-to-Text (STT)**
2. **LLM**
3. **Text-to-Speech (TTS)**

### 6.2. File liên quan
- `src/app/voice/page.tsx`
- `src/app/api/voice/token/route.ts`
- `src/app/api/voice/tts/route.ts`
- `src/lib/azure-speech.ts`
- `src/hooks/useSpeech.ts`
- `src/app/api/ask/route.ts`

### 6.3. Phương pháp sử dụng Azure Speech

Voice mode hiện dùng Azure theo hai phần tách biệt:

#### 6.3.1. Azure Speech-to-Text
Frontend không cầm trực tiếp Azure key.

Thay vào đó:

1. `src/app/voice/page.tsx` gọi `GET /api/voice/token`
2. `src/app/api/voice/token/route.ts` gọi `getAzureSpeechToken()`
3. `src/lib/azure-speech.ts` gửi request lên Azure để lấy **token tạm thời**
4. frontend dùng token đó để khởi tạo `SpeechRecognizer`
5. giọng nói được chuyển thành transcript ngay trên client bằng SDK Azure

Ưu điểm của cách này:
- key thật không bị lộ ở browser,
- tránh phải upload file audio thô lên server theo cách thủ công,
- dễ demo trực tiếp bằng micro.

#### 6.3.2. Azure Text-to-Speech
Khi đã có câu trả lời từ Gemini:

1. frontend gọi `POST /api/voice/tts`
2. route nhận `text`
3. `src/lib/azure-speech.ts` dùng Azure TTS REST API để tạo audio
4. server trả blob `audio/mpeg` về client
5. trình duyệt phát audio bằng `Audio()`

### 6.4. Browser fallback
Dự án vẫn giữ fallback speech ở browser qua `src/hooks/useSpeech.ts`.

Điều này có nghĩa là nếu Azure STT gặp lỗi hoặc người dùng không muốn bật Azure flow, hệ thống vẫn có thể:

- dùng speech recognition của browser nếu hỗ trợ,
- hoặc nhập văn bản bằng tay.

### 6.5. Luồng xử lý hoàn chỉnh

**Voice input**

1. Người dùng bấm Azure STT.
2. Browser lấy token Azure từ server.
3. Azure Speech SDK nhận giọng nói và tạo transcript.
4. Transcript được gửi đến `/api/ask`.
5. Gemini sinh câu trả lời.
6. Câu trả lời được gửi đến `/api/voice/tts`.
7. Azure trả lại audio.
8. Browser phát audio cho người dùng nghe.

### 6.6. Đặc điểm phương pháp

#### Ưu điểm
- trực quan,
- hấp dẫn khi demo,
- minh họa rõ pipeline voice assistant,
- cho thấy cách tích hợp dịch vụ AI ngoài LLM.

#### Hạn chế
- phụ thuộc micro và trình duyệt,
- phụ thuộc cấu hình Azure Speech,
- môi trường demo cần kết nối mạng ổn định.

---

## 7. Phương pháp 3: RAG Chatbot

### 7.1. Mục đích
RAG là viết tắt của **Retrieval Augmented Generation**.

Khác với chatbot thường chỉ hỏi mô hình trực tiếp, RAG thêm bước:

**truy xuất dữ liệu liên quan trước → đưa vào context → rồi mới sinh câu trả lời**

### 7.2. File liên quan
- `src/app/rag/page.tsx`
- `src/app/api/rag/route.ts`
- `src/lib/rag.ts`
- `src/data/knowledge-base.ts`
- `src/components/SourceList.tsx`
- `src/lib/llm.ts`

### 7.3. Nguồn dữ liệu
RAG trong dự án này không dùng vector database hay embedding. Thay vào đó, nó dùng **knowledge base cục bộ** trong `src/data/knowledge-base.ts`.

Dữ liệu gồm các chủ đề như:
- chatbot cơ bản,
- LLM,
- voice pipeline,
- RAG,
- Agent,
- mục tiêu dự án,
- cách thuyết trình demo.

### 7.4. Phương pháp retrieval đang sử dụng

Phần retrieval nằm ở `src/lib/rag.ts`.

#### Bước 1: Tokenize
Hàm `tokenize(text)`:
- chuyển chữ thường,
- bỏ dấu tiếng Việt bằng `normalize("NFD")`,
- loại ký tự đặc biệt,
- tách từ theo khoảng trắng,
- bỏ stop words.

Ví dụ:
- `RAG là gì?`
- sau xử lý có thể còn lại `rag`

#### Bước 2: Tính overlap
Hàm `getMatchedTerms(queryTokens, item)` kiểm tra token nào của câu hỏi xuất hiện trong tài liệu.

#### Bước 3: Tính điểm
Hàm `scoreItem(queryTokens, item)` trả về số lượng token trùng.

#### Bước 4: Chọn top source
Hàm `retrieveSources(query, limit = 3)`:
- tính score cho từng knowledge item,
- lọc ra item có score > 0,
- sắp xếp giảm dần,
- lấy tối đa 3 source,
- gắn thêm:
  - `matchedTerms`
  - `citation`

### 7.5. Đưa source vào prompt
Hàm `formatSourcesForPrompt(sources)` chuyển các nguồn đã lấy thành text dạng:

```text
[1] Tên nguồn
Matched terms: ...
Nội dung nguồn
```

Sau đó `src/app/api/rag/route.ts` gọi `generateRagAnswer(question, context)` trong `src/lib/llm.ts`.

### 7.6. Cách hiển thị cho người dùng
Frontend `src/app/rag/page.tsx` nhận về:
- `answer`
- `stats`
- `sources`
- `retrievalNote`

Phần side panel hiển thị:
- source title,
- score,
- matched terms,
- citation `[1]`, `[2]`, `[3]`.

Điều này giúp người xem hiểu rõ:
- tại sao source này được chọn,
- câu trả lời đang dựa trên phần nào của knowledge base.

### 7.7. Đặc điểm phương pháp

#### Ưu điểm
- minh họa rất rõ khái niệm RAG,
- có thể kiểm chứng nguồn,
- phù hợp cho bài thuyết trình về truy xuất tri thức.

#### Hạn chế
- retrieval hiện tại là **keyword overlap đơn giản**,
- chưa dùng embedding,
- chưa xử lý semantic search sâu,
- chất lượng phụ thuộc vào từ khóa trùng giữa câu hỏi và knowledge base.

### 7.8. Ý nghĩa học thuật
Trong bối cảnh học tập, cách làm này rất phù hợp vì:
- thuật toán retrieval đủ đơn giản để giải thích,
- không cần hạ tầng vector database,
- người nghe vẫn hiểu được cốt lõi của RAG.

---

## 8. Phương pháp 4: Agent Chatbot

### 8.1. Mục đích
Agent Chatbot minh họa sự khác nhau giữa:

- chatbot chỉ sinh văn bản,
- và chatbot có thể **ra quyết định dùng công cụ**.

Trong dự án này, Agent không phải autonomous agent phức tạp, mà là một **rule-based constrained agent demo**.

### 8.2. File liên quan
- `src/app/agent/page.tsx`
- `src/app/api/agent/route.ts`
- `src/lib/agent/tools.ts`
- `src/components/AgentStepList.tsx`
- `src/lib/llm.ts`

### 8.3. Phương pháp agent đang sử dụng

Agent hiện tại sử dụng **router theo luật đơn giản** trong `runDemoTool(question)`.

Nó không để LLM tự do gọi tool, mà hệ thống backend quyết định trước tool nào phù hợp. Đây là lựa chọn hợp lý cho demo vì:
- an toàn,
- dễ kiểm soát,
- dễ giải thích,
- không có side effect.

### 8.4. Các tool hiện có

#### 8.4.1. Calculator
- nhận diện biểu thức số học,
- dùng parser tự viết trong `evaluateExpression()` để tính toán,
- hỗ trợ `+`, `-`, `*`, `/`, ngoặc, số thập phân.

#### 8.4.2. Current Date Time
- lấy ngày giờ hiện tại bằng `new Date()`
- format theo locale `vi-VN`

#### 8.4.3. Study Plan Generator
- nhận số buổi học từ câu hỏi,
- tạo kế hoạch học demo theo số buổi,
- tối đa 6 buổi.

### 8.5. Luồng xử lý agent

Trong `src/app/api/agent/route.ts`:

1. nhận `question`
2. gọi `runDemoTool(question)`
3. nhận về:
   - `answerHint`
   - `steps`
4. dùng `formatAgentSteps(steps)` để biến tool trace thành text
5. gọi `generateAgentAnswer(question, toolTrace)`
6. trả về cho frontend:
   - `answer`
   - `stats`
   - `steps`
   - `executionNote`

### 8.6. Tool trace
Mỗi bước của agent có cấu trúc:

- `tool`
- `label`
- `reason`
- `input`
- `output`

Ví dụ:
- router chọn calculator vì phát hiện yêu cầu tính toán,
- calculator chạy biểu thức,
- kết quả được đưa lại cho LLM để diễn giải.

### 8.7. Điểm mạnh của cách làm
- giải thích rất rõ “vì sao agent chọn tool”,
- tool không có side effect,
- dễ kiểm tra,
- phù hợp để trình bày khái niệm agent cơ bản.

### 8.8. Hạn chế
- chưa phải agent tự do nhiều bước,
- chưa có planning phức tạp,
- chưa dùng tool gọi mạng hoặc truy xuất hệ thống ngoài,
- routing hiện tại vẫn là rule-based.

Tuy nhiên, đối với mục tiêu thuyết trình, đây lại là một lợi thế vì hệ thống dễ hiểu và dễ kiểm soát hơn.

---

## 9. Lớp LLM chung

### File liên quan
- `src/lib/llm.ts`

### Vai trò
Đây là lớp trung tâm để giao tiếp với Gemini cho cả 4 mode.

### Chức năng chính

#### `getClient()`
- kiểm tra `GEMINI_API_KEY`
- khởi tạo `GoogleGenAI`

#### `toGeminiContents(messages)`
- chuyển đổi message nội bộ sang định dạng Gemini

#### `createMessage(systemPrompt, contents, maxTokens)`
- gọi Gemini,
- đo thời gian phản hồi,
- lấy usage metadata,
- trả về:
  - `answer`
  - `stats`

### GenerationStats
Hệ thống hiện thu thập các chỉ số:
- `latencyMs`
- `inputTokens`
- `outputTokens`
- `model`

Việc này rất hữu ích trong báo cáo vì nó cho phép minh họa không chỉ “chatbot trả lời gì”, mà còn “chatbot trả lời với chi phí và thời gian như thế nào”.

---

## 10. So sánh 4 phương pháp chatbot trong dự án

| Mode | Phương pháp chính | Điểm khác biệt | Ưu điểm | Hạn chế |
|---|---|---|---|---|
| Asking | LLM trực tiếp | Không retrieval, không tool | Đơn giản, dễ hiểu | Không bám nguồn cụ thể |
| Voice | STT + LLM + TTS | Tương tác giọng nói | Trực quan, hấp dẫn | Phụ thuộc mic/browser/Azure |
| RAG | Retrieval + Generation | Trả lời dựa trên source cục bộ | Kiểm chứng được nguồn | Retrieval còn đơn giản |
| Agent | Tool selection + LLM explanation | Có thể dùng tool | Thể hiện logic xử lý tác vụ | Chưa phải agent phức tạp |

---

## 11. Cách sử dụng hệ thống

### 11.1. Chạy dự án

```bash
npm install
npm run dev
```

### 11.2. Các route giao diện
- `/` — dashboard tổng quan
- `/ask` — chatbot văn bản cơ bản
- `/voice` — voice chatbot
- `/rag` — RAG chatbot
- `/agent` — Agent chatbot

### 11.3. Gợi ý demo

#### Asking
Hỏi:
- `Chatbot là gì?`
- `Giải thích LLM trong 2 câu`

#### Voice
Thử:
- bấm Azure STT,
- nói một câu ngắn,
- gửi transcript,
- bấm đọc câu trả lời.

#### RAG
Hỏi:
- `RAG là gì?`
- `Khác nhau giữa chatbot thường và RAG là gì?`
- `Cách thuyết trình website demo này?`

#### Agent
Hỏi:
- `Tính 24 * 7`
- `Hôm nay ngày mấy?`
- `Lập kế hoạch học chatbot trong 4 buổi`

---

## 12. Đánh giá phương pháp triển khai

### 12.1. Tính phù hợp với mục tiêu học tập
Dự án sử dụng các phương pháp phù hợp với bài thuyết trình vì:

- mỗi mode đại diện cho một hướng tiếp cận chatbot khác nhau,
- cách cài đặt vừa đủ đơn giản để giải thích,
- vẫn giữ được yếu tố thực tế như server API, token, source retrieval, tool trace.

### 12.2. Tính an toàn
Hệ thống được thiết kế theo hướng an toàn:

- không đưa API key xuống frontend,
- Agent chỉ dùng tool không side effect,
- voice dùng token route cho STT,
- TTS được gọi qua server.

### 12.3. Tính mở rộng
Dự án có thể mở rộng trong tương lai theo các hướng:

- thay keyword overlap bằng embedding search,
- thêm vector database cho RAG,
- thêm tool mới cho Agent,
- thêm streaming response,
- thêm logging và analytics nâng cao.

---

## 13. Kết luận

Dự án `CHATBOT` là một mô hình demo rõ ràng và hiệu quả để so sánh nhiều phương pháp xây dựng chatbot trong cùng một hệ thống.

Điểm nổi bật của dự án là:

- có đủ 4 hướng tiếp cận khác nhau,
- giao diện tách biệt để dễ quan sát,
- giải thích được pipeline xử lý,
- có số liệu thống kê sinh nội dung,
- và dùng kiến trúc server-side phù hợp để bảo vệ API key.

Nếu xét trên góc độ học tập và trình bày, đây là một thiết kế hợp lý vì nó cân bằng được giữa:

- tính trực quan,
- tính kỹ thuật,
- tính an toàn,
- và khả năng giải thích.

Nói ngắn gọn, dự án không chỉ là một chatbot, mà là một **bộ minh họa 4 phương pháp xây dựng chatbot hiện đại**: cơ bản, voice, RAG và Agent.
