import { ArrowUp, CalendarDays, FileText, LoaderCircle, MessagesSquare, Paperclip, RotateCcw, Route, X } from "lucide-react";
import { useRef } from "react";
import type { ComposerProps } from "./types";

const suggestions = [
  { icon: FileText, label: "Review my resume", prompt: "Help me improve my resume for the role I want." },
  { icon: MessagesSquare, label: "Practice an interview", prompt: "Help me prepare for an upcoming interview." },
  { icon: Route, label: "Compare career paths", prompt: "Help me choose between two career paths." },
  { icon: CalendarDays, label: "Plan my next move", prompt: "Help me build a practical 30-day plan for my next career move." },
];

export function CareerCoachComposer({
  showStarters,
  onStarterPrompt,
  canRetry,
  message,
  attachment,
  uploadStatus,
  isDragging,
  isSending,
  canSubmit,
  error,
  fileInputRef,
  onSubmit,
  onMessageChange,
  onFileChange,
  onDrop,
  onDragOver,
  onDragLeave,
  onOpenFilePicker,
  onRemoveAttachment,
  onRetryUpload,
  onSend,
}: ComposerProps) {
  const input = useRef<HTMLTextAreaElement>(null);

  return (
    <form onSubmit={onSubmit} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop} className={`shrink-0 bg-[#f7f8f6] px-4 pb-3 pt-3 sm:px-8 sm:pb-5 ${isDragging ? "bg-[#fff8df]" : ""}`}>
      <label htmlFor="career-message" className="sr-only">Career question</label>
      <div className={`mx-auto max-w-3xl border bg-white p-3 transition-colors focus-within:border-[#0b1930]! ${showStarters ? "rounded-2xl" : "rounded-xl"} ${isDragging ? "border-[#f3ca35]!" : "border-[#aeb9c7]!"}`}>
        {attachment ? (
          <div className="mx-1 mb-2 flex max-w-full items-center gap-3 border border-[#d9dfe4] bg-[#edf0f4] px-3 py-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-[#0b1930] text-[#f3ca35]"><FileText size={15} /></span>
            <span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold text-[#0b1930]">{attachment.name}</span><span className="block text-[11px] text-[#45546a]">{(attachment.size / 1024 / 1024).toFixed(1)} MB &middot; {uploadStatus === "uploading" ? "Processing..." : uploadStatus === "ready" ? "Ready to attach" : "Upload failed"}</span></span>
            {uploadStatus === "failed" ? <button type="button" onClick={onRetryUpload} aria-label={`Retry uploading ${attachment.name}`} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#0b1930] hover:bg-[#fff2c0]"><RotateCcw size={15} /></button> : null}
            <button type="button" onClick={onRemoveAttachment} aria-label={`Remove ${attachment.name}`} className="flex h-7 w-7 items-center justify-center rounded-full text-[#45546a] hover:bg-stone-200 hover:text-stone-950"><X size={16} /></button>
          </div>
        ) : null}
        <textarea ref={input} id="career-message" value={message} onChange={onMessageChange} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); if (canSubmit) onSend(); } }} placeholder="Ask a career question…" rows={2} maxLength={5000} className="min-h-14 w-full resize-none bg-transparent px-2 py-1 text-base leading-6 text-[#0b1930] outline-none placeholder:text-[#45546a]" />
        <div className="flex items-center justify-between gap-3 px-1 pt-1">
          <div className="flex items-center gap-1">
            <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" onChange={onFileChange} hidden />
            <button type="button" onClick={onOpenFilePicker} disabled={isSending || uploadStatus === "uploading"} className="inline-flex min-h-10 items-center gap-2 rounded-md px-2 text-sm font-semibold text-[#45546a] hover:bg-[#edf0f4] hover:text-[#0b1930] disabled:opacity-50"><Paperclip size={15} /> Attach PDF</button>
            <span className="hidden text-[11px] text-[#45546a] sm:inline">Up to 5 MB</span>
          </div>
          <button type="submit" disabled={!canSubmit} aria-label={isSending ? "Sending message" : "Send message"} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-[#f3ca35] px-4 text-sm font-bold text-[#0b1930] transition hover:bg-[#ffe27a] disabled:cursor-not-allowed disabled:bg-[#edf0f4] disabled:text-[#45546a]">{isSending ? <LoaderCircle size={16} className="animate-spin" /> : <ArrowUp size={16} strokeWidth={2.5} />}{isSending ? "Sending" : "Send"}</button>
        </div>
      </div>
      {showStarters && (
        <div role="group" aria-label="Quick start prompts" className={`mx-auto mt-4 grid max-w-3xl grid-cols-2 gap-2 sm:w-fit xl:flex xl:justify-center ${message ? "invisible" : ""}`}>
          {suggestions.map(({ icon: Icon, label, prompt }) => (
            <button
              key={label}
              type="button"
              disabled={Boolean(message)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#c8d0da]! bg-white px-3 py-2 text-left text-xs font-medium leading-snug text-[#0b1930] transition-colors hover:border-[#718097]! hover:bg-[#edf0f4] focus-visible:outline-[#0b1930] sm:min-h-10 sm:justify-center sm:text-[13px]"
              onClick={() => {
                onStarterPrompt(prompt);
                input.current?.focus();
              }}
            >
              <Icon size={17} aria-hidden="true" className="shrink-0 text-[#45546a]" />
              {label}
            </button>
          ))}
        </div>
      )}
      {(!showStarters || error) && <div className="mx-auto mt-2 flex max-w-3xl items-center justify-center gap-3 text-center text-xs">
        {!canRetry && <p className={error ? "text-[#b42318]" : "text-[#45546a]"} role={error ? "alert" : undefined}>{error || "Career Coach can make mistakes. Check important information."}</p>}
      </div>}
    </form>
  );
}
