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
    <form onSubmit={submit} className="rounded-[1.75rem] border border-white/10 bg-black/40 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.3)] backdrop-blur-xl">
      {suggestions.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setValue(suggestion)}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-blue-500/50 hover:bg-blue-500/10 hover:text-blue-300"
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
          className="min-h-20 flex-1 resize-none rounded-[1.35rem] border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:bg-white/10 focus:ring-4 focus:ring-blue-500/20"
        />
        <button
          type="submit"
          disabled={isLoading || value.trim().length === 0}
          className="rounded-[1.35rem] bg-blue-600 px-6 py-3 font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500 lg:min-w-36"
        >
          {isLoading ? "Sending..." : buttonLabel}
        </button>
      </div>
      <p className="mt-3 px-1 text-xs text-slate-500">Enter để gửi, Shift + Enter để xuống dòng.</p>
    </form>
  );
}
