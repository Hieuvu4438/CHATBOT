"use client";

import { useEffect, useRef, useState } from "react";import { ChatShell } from "@/components/ChatShell";
import { useSpeech } from "@/hooks/useSpeech";
import type { ChatMessage, GenerationStats } from "@/lib/types";

type AzureSpeechModule = typeof import("microsoft-cognitiveservices-speech-sdk");
type AzureSpeechRecognizer = import("microsoft-cognitiveservices-speech-sdk").SpeechRecognizer;

const suggestions = [
  "Giải thích voice chatbot hoạt động như thế nào.",
  "Azure Speech khác browser speech ở điểm nào?",
  "Tóm tắt website demo này trong 3 ý ngắn.",
];

function createMessage(role: ChatMessage["role"], content: string, stats?: GenerationStats): ChatMessage {
  return { id: crypto.randomUUID(), role, content, stats };
}

export default function VoicePage() {
  const browserSpeech = useSpeech();
  const recognizerRef = useRef<AzureSpeechRecognizer | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const azureTranscriptRef = useRef("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isAzureListening, setIsAzureListening] = useState(false);
  const [sttStatus, setSttStatus] = useState("Idle");
  const [ttsStatus, setTtsStatus] = useState("Idle");
  const [voiceError, setVoiceError] = useState("");

  useEffect(() => {
    return () => {
      recognizerRef.current?.close();
      audioRef.current?.pause();

      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
    };
  }, []);

  async function sendMessage(content: string) {
    const text = content.trim();
    if (!text) return;

    const nextMessages = [...messages, createMessage("user", text)];
    setMessages(nextMessages);
    setDraft("");
    browserSpeech.resetTranscript();
    setIsLoading(true);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });
      const data = (await response.json()) as { answer?: string; error?: string; stats?: GenerationStats };
      setMessages((current) => [...current, createMessage("assistant", data.answer ?? data.error ?? "Có lỗi xảy ra.", data.stats)]);
    } catch {
      setMessages((current) => [...current, createMessage("assistant", "Không thể kết nối tới API route.")]);
    } finally {
      setIsLoading(false);
    }
  }

  function cleanupRecognizer(status = "Idle") {
    recognizerRef.current?.close();
    recognizerRef.current = null;
    setIsAzureListening(false);
    setSttStatus(status);
  }

  async function startAzureListening() {
    if (isAzureListening) return;

    setVoiceError("");
    setSttStatus("Connecting");
    azureTranscriptRef.current = "";

    try {
      const tokenResponse = await fetch("/api/voice/token", { cache: "no-store" });
      const tokenData = (await tokenResponse.json()) as { token?: string; region?: string; error?: string };

      if (!tokenResponse.ok || !tokenData.token || !tokenData.region) {
        throw new Error(tokenData.error || "Không lấy được Azure Speech token.");
      }

      const SpeechSDK: AzureSpeechModule = await import("microsoft-cognitiveservices-speech-sdk");
      const speechConfig = SpeechSDK.SpeechConfig.fromAuthorizationToken(tokenData.token, tokenData.region);
      speechConfig.speechRecognitionLanguage = "vi-VN";
      const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
      const recognizer = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);
      recognizerRef.current = recognizer;

      recognizer.recognizing = (_sender, event) => {
        const partial = event.result.text?.trim() ?? "";
        setDraft([azureTranscriptRef.current, partial].filter(Boolean).join(" ").trim());
      };

      recognizer.recognized = (_sender, event) => {
        if (event.result.reason !== SpeechSDK.ResultReason.RecognizedSpeech) return;
        const text = event.result.text?.trim();
        if (!text) return;
        azureTranscriptRef.current = [azureTranscriptRef.current, text].filter(Boolean).join(" ").trim();
        setDraft(azureTranscriptRef.current);
      };

      recognizer.canceled = (_sender, event) => {
        const message = event.errorDetails?.trim() || "Azure Speech đã dừng nhận giọng nói.";
        setVoiceError(message);
        cleanupRecognizer();
      };

      recognizer.sessionStopped = () => {
        cleanupRecognizer();
      };

      recognizer.startContinuousRecognitionAsync(
        () => {
          setIsAzureListening(true);
          setSttStatus("Listening");
        },
        (error) => {
          setVoiceError(error);
          cleanupRecognizer();
        },
      );
    } catch (error) {
      setVoiceError(error instanceof Error ? error.message : "Không thể khởi động Azure Speech-to-Text.");
      cleanupRecognizer();
    }
  }

  function stopAzureListening() {
    const recognizer = recognizerRef.current;
    if (!recognizer) return;

    setSttStatus("Stopping");
    recognizer.stopContinuousRecognitionAsync(
      () => cleanupRecognizer(),
      (error) => {
        setVoiceError(error);
        cleanupRecognizer();
      },
    );
  }

  function stopSpeaking() {
    audioRef.current?.pause();
    audioRef.current = null;

    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    setTtsStatus("Idle");
  }

  async function speakLastAnswer() {
    const latestAnswer = [...messages].reverse().find((message) => message.role === "assistant")?.content?.trim();
    if (!latestAnswer) {
      setVoiceError("Chưa có câu trả lời nào để đọc lại.");
      return;
    }

    setVoiceError("");
    stopSpeaking();
    setTtsStatus("Generating");

    try {
      const response = await fetch("/api/voice/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: latestAnswer }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error || "Không thể gọi Azure Text-to-Speech.");
      }

      const blob = await response.blob();
      const audioUrl = URL.createObjectURL(blob);
      audioUrlRef.current = audioUrl;
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onplay = () => setTtsStatus("Speaking");
      audio.onended = () => stopSpeaking();
      audio.onerror = () => {
        setVoiceError("Audio Azure TTS không phát được trong trình duyệt này.");
        stopSpeaking();
      };
      await audio.play();
    } catch (error) {
      setVoiceError(error instanceof Error ? error.message : "Không thể phát Azure Text-to-Speech.");
      stopSpeaking();
    }
  }

  function sendDraft() {
    const transcript = draft.trim() || browserSpeech.transcript.trim();
    if (!transcript) return;
    setVoiceError(browserSpeech.error || "");
    void sendMessage(transcript);
  }

  return (
    <ChatShell
      label="Azure speech to text + text to speech"
      title="Voice Chatbot"
      description="Mode này dùng Azure Speech cho STT/TTS để pipeline voice rõ hơn khi demo: nói vào micro, chuyển thành text, gửi tới LLM, rồi đọc câu trả lời bằng giọng nói tổng hợp."
      flow={["Lấy speech token an toàn", "Chuyển giọng nói thành transcript", "Đọc câu trả lời bằng Azure voice"]}
      messages={messages}
      isLoading={isLoading}
      emptyText="Bấm Azure STT rồi nói thử, hoặc dùng browser fallback hay gõ trực tiếp để demo voice pipeline."
      helper="Voice = chat bằng speech"
      sidePanel={
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-200">Voice pipeline</p>
          <div className="mt-5 space-y-4 text-sm leading-6 text-slate-300">
            <p>STT: browser lấy token từ `/api/voice/token` rồi dùng Azure Speech SDK để nhận giọng nói.</p>
            <p>LLM: transcript được gửi tới `/api/ask` như các mode text khác.</p>
            <p>TTS: server gọi `/api/voice/tts` để tạo audio và trả blob về browser phát lại.</p>
          </div>
          <div className="mt-5 rounded-[1.4rem] bg-white/8 p-4 text-sm leading-6 text-slate-200">
            Typed fallback vẫn hoạt động nếu Azure STT lỗi hoặc người dùng không muốn bật micro.
          </div>
        </div>
      }
    >
      <div className="rounded-[1.9rem] border border-white/10 bg-black/40 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.3)] backdrop-blur-xl">
        <div className="flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setDraft(suggestion)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-emerald-400 transition hover:bg-emerald-500/20"
            >
              {suggestion}
            </button>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={startAzureListening}
            disabled={isAzureListening}
            className="rounded-2xl bg-emerald-600 px-4 py-2 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 hover:bg-emerald-500 transition"
          >
            Start Azure STT
          </button>
          <button
            type="button"
            onClick={stopAzureListening}
            disabled={!isAzureListening}
            className="rounded-2xl bg-white/10 px-4 py-2 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 hover:bg-white/20 transition"
          >
            Stop Azure STT
          </button>
          <button
            type="button"
            onClick={browserSpeech.start}
            disabled={!browserSpeech.isSupported || browserSpeech.isListening}
            className="rounded-2xl border border-white/10 bg-black/40 px-4 py-2 font-bold text-slate-200 disabled:cursor-not-allowed disabled:bg-slate-900 disabled:text-slate-600 hover:bg-white/10 transition"
          >
            Browser fallback STT
          </button>
          <button
            type="button"
            onClick={browserSpeech.stop}
            disabled={!browserSpeech.isListening}
            className="rounded-2xl border border-white/10 bg-black/40 px-4 py-2 font-bold text-slate-200 disabled:cursor-not-allowed disabled:bg-slate-900 disabled:text-slate-600 hover:bg-white/10 transition"
          >
            Stop fallback
          </button>
          <button
            type="button"
            onClick={sendDraft}
            disabled={!draft.trim() || isLoading}
            className="rounded-2xl bg-blue-600 px-4 py-2 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 hover:bg-blue-500 transition"
          >
            Send transcript
          </button>
          <button type="button" onClick={speakLastAnswer} className="rounded-2xl bg-amber-500 px-4 py-2 font-bold text-white hover:bg-amber-400 transition">
            Speak last answer
          </button>
          <button type="button" onClick={stopSpeaking} className="rounded-2xl bg-rose-500 px-4 py-2 font-bold text-white hover:bg-rose-400 transition">
            Stop speaking
          </button>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="rounded-[1.4rem] border border-white/5 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">STT status</p>
            <p className="mt-2 font-semibold text-slate-200">{sttStatus}</p>
          </div>
          <div className="rounded-[1.4rem] border border-white/5 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">TTS status</p>
            <p className="mt-2 font-semibold text-slate-200">{ttsStatus}</p>
          </div>
          <div className="rounded-[1.4rem] border border-white/5 bg-white/5 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Fallback support</p>
            <p className="mt-2 font-semibold text-slate-200">{browserSpeech.isSupported ? "Browser STT available" : "Typed fallback only"}</p>
          </div>
        </div>

        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Transcript Azure STT hoặc browser fallback sẽ hiện ở đây. Bạn cũng có thể gõ trực tiếp để demo."
          rows={4}
          className="mt-4 w-full resize-none rounded-[1.4rem] border border-white/10 bg-white/5 px-4 py-3 text-white outline-none focus:border-emerald-500 focus:bg-white/10 focus:ring-4 focus:ring-emerald-500/20"
        />
        {(voiceError || !browserSpeech.isSupported) && (
          <p className="mt-3 text-sm font-medium text-rose-600">
            {voiceError || "Browser này không hỗ trợ SpeechRecognition fallback. Hãy dùng Azure STT hoặc nhập bằng bàn phím."}
          </p>
        )}
      </div>
    </ChatShell>
  );
}
