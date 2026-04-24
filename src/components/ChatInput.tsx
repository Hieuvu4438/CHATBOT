import { FormEvent, KeyboardEvent, useState } from "react";

type ChatInputProps = {
  placeholder: string;
  isLoading?: boolean;
  onSend: (message: string) => void;
  initialValue?: string;
  buttonLabel?: string;
};

export function ChatInput({
  placeholder,
  isLoading = false,
  onSend,
  initialValue = "",
  buttonLabel = "Send",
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
    <form onSubmit={submit} className="rounded-3xl border border-slate-200 bg-white p-3 shadow-lg">
      <div className="flex flex-col gap-3 sm:flex-row">
        <textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={2}
          className="min-h-16 flex-1 resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
        />
        <button
          type="submit"
          disabled={isLoading || value.trim().length === 0}
          className="rounded-2xl bg-slate-950 px-6 py-3 font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {isLoading ? "Sending..." : buttonLabel}
        </button>
      </div>
      <p className="mt-2 px-2 text-xs text-slate-400">Enter để gửi, Shift + Enter để xuống dòng.</p>
    </form>
  );
}
