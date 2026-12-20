import { google } from "@ai-sdk/google";
import { embed, embedMany } from "ai";

const embeddingModel = google.embedding(
  process.env.GOOGLE_EMBEDDING_MODEL?.trim() || "gemini-embedding-001",
);
const EMBEDDING_DIMENSIONS = 3072;

export async function generateEmbedding(text: string) {
  const { embedding } = await embed({
    model: embeddingModel,
    maxRetries: 0,
    value: text,
    providerOptions: {
      google: {
        outputDimensionality: EMBEDDING_DIMENSIONS,
      },
    },
  });

  return embedding;
}

export async function generateEmbeddings(texts: string[]) {
  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: texts,
    providerOptions: {
      google: {
        outputDimensionality: EMBEDDING_DIMENSIONS,
      },
    },
  });

  return embeddings;
}
