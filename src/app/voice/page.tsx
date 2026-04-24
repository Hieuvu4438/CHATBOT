"use client";

import { useState } from "react";
import { ChatInput } from "@/components/ChatInput";
import { ChatShell } from "@/components/ChatShell";
import { useSpeech } from "@/hooks/useSpeech";
import type { ChatMessage } from "@/lib/types";

function createMessage(role: ChatMessage["role"], content: string): ChatMessage {
  return { id: crypto.randomUUID(), role, content };
}

export default function VoicePage() {
  const speech = useSpeech();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [ttsStatus, setTtsStatus] = useState("Idle");

  async function sendMessage(content: string) {
    const nextMessages = [...messages, createMessage("user", content)];
    setMessages(nextMessages);
    setIsLoading(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      setMessages((current) => [...current, createMessage("assistant", data.answer ?? data.error ?? "Có lỗi xảy ra.")]);
    } catch {
      setMessages((current) => [...current, createMessage("assistant", "Không thể kết nối tới API route.")]);
    } finally {
      setIsLoading(false);
    }
  }

  function sendTranscript() {
    const text = speech.transcript.trim();
    if (!text) return;
    void sendMessage(text);
    speech.resetTranscript();
  }

  function speakLastAnswer() {
    const latestAnswer = [...messages].reverse().find((message) => message.role === "assistant")?.content;
    if (!latestAnswer || typeof window === "undefined" || !("speechSynthesis" in window)) {
      setTtsStatus("Trình duyệt không hỗ trợ TTS hoặc chưa có câu trả lời.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(latestAnswer);
    utterance.lang = "vi-VN";
    utterance.onstart = () => setTtsStatus("Speaking");
    utterance.onend = () => setTtsStatus("Idle");
    utterance.onerror = () => setTtsStatus("TTS error");
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    window.speechSynthesis.cancel();
    setTtsStatus("Idle");
  }

  return (
    <ChatShell
      label="Speech to text + text to speech"
      title="Voice Chatbot"
      description="Chatbot giọng nói dùng khả năng của trình duyệt để chuyển lời nói thành văn bản, gửi văn bản tới Gemini, rồi đọc câu trả lời bằng text-to-speech."
      flow={["Ghi âm và lấy transcript", "Gửi transcript tới LLM", "Đọc câu trả lời"]}
      messages={messages}
      isLoading={isLoading}
      emptyText="Bấm Start listening rồi nói thử: 'Giải thích chatbot giọng nói hoạt động như thế nào'. Nếu trình duyệt không hỗ trợ, hãy nhập bằng ô bên dưới."
      sidePanel={
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-200">Voice pipeline</p>
          <div className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
            <p>STT: Web Speech API chuyển giọng nói thành transcript.</p>
            <p>LLM: transcript được gửi lại `/api/ask`.</p>
            <p>TTS: `speechSynthesis` đọc câu trả lời cuối cùng.</p>
          </div>
          <div className="mt-6 rounded-2xl bg-white/10 p-4 text-sm text-slate-200">
            Browser support: Chrome hoặc Edge thường hoạt động tốt nhất.
          </div>
        </div>
      }
    >
      <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-4">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={speech.start}
            disabled={!speech.isSupported || speech.isListening}
            className="rounded-2xl bg-emerald-600 px-4 py-2 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Start listening
          </button>
          <button
            type="button"
            onClick={speech.stop}
            disabled={!speech.isListening}
            className="rounded-2xl bg-slate-900 px-4 py-2 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Stop listening
          </button>
          <button
            type="button"
            onClick={sendTranscript}
            disabled={!speech.transcript.trim() || isLoading}
            className="rounded-2xl bg-blue-600 px-4 py-2 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Send transcript
          </button>
          <button type="button" onClick={speakLastAnswer} className="rounded-2xl bg-amber-500 px-4 py-2 font-bold text-white">
            Speak last answer
          </button>
          <button type="button" onClick={stopSpeaking} className="rounded-2xl bg-rose-500 px-4 py-2 font-bold text-white">
            Stop speaking
          </button>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">STT status</p>
            <p className="mt-2 font-semibold text-slate-800">{speech.isListening ? "Listening" : "Idle"}</p>
          </div>
          <div className="rounded-2xl bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">TTS status</p>
            <p className="mt-2 font-semibold text-slate-800">{ttsStatus}</p>
          </div>
          <div className="rounded-2xl bg-white p-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Support</p>
            <p className="mt-2 font-semibold text-slate-800">{speech.isSupported ? "Supported" : "Unsupported"}</p>
          </div>
        </div>
        <textarea
          value={speech.transcript}
          onChange={(event) => speech.setTranscript(event.target.value)}
          placeholder="Transcript sẽ hiện ở đây, hoặc bạn có thể gõ fallback..."
          rows={3}
          className="mt-4 w-full resize-none rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-slate-900 outline-none focus:border-emerald-400 focus:ring-4 focus:ring-emerald-100"
        />
        {(speech.error || !speech.isSupported) && (
          <p className="mt-3 text-sm font-medium text-rose-600">
            {speech.error || "Trình duyệt này chưa hỗ trợ SpeechRecognition. Dùng typed fallback để demo."}
          </p>
        )}
      </div>
      <ChatInput placeholder="Hoặc nhập prompt bằng bàn phím..." isLoading={isLoading} onSend={sendMessage} />
    </ChatShell>
  );
}
