import { Check, ChevronDown, ChevronUp, CircleAlert, Copy, Download, LoaderCircle, RotateCcw } from "lucide-react";
import { useState } from "react";
import { downloadDocument as downloadSupabaseDocument } from "@/lib/supabase/storage/browser";
import type { ReactNode } from "react";
import type { Message } from "./types";



function renderInlineMarkdown(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g;
  let lastIndex = 0;

  for (const match of text.matchAll(pattern)) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      parts.push(<strong key={`${token}-${match.index}`}>{token.slice(2, -2)}</strong>);
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
      if (linkMatch) {
        parts.push(<a key={`${token}-${match.index}`} href={linkMatch[2]} target="_blank" rel="noreferrer" className="font-medium text-[#0b1930] underline underline-offset-2">{linkMatch[1]}</a>);
      }
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
}

function MarkdownMessage({ content }: { content: string }) {
  return (
    <div className="space-y-3">
      {content.split(/\n{2,}/).map((block, blockIndex) => {
        const lines = block.split("\n");
        const trimmedBlock = block.trim();
        if (!trimmedBlock) return null;
        if (trimmedBlock.startsWith("```")) {
          const code = trimmedBlock.replace(/^```[a-zA-Z0-9_-]*\n?/, "").replace(/```$/, "");
          return <pre key={blockIndex} className="overflow-x-auto rounded-xl bg-[#0b1930] p-4 text-xs leading-5 text-[#f7f8f6]"><code>{code}</code></pre>;
        }
        if (lines.every((line) => /^\s*[-*]\s+/.test(line))) {
          return <ul key={blockIndex} className="list-disc space-y-1 pl-5">{lines.map((line, index) => <li key={index}>{renderInlineMarkdown(line.replace(/^\s*[-*]\s+/, ""))}</li>)}</ul>;
        }
        if (lines.every((line) => /^\s*\d+\.\s+/.test(line))) {
          return <ol key={blockIndex} className="list-decimal space-y-1 pl-5">{lines.map((line, index) => <li key={index}>{renderInlineMarkdown(line.replace(/^\s*\d+\.\s+/, ""))}</li>)}</ol>;
        }
        if (/^#{1,3}\s+/.test(trimmedBlock)) return <h3 key={blockIndex} className="text-base font-semibold text-[#0b1930]">{renderInlineMarkdown(trimmedBlock.replace(/^#{1,3}\s+/, ""))}</h3>;
        return <p key={blockIndex}>{lines.map((line, index) => <span key={index}>{index > 0 ? <br /> : null}{renderInlineMarkdown(line)}</span>)}</p>;
      })}
    </div>
  );
}

function DocumentDownloadButton({ document: attachmentDocument, isUser }: { document: NonNullable<Message["attachments"]>[number]["document"]; isUser: boolean }) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);

  async function downloadDocument() {
    if (isDownloading || !attachmentDocument.storagePath) return;

    setIsDownloading(true);
    setDownloadError(false);
    try {
      await downloadSupabaseDocument(attachmentDocument.storagePath, attachmentDocument.name);
    } catch {
      setDownloadError(true);
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <button type="button" onClick={() => void downloadDocument()} disabled={isDownloading || !attachmentDocument.storagePath} aria-busy={isDownloading} className={`mt-4 flex w-full max-w-sm cursor-pointer items-center gap-3 rounded-xl border border-[#c8d0da] bg-[#f7f8f6] px-3 py-2.5 text-left transition hover:border-[#718097] hover:bg-[#edf0f4] disabled:cursor-wait disabled:opacity-70 ${isUser ? "ml-auto" : ""}`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fff2c0] text-[#0b1930]">{isDownloading ? <LoaderCircle size={15} className="animate-spin" /> : <Download size={15} />}</span>
      <span className="min-w-0"><span className="block truncate text-xs font-semibold text-[#0b1930]">{attachmentDocument.name}</span><span className="block text-[.6875rem] text-[#45546a]">{isDownloading ? "Downloading..." : downloadError ? "Download failed, try again" : "Download PDF"}</span></span>
    </button>
  );
}

function CopyMessageButton({ content, isUser }: { content: string; isUser: boolean }) {
  const [isCopied, setIsCopied] = useState(false);
  const copyLabel = isUser ? "Copy message" : "Copy response";
  const copiedLabel = isUser ? "Message copied" : "Response copied";

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(content);
      setIsCopied(true);
      window.setTimeout(() => setIsCopied(false), 1600);
    } catch {
      setIsCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copyMessage()}
      title={isCopied ? copiedLabel : copyLabel}
      aria-label={isCopied ? copiedLabel : copyLabel}
      className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#45546a] transition-colors hover:bg-[#edf0f4] hover:text-[#0b1930] focus-visible:outline-[#0b1930]"
    >
      {isCopied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
    </button>
  );
}

function UserMessageContent({ content }: { content: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLong = content.length > 600 || content.split("\n").length > 8;
  const visibleContent = isExpanded || !isLong ? content : `${content.slice(0, 600).trimEnd()}...`;

  return (
    <>
      <p className="whitespace-pre-wrap">{visibleContent}</p>
      {isLong ? (
        <button
          type="button"
          onClick={() => setIsExpanded((expanded) => !expanded)}
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0b1930] hover:text-[#45546a]"
        >
          {isExpanded ? "Show less" : "Show more"}
          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      ) : null}
    </>
  );
}

type CareerCoachTranscriptProps = {
  messages: Message[];
  transcriptRef: React.RefObject<HTMLDivElement | null>;
  resendDisabled: boolean;
  onResendMessage: (message: Message) => void;
};

export function CareerCoachTranscript({ messages, transcriptRef, resendDisabled, onResendMessage }: CareerCoachTranscriptProps) {
  return (
    <div ref={transcriptRef} className="min-h-0 flex-1 overflow-y-auto" aria-label="Conversation transcript">
        <div className="mx-auto max-w-[52rem] px-4 py-5 sm:px-8">
          <div className="space-y-8">
            {messages.map((chatMessage, index) => {
              const isUser = chatMessage.role === "user";
              const requestMessage = isUser ? chatMessage : messages[index - 1]?.role === "user" ? messages[index - 1] : undefined;
              const retryLabel = isUser && index === messages.length - 2 && messages.at(-1)?.isError ? "Retry request" : "Resend request";

              return (
                <article key={chatMessage.id} className={`flex w-full gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
                  {!isUser ? (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center border-2 border-[#f3ca35] bg-[#0b1930] font-mono text-[10px] font-bold text-[#f3ca35]">CC</div>
                  ) : null}
                  <div className={`min-w-0 [overflow-wrap:anywhere] text-base leading-7 text-[#0b1930] ${isUser ? "max-w-[85%]" : "flex-1"}`}>
                    <p className={`mb-1 text-xs font-semibold text-[#45546a] ${isUser ? "text-right" : ""}`}>
                      {isUser ? "You" : "Career Coach"}
                    </p>
                    <div className={isUser ? "rounded-lg bg-[#e8edf4] px-4 py-3 text-[#0b1930]" : "px-1 py-1"}>
                      {isUser ? <UserMessageContent content={chatMessage.content} /> : chatMessage.isError ? <div role="alert" className="flex items-start gap-2 rounded-lg border border-[#e4b5ad]! bg-[#fff5f2] px-3 py-2.5 text-sm leading-6 text-[#922d20]"><CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" /><p>{chatMessage.content}</p></div> : chatMessage.content ? <MarkdownMessage content={chatMessage.content} /> : <p className="text-[#45546a]">Thinking<span className="animate-pulse">...</span></p>}
                      {chatMessage.attachments?.map(({ document }) => <DocumentDownloadButton key={document.id} document={document} isUser={isUser} />)}
                    </div>
                    {chatMessage.content && !chatMessage.isError ? <div className={`mt-1 flex ${isUser ? "justify-end" : "justify-start"}`}>
                      <CopyMessageButton content={chatMessage.content} isUser={isUser} />
                      {requestMessage && <button type="button" onClick={() => onResendMessage(requestMessage)} disabled={resendDisabled} title={retryLabel} aria-label={retryLabel} className="inline-flex h-10 w-10 items-center justify-center rounded-md text-[#45546a] transition-colors hover:bg-[#edf0f4] hover:text-[#0b1930] focus-visible:outline-[#0b1930] disabled:cursor-not-allowed disabled:opacity-50"><RotateCcw size={17} aria-hidden="true" /></button>}
                    </div> : null}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
    </div>
  );
}
