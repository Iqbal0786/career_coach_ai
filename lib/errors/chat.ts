type ChatFailure = {
  status: number;
  message: string;
};

export function getChatFailure(error: unknown): ChatFailure {
  const details = error instanceof Error ? error.message : String(error);
  const providerError = error && typeof error === "object" && "lastError" in error
    ? error.lastError
    : error;
  const status = providerError && typeof providerError === "object" && "statusCode" in providerError
    ? providerError.statusCode
    : undefined;

  if (/daily|per[\s_-]*day|requestsperday/i.test(details) && /quota|limit|exhausted/i.test(details)) {
    return { status: 429, message: "The AI service has reached its daily usage limit. Please try again after the quota resets." };
  }
  if (/quota|resource[\s_-]*exhausted|usage limit/i.test(details)) {
    return { status: 429, message: "The AI service has reached its usage limit. Please try again later." };
  }
  if (status === 429 || /429|rate limit|too many requests|temporarily busy|retry in/i.test(details)) {
    return { status: 429, message: "The AI service is temporarily busy. Please try again in a moment." };
  }
  return { status: 500, message: "The coach could not complete that response. Please try again." };
}
