import { prisma } from "@/lib/db/prisma";

import {
  createChat,
  deleteChat,
  findChatById,
  findRecentChats,
  setChatPinned,
} from "@/lib/db/repositories/chat.repository";

import {
  createMessage,
  findMessagesAfterMemory,
  findMessagesByChatId,
} from "@/lib/db/repositories/message.repository";
import { createAttachment } from "@/lib/db/repositories/document.repository";

type ProcessUserMessageInput = {
  chatId?: string;
  content: string;
  documentId?: string;
  retryMessageId?: string;
  userId: string;
};

type SaveAssistantMessageInput = {
  chatId: string;
  content: string;
};


export async function processUserMessage({
  chatId,
  content,
  documentId,
  userId,
  retryMessageId,
}: ProcessUserMessageInput) {
  if (retryMessageId && !chatId) throw new Error("Chat ID is required to retry a message");
  if (chatId) {
    const chat = await findChatById(chatId);

    if (!chat || chat.userId !== userId) {
      throw new Error("Chat not found");
    }

    if (retryMessageId) {
      const lastMessage = await prisma.message.findFirst({
        where: { chatId: chat.id },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        select: { id: true, role: true, content: true, attachments: { select: { documentId: true } } },
      });
      if (lastMessage?.id !== retryMessageId || lastMessage.role !== "user" || lastMessage.content !== content || (lastMessage.attachments[0]?.documentId ?? undefined) !== documentId) {
        throw new Error("Message is no longer available to retry");
      }
      return { chat, messageId: lastMessage.id };
    }

    const messageId = await prisma.$transaction(async (tx) => {
      const message = await createMessage(
        {
          chatId: chat.id,
          role: "user",
          content,
        },
        tx,
      );

      if (documentId) {
        await createAttachment(
          {
            messageId: message.id,
            documentId,
          },
          tx,
        );
      }
      return message.id;
    });

    return { chat, messageId };
  }

  return prisma.$transaction(async (tx) => {
    const chat = await createChat({ userId }, tx);

    const message = await createMessage(
      {
        chatId: chat.id,
        role: "user",
        content,
      },
      tx,
    );

    if (documentId) {
      await createAttachment(
        {
          messageId: message.id,
          documentId,
        },
        tx,
      );
    }

    return { chat, messageId: message.id };
  });
}


export async function saveAssistantMessage({
  chatId,
  content,
}: SaveAssistantMessageInput) {
  return createMessage({
    chatId,
    role: "assistant",
    content,
  });
}

export async function getChatHistory(chatId: string, userId: string) {
  const chat = await findChatById(chatId);
  if (!chat || chat.userId !== userId) throw new Error("Chat not found");
  const messages = await findMessagesByChatId(chatId);
  return messages;
}

export async function getRecentChats(userId: string, cursor?: string, limit = 20) {
  const chats = await findRecentChats({ cursor, limit, userId });
  const hasMore = chats.length > limit;
  const items = hasMore ? chats.slice(0, limit) : chats;

  return {
    chats: items.map((chat) => ({
      id: chat.id,
      title: chat.title || chat.messages[0]?.content || "New conversation",
      isPinned: chat.isPinned,
      updatedAt: chat.updatedAt,
    })),
    nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null,
  };
}

export async function pinChat(chatId: string, isPinned: boolean, userId: string) {
  return prisma.$transaction((tx) => setChatPinned(chatId, isPinned, userId, tx));
}

export async function removeChat(chatId: string, userId: string) {
  return deleteChat(chatId, userId);
}

export async function getChatById(chatId: string, userId: string) {
  const chat = await findChatById(chatId);
  return chat?.userId === userId ? chat : null;
}

export async function getMessagesAfterMemory(
  chatId: string,
  lastMemoryMessageId: string | null,
) {
  return findMessagesAfterMemory(
    chatId,
    lastMemoryMessageId,
  );
}
