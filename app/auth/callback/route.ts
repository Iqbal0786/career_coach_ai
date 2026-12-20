import { createClient } from "@/lib/supabase/server";
import { getAuthenticatedUser } from "@/lib/supabase/auth/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextPath = url.searchParams.get("next") || "/chat";
  if (code) await (await createClient()).auth.exchangeCodeForSession(code);
  await getAuthenticatedUser();
  const destination = URL.canParse(nextPath, url.origin) ? new URL(nextPath, url.origin) : null;
  return NextResponse.redirect(
    destination?.origin === url.origin ? destination : new URL("/chat", url.origin),
  );
}