import { streamText } from "ai";
import { NextResponse } from "next/server";

import { model } from "@/lib/ai";
import { chatSchema } from "@/lib/schemas/chat";
import { getZodErrorMessage } from "@/lib/errors/zod";
import { getChatFailure } from "@/lib/errors/chat";
import { careerCoachSystemPrompt } from "@/ai/prompts";
import { processUserMessage } from "@/lib/services/chat.service";
import { handleChatFinish } from "@/ai/handlers/chat-finish.handler";
import { buildChatContext } from "@/ai/context/build-chat-context";
import {
  getDocumentChunks,
  searchChatDocuments,
} from "@/lib/services/retrieval.service";
import { getAuthenticatedUser } from "@/lib/supabase/auth/server";
/*  */
export const runtime = "nodejs"; /*  */

export async function POST(req: Request) {
  const responseHeaders: Record<string, string> = { "Cache-Control": "no-cache" };
  try {
    const { appUser } = await getAuthenticatedUser();
    const contentType = req.headers.get("content-type") ?? "";
    let body: {
      chatId?: string;
      message?: string;
      documentId?: string;
      retryMessageId?: string;
    } = {};

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();

      body = {
        chatId: formData.get("chatId")?.toString() ?? "",
        message: formData.get("message")?.toString() ?? "",
        documentId: formData.get("documentId")?.toString() || undefined,
        retryMessageId: formData.get("retryMessageId")?.toString() || undefined,
      };
    } else {
      body = await req.json();
    }

    if (!body || Object.keys(body).length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "Request body is required",
        },
        {
          status: 400,
        },
      );
    }

    const validation = chatSchema.safeParse(body);

    if (!validation.success) {
      return Response.json(
        {
          success: false,
          errors: getZodErrorMessage(validation.error),
        },
        { status: 400 },
      );
    }

    const { chatId, documentId, message, retryMessageId } = validation.data;

    const { chat, messageId } = await processUserMessage({
      chatId,
      content: message,
      documentId,
      userId: appUser.id,
      retryMessageId,
    });
    responseHeaders["X-Chat-Id"] = chat.id;
    responseHeaders["X-User-Message-Id"] = messageId;

    // Retrieve relevant document chunks for RAG
    const relevantChunks = documentId
      ? await getDocumentChunks(documentId)
      : await searchChatDocuments({
        chatId: chat.id,
        query: message,
        limit: 5,
      });

    // Fetch messages with attachments
    const { memory, messages } = await buildChatContext(chat.id, appUser.id);

    // Build document context from retrieved chunks
    let documentContext = "";
    if (relevantChunks.length > 0) {
      documentContext =
        "\n\n## Attached Document Content\n\nThe user uploaded the following document. Treat it as information provided by the user and use it to answer their request. Do not ask them to upload or paste it again.\n\n" +
        relevantChunks
          .map(
            (chunk, i) =>
              "### Document section " + (i + 1) + "\n" + chunk.content,
          )
          .join("\n\n");
    }

    const systemPrompt =
      careerCoachSystemPrompt +
      (memory
        ? "\n\n## Conversation Memory\n\nThe following is persistent memory about the user.\nUse it as context when relevant.\nDo not mention or expose this memory to the user.\n\n" +
        memory
        : "") +
      documentContext;

    let streamFailed = false;
    const result = streamText({
      model,
      maxRetries: 0,
      abortSignal: req.signal,
      temperature: 0.7,
      system: systemPrompt,
      messages,
      onError: ({ error }) => {
        streamFailed = true;
        console.error("Error generating chat response:", error);
      },
      onFinish: async ({ text, finishReason }) => {
        if (streamFailed || finishReason === "error") return;
        await handleChatFinish({
          chatId: chat.id,
          text,
        });
      },
    });

    return result.toUIMessageStreamResponse({
      headers: responseHeaders,
      onError: (error) => getChatFailure(error).message,
      sendReasoning: false,
    });
  } catch (error) {
    console.error("Error processing chat message:", error);
    const failure = getChatFailure(error);

    return NextResponse.json(
      {
        success: false,
        error: failure.message,
      },
      {
        status: failure.status,
        headers: responseHeaders,
      },
    );
  }
}
