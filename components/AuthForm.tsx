"use client";

import { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { createAuthSchema } from "@/lib/schemas/auth";
import type { AuthFormValues, AuthMode } from "@/lib/schemas/auth";
import { createClient } from "@/lib/supabase/client";

const defaultValues: AuthFormValues = {
  email: "",
  password: "",
  confirmPassword: "",
};

function getSafeNextPath(nextPath?: string) {
  try {
    const destination = new URL(nextPath || "/chat", window.location.origin);
    return destination.origin === window.location.origin
      ? `${destination.pathname}${destination.search}${destination.hash}`
      : "/chat";
  } catch {
    return "/chat";
  }
}

function getAuthErrorMessage(mode: AuthMode, providerMessage: string) {
  if (
    /failed to fetch|network|offline|timed? out|timeout|connection/i.test(
      providerMessage,
    )
  ) {
    return "We couldn't connect to Career Coach. Check your internet connection and try again.";
  }

  if (mode === "sign-in") {
    return "We couldn't sign you in with those details. Check your email and password, then try again.";
  }

  if (/already registered|already exists/i.test(providerMessage)) {
    return "An account with this email may already exist. Try signing in instead.";
  }

  return "We couldn't create your account. Check your details and try again.";
}

export function AuthForm({ nextPath }: { nextPath?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [authError, setAuthError] = useState("");
  const [notice, setNotice] = useState("");
  const schema = useMemo(() => createAuthSchema(mode), [mode]);
  const {
    clearErrors,
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
  } = useForm<AuthFormValues>({
    resolver: zodResolver(schema),
    defaultValues,
    mode: "onTouched",
    reValidateMode: "onChange",
    shouldUnregister: true,
  });

  async function onSubmit(values: AuthFormValues) {
    setAuthError("");
    setNotice("");

    let result;
    try {
      const supabase = createClient();
      result =
        mode === "sign-in"
          ? await supabase.auth.signInWithPassword({
              email: values.email,
              password: values.password,
            })
          : await supabase.auth.signUp({
              email: values.email,
              password: values.password,
              options: {
                emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(getSafeNextPath(nextPath))}`,
              },
            });
    } catch (error) {
      if (error instanceof TypeError) {
        setAuthError(
          "We couldn't connect to Career Coach. Check your internet connection and try again.",
        );
      } else if (error instanceof Error) {
        setAuthError(
          "We couldn't complete that request. Please try again.",
        );
      } else {
        throw error;
      }
      return;
    }

    if (result.error) {
      setAuthError(getAuthErrorMessage(mode, result.error.message));
      return;
    }

    if (mode === "sign-up" && !result.data.session) {
      setNotice(
        "New here? Check your email to confirm. Already have an account? Sign in.",
      );
      return;
    }

    router.push(getSafeNextPath(nextPath));
    router.refresh();
  }

  function toggleMode() {
    setMode((currentMode) =>
      currentMode === "sign-in" ? "sign-up" : "sign-in",
    );
    clearErrors();
    setAuthError("");
    setNotice("");
    setIsPasswordVisible(false);
    setIsConfirmationVisible(false);
  }

  return (
    <section aria-labelledby="auth-heading">
      <div className="mb-7">
        <h2
          id="auth-heading"
          className="min-h-10 text-2xl font-semibold leading-tight tracking-[-0.035em] sm:min-h-12 sm:text-3xl"
        >
          {mode === "sign-in" ? "Sign in" : "Create an account"}
        </h2>
        <p className="mt-3 min-h-12 text-sm leading-6 text-[#45546a]">
          {mode === "sign-in"
            ? "Continue with your email and password to return to saved conversations."
            : "Use your email and password to save your career-coaching conversations."}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} aria-busy={isSubmitting} noValidate>
        <div>
          <label
            htmlFor="auth-email"
            className="block text-sm font-semibold text-[#0b1930]"
          >
            Email address
          </label>
          <input
            id="auth-email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="name@example.com"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "auth-email-error" : undefined}
            {...register("email")}
            className="mt-2 h-12 w-full border border-[#718097] bg-white px-3 text-base text-[#0b1930] outline-none focus:border-[#0b1930] focus:ring-2 focus:ring-[#f3ca35]"
          />
          {errors.email && (
            <p
              id="auth-email-error"
              aria-live="polite"
              className="mt-1 text-sm leading-5 text-[#b42318]"
            >
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="mt-2">
          <label
            htmlFor="auth-password"
            className="block text-sm font-semibold text-[#0b1930]"
          >
            Password
          </label>
          <div className="relative mt-2">
            <input
              id="auth-password"
              type={isPasswordVisible ? "text" : "password"}
              autoComplete={
                mode === "sign-in" ? "current-password" : "new-password"
              }
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={
                [
                  mode === "sign-up" && "auth-password-hint",
                  errors.password && "auth-password-error",
                ]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
              {...register("password")}
              className="h-12 w-full border border-[#718097] bg-white px-3 pr-12 text-base text-[#0b1930] outline-none focus:border-[#0b1930] focus:ring-2 focus:ring-[#f3ca35]"
            />
            <button
              type="button"
              aria-label={isPasswordVisible ? "Hide password" : "Show password"}
              aria-pressed={isPasswordVisible}
              onClick={() => setIsPasswordVisible((visible) => !visible)}
              className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-[#45546a] hover:text-[#0b1930] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-0.1875rem] focus-visible:outline-[#0b1930]"
            >
              {isPasswordVisible ? (
                <EyeOff aria-hidden="true" size={18} />
              ) : (
                <Eye aria-hidden="true" size={18} />
              )}
            </button>
          </div>
          {mode === "sign-up" && (
            <p
              id="auth-password-hint"
              className="mt-1 text-xs leading-5 text-[#45546a]"
            >
              Use 8+ characters with uppercase and lowercase letters, a number,
              and a symbol.
            </p>
          )}
          {errors.password && (
            <p
              id="auth-password-error"
              aria-live="polite"
              className="mt-1 text-sm leading-5 text-[#b42318]"
            >
              {errors.password.message}
            </p>
          )}
        </div>

        {mode === "sign-up" && (
          <div className="mt-2">
            <label
              htmlFor="auth-confirm-password"
              className="block text-sm font-semibold text-[#0b1930]"
            >
              Confirm password
            </label>
            <div className="relative mt-2">
              <input
                id="auth-confirm-password"
                type={isConfirmationVisible ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Enter your password again"
                aria-invalid={Boolean(errors.confirmPassword)}
                aria-describedby={
                  errors.confirmPassword
                    ? "auth-confirm-password-error"
                    : undefined
                }
                {...register("confirmPassword")}
                className="h-12 w-full border border-[#718097] bg-white px-3 pr-12 text-base text-[#0b1930] outline-none focus:border-[#0b1930] focus:ring-2 focus:ring-[#f3ca35]"
              />
              <button
                type="button"
                aria-label={
                  isConfirmationVisible
                    ? "Hide confirmation password"
                    : "Show confirmation password"
                }
                aria-pressed={isConfirmationVisible}
                onClick={() =>
                  setIsConfirmationVisible((visible) => !visible)
                }
                className="absolute inset-y-0 right-0 inline-flex w-12 items-center justify-center text-[#45546a] hover:text-[#0b1930] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-0.1875rem] focus-visible:outline-[#0b1930]"
              >
                {isConfirmationVisible ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p
                id="auth-confirm-password-error"
                aria-live="polite"
                className="mt-1 text-sm leading-5 text-[#b42318]"
              >
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        )}

        {(authError || notice) && (
          <div className="mt-3 space-y-2">
            {authError && (
              <p role="alert" className="text-sm leading-5 text-[#b42318]">
                {authError}
              </p>
            )}
            {notice && (
              <p role="status" className="text-sm leading-5 text-[#155f4c]">
                {notice}
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-4 inline-flex min-h-12 w-full items-center justify-center bg-[#f3ca35] px-5 text-sm font-bold text-[#0b1930] hover:bg-[#ffe27a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0b1930] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? mode === "sign-in"
              ? "Signing in..."
              : "Creating account..."
            : mode === "sign-in"
              ? "Sign in"
              : "Create account"}
        </button>

        <button
          type="button"
          onClick={toggleMode}
          className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-[#0b1930] underline decoration-[#48c4a0] underline-offset-4 hover:text-[#155f4c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b1930]"
        >
          {mode === "sign-in"
            ? "New to Career Coach? Create an account"
            : "Already have an account? Sign in"}
        </button>
      </form>
    </section>
  );
}
