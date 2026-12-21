"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { PanelLeftOpen, Plus } from "lucide-react";
import Link from "next/link";
import { CareerCoachComposer } from "./chat/CareerCoachComposer";
import { CareerCoachSidebar } from "./chat/CareerCoachSidebar";
import { CareerCoachTranscript } from "./chat/CareerCoachTranscript";
import type { Attachment, Message, UploadStatus } from "./chat/types";
import { getChatFailure } from "@/lib/errors/chat";
import { readChatResponse } from "@/lib/chat/read-response";

type CareerCoachDashboardProps = {
  chatId?: string;
  history?: Message[];
  initialPrompt?: string;
};

type RequestOverrides = {
  chatId?: string;
  documentId?: string;
  retryMessageId?: string;
  coachMessageId?: number | string;
  sourceMessage?: Message;
};

type FailedRequest = RequestOverrides & {
  message: string;
  coachMessageId: number | string;
};

export function CareerCoachDashboard({ chatId, history, initialPrompt }: CareerCoachDashboardProps) {
  const [messages, setMessages] = useState<Message[]>(history ?? []);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [isDragging, setIsDragging] = useState(false);
  const [activeChatId, setActiveChatId] = useState(chatId);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const nextMessageId = useRef(2);
  const initialPromptSent = useRef(false);
  const failedRequestRef = useRef<FailedRequest | null>(null);
  const routeId = chatId ?? "new-chat";
  const mountedRouteId = useRef(routeId);

  useEffect(() => {
    if (mountedRouteId.current === routeId) return;

    mountedRouteId.current = routeId;
    setMessages(history ?? []);
    setMessage("");
    setError("");
    setAttachment(null);
    setUploadStatus("idle");
    setIsSending(false);
    setActiveChatId(chatId);
    nextMessageId.current = 2;
    initialPromptSent.current = false;
    failedRequestRef.current = null;
  }, [chatId, history, routeId]);

  useEffect(() => {
    transcriptRef.current?.scrollTo({
      top: transcriptRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  const canSubmit =
    (message.trim().length > 0 || attachment !== null) &&
    uploadStatus !== "uploading" &&
    uploadStatus !== "failed" &&
    !isSending;

  async function selectFile(file: File | undefined) {
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setAttachment(null);
      setUploadStatus("idle");
      setError("Please choose a PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setAttachment(null);
      setUploadStatus("idle");
      setError("PDF files must be 5 MB or smaller.");
      return;
    }

    setAttachment({ file, name: file.name, size: file.size });
    setUploadStatus("uploading");
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("chatId", activeChatId ?? "");

    try {
      const response = await fetch("/api/documents", { method: "POST", body: formData });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.error || "Failed to process PDF");
      }

      const result = await response.json();
      setAttachment((currentAttachment) => currentAttachment ? { ...currentAttachment, documentId: result.documentId, storagePath: result.storagePath, url: result.url } : currentAttachment);
      if (!activeChatId && result.chatId) {
        setActiveChatId(result.chatId);
        window.history.replaceState(null, "", `/chat/${result.chatId}`);
        window.dispatchEvent(new CustomEvent("career-chat-created", {
          detail: {
            id: result.chatId,
            title: file.name,
            isPinned: false,
            updatedAt: new Date().toISOString(),
          },
        }));
      }
      setUploadStatus("ready");
    } catch (caughtError) {
      console.error("Error uploading PDF:", caughtError);
      setUploadStatus("failed");
      setError(caughtError instanceof Error ? caughtError.message : "Failed to upload the PDF file.");
    }
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    void selectFile(event.target.files?.[0]);
    event.target.value = "";
  }

  function handleDrop(event: React.DragEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsDragging(false);
    void selectFile(event.dataTransfer.files[0]);
  }

  function retryUpload() {
    if (attachment) void selectFile(attachment.file);
  }

  const submitMessage = useCallback(async (nextMessage?: string, requestOverrides?: RequestOverrides) => {
    const requestedContent = (nextMessage ?? message).trim();
    const content = requestedContent || (attachment ? "Please review the attached file." : "");
    if (!content || isSending) return;

    const attachedFile = attachment;
    const requestChatId = requestOverrides?.chatId ?? activeChatId;
    const requestDocumentId = requestOverrides ? requestOverrides.documentId : attachedFile?.documentId;
    const coachMessageId = requestOverrides?.coachMessageId ?? nextMessageId.current + 1;
    let savedChatId = requestChatId;
    let savedMessageId = requestOverrides?.retryMessageId;

    if (requestOverrides?.coachMessageId !== undefined) {
      setMessages((currentMessages) => currentMessages.map((chatMessage) => chatMessage.id === coachMessageId ? { ...chatMessage, content: "", isError: false } : chatMessage));
    } else if (requestOverrides?.retryMessageId) {
      nextMessageId.current += 2;
      setMessages((currentMessages) => [...currentMessages, { id: coachMessageId, role: "assistant", content: "" }]);
    } else {
      const userMessage: Message = {
        id: nextMessageId.current,
        role: "user",
        content,
        attachments: requestOverrides?.sourceMessage ? requestOverrides.sourceMessage.attachments : attachedFile?.documentId ? [{ document: { id: attachedFile.documentId, name: attachedFile.name, storagePath: attachedFile.storagePath ?? "", mimeType: attachedFile.file.type, url: attachedFile.url } }] : undefined,
      };
      nextMessageId.current += 2;
      setMessages((currentMessages) => [...currentMessages, userMessage, { id: coachMessageId, role: "assistant", content: "" }]);
    }

    failedRequestRef.current = null;
    if (!requestOverrides) {
      setMessage("");
      setAttachment(null);
      setUploadStatus("idle");
    }
    setError("");
    setIsSending(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          ...(requestChatId && { chatId: requestChatId }),
          ...(requestDocumentId && { documentId: requestDocumentId }),
          ...(savedMessageId && { retryMessageId: savedMessageId }),
        }),
      });

      const responseChatId = response.headers.get("X-Chat-Id");
      savedChatId = responseChatId ?? savedChatId;
      savedMessageId = response.headers.get("X-User-Message-Id") ?? savedMessageId;
      if (!activeChatId && responseChatId) {
        setActiveChatId(responseChatId);
        window.history.replaceState(null, "", `/chat/${responseChatId}`);
        window.dispatchEvent(new CustomEvent("career-chat-created", {
          detail: {
            id: responseChatId,
            title: content,
            isPinned: false,
            updatedAt: new Date().toISOString(),
          },
        }));
      }
      if (!response.ok || !response.body) throw new Error(`${response.status} ${(await response.text()) || "Request failed"}`);

      await readChatResponse(response.body, (chunk) => {
        setMessages((currentMessages) => currentMessages.map((chatMessage) => chatMessage.id === coachMessageId ? { ...chatMessage, content: chatMessage.content + chunk } : chatMessage));
      });

      failedRequestRef.current = null;

    } catch (caughtError) {
      const friendlyError = getChatFailure(caughtError).message;
      failedRequestRef.current = { message: content, chatId: savedChatId, documentId: requestDocumentId, retryMessageId: savedMessageId, coachMessageId };
      setMessages((currentMessages) => currentMessages.map((chatMessage) => chatMessage.id === coachMessageId ? { ...chatMessage, content: friendlyError, isError: true } : chatMessage));
      setError(friendlyError);
    } finally {
      setIsSending(false);
    }
  }, [activeChatId, attachment, isSending, message]);

  function resendMessage(sourceMessage: Message) {
    if (isSending || uploadStatus === "uploading") return;
    const failedRequest = failedRequestRef.current;
    const lastMessage = messages.at(-1);
    if (failedRequest && lastMessage?.id === failedRequest.coachMessageId && messages.at(-2)?.id === sourceMessage.id) {
      void submitMessage(failedRequest.message, failedRequest);
      return;
    }

    const isUnansweredSavedMessage = lastMessage?.id === sourceMessage.id && typeof sourceMessage.id === "string";
    void submitMessage(sourceMessage.content, {
      chatId: activeChatId,
      documentId: sourceMessage.attachments?.[0]?.document.id,
      retryMessageId: isUnansweredSavedMessage ? sourceMessage.id as string : undefined,
      sourceMessage,
    });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage();
  }

  useEffect(() => {
    if (initialPrompt && !initialPromptSent.current && messages.length === 0) {
      initialPromptSent.current = true;
      void submitMessage(initialPrompt);
    }
  }, [initialPrompt, messages.length, submitMessage]);

  const isNew = messages.length === 0;

  return (
    <main className="[&_button:enabled]:cursor-pointer [&_:focus-visible]:outline-offset-2 flex h-dvh min-h-0 overflow-hidden bg-[#f7f8f6] text-[#0b1930] selection:bg-[#f3ca35] selection:text-[#0b1930]">
      <CareerCoachSidebar activeChatId={activeChatId} isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <section className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex min-h-16 shrink-0 items-center gap-3 px-4 sm:px-8">
          <button type="button" onClick={() => setIsSidebarOpen(true)} aria-label="Open conversations" aria-expanded={isSidebarOpen} className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-[#d9dfe4] hover:bg-[#edf0f4] lg:hidden"><PanelLeftOpen size={20} /></button>
          <h1 className={isNew ? "flex-1 text-sm font-semibold lg:sr-only" : "min-w-0 flex-1 truncate text-sm font-semibold"}>
            {isNew ? "Career Coach" : messages.find((item) => item.role === "user")?.content || "Conversation"}
          </h1>
          <Link href="/chat" className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md border border-[#aeb9c7] px-3 text-xs font-semibold hover:bg-[#edf0f4] lg:hidden"><Plus size={16} /> New chat</Link>
        </header>
        <div className={isNew ? "my-auto min-h-0 overflow-y-auto pb-12" : "flex min-h-0 flex-1 flex-col"}>
          {isNew ? (
            <h2 className="mx-auto max-w-3xl px-5 pb-4 pt-6 text-center text-3xl font-semibold tracking-[-0.04em] text-balance sm:text-4xl">
              What would you like to work on?
            </h2>
          ) : (
            <CareerCoachTranscript messages={messages} transcriptRef={transcriptRef} isSending={isSending} resendDisabled={isSending || uploadStatus === "uploading"} onResendMessage={resendMessage} />
          )}
          <CareerCoachComposer
            showStarters={isNew}
            onStarterPrompt={setMessage}
            canRetry={Boolean(error && messages.at(-1)?.isError)}
            message={message}
            attachment={attachment}
            uploadStatus={uploadStatus}
            isDragging={isDragging}
            isSending={isSending}
            canSubmit={canSubmit}
            error={error}
            fileInputRef={fileInputRef}
            onSubmit={handleSubmit}
            onMessageChange={(event) => setMessage(event.target.value)}
            onFileChange={handleFileChange}
            onDrop={handleDrop}
            onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onOpenFilePicker={() => fileInputRef.current?.click()}
            onRemoveAttachment={() => { setAttachment(null); setUploadStatus("idle"); setError(""); }}
            onRetryUpload={retryUpload}
            onSend={() => void submitMessage()}
          />
        </div>
      </section>
    </main>
  );
}
