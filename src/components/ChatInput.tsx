import { FormEvent, KeyboardEvent, useState } from "react";

type ChatInputProps = {
  placeholder: string;
  isLoading?: boolean;
  onSend: (message: string) => void;
  initialValue?: string;
  buttonLabel?: string;
  suggestions?: string[];
};

export function ChatInput({
  placeholder,
  isLoading = false,
  onSend,
  initialValue = "",
  buttonLabel = "Send",
  suggestions = [],
}: ChatInputProps) {
  const [value, setValue] = useState(initialValue);

  function submit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const text = value.trim();
    if (!text || isLoading) return;
    onSend(text);
    setValue("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <form onSubmit={submit} className="rounded-[1.75rem] border border-white/80 bg-white/90 p-4 shadow-[0_24px_80px_rgba(15,23,42,0.10)] backdrop-blur">
      {suggestions.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setValue(suggestion)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-col gap-3 lg:flex-row">
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={2}
          className="min-h-20 flex-1 resize-none rounded-[1.35rem] border border-slate-200 bg-slate-50/80 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={isLoading || value.trim().length === 0}
          className="rounded-[1.35rem] bg-slate-950 px-6 py-3 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 lg:min-w-36"
        >
          {isLoading ? "Sending..." : buttonLabel}
        </button>
      </div>
      <p className="mt-3 px-1 text-xs text-slate-400">Enter để gửi, Shift + Enter để xuống dòng.</p>
    </form>
  );
}
