import { parseJsonEventStream, uiMessageChunkSchema } from "ai";

export async function readChatResponse(stream: ReadableStream<Uint8Array>, onText: (text: string) => void) {
  const reader = parseJsonEventStream({ stream, schema: uiMessageChunkSchema }).getReader();
  let hasText = false;
  let finished = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value.success) throw value.error;

      const part = value.value;
      if (part.type === "error") throw new Error(part.errorText);
      if (part.type === "abort") throw new Error("The response was interrupted");
      if (part.type === "text-delta") {
        hasText ||= Boolean(part.delta.trim());
        onText(part.delta);
      }
      if (part.type === "finish") {
        if (part.finishReason === "error") throw new Error("The response failed");
        finished = true;
      }
    }

    if (!finished || !hasText) throw new Error("The response ended without an answer");
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
