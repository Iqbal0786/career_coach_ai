import { google } from "@ai-sdk/google";

export const model = google(process.env.GOOGLE_TEXT_MODEL?.trim() || "gemini-3.1-flash-lite");
