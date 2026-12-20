import { z } from "zod";

export type AuthMode = "sign-in" | "sign-up";

const emailEncoder = new TextEncoder();

const emailSchema = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(254, "Email addresses must be 254 characters or fewer.")
  .email("Enter a valid email address, like name@example.com.")
  .superRefine((email, context) => {
    // SMTP and DNS limits are measured in UTF-8 bytes, not JS characters.
    const atIndex = email.indexOf("@");
    if (atIndex <= 0 || atIndex !== email.lastIndexOf("@")) return;

    const localPart = email.slice(0, atIndex);
    const domainLabels = email.slice(atIndex + 1).split(".");
    const exceedsByteLimit =
      emailEncoder.encode(email).length > 254 ||
      emailEncoder.encode(localPart).length > 64 ||
      domainLabels.some((label) => emailEncoder.encode(label).length > 63);

    if (exceedsByteLimit) {
      context.addIssue({
        code: "custom",
        message: "Enter a valid email address, like name@example.com.",
      });
    }
  });

const signInPasswordSchema = z.string().min(1, "Enter your password.");

const strongPasswordPattern =
  /^(?=.*\p{Ll})(?=.*\p{Lu})(?=.*\p{N})(?=.*[^\p{L}\p{N}\s]).+$/u;

const signUpPasswordSchema = z
  .string()
  .min(8, "Use a password with at least 8 characters.")
  .regex(
    strongPasswordPattern,
    "Include an uppercase and lowercase letter, a number, and a symbol.",
  );

const baseAuthSchema = z.object({
  email: emailSchema,
  password: signInPasswordSchema,
  confirmPassword: z.string().optional(),
});

export type AuthFormValues = z.infer<typeof baseAuthSchema>;

export function createAuthSchema(mode: AuthMode) {
  const schema =
    mode === "sign-up"
      ? baseAuthSchema.extend({ password: signUpPasswordSchema })
      : baseAuthSchema;

  return schema.superRefine((values, context) => {
    if (mode !== "sign-up") return;

    if (!values.confirmPassword) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Confirm your password.",
      });
    } else if (values.confirmPassword !== values.password) {
      context.addIssue({
        code: "custom",
        path: ["confirmPassword"],
        message: "Passwords don't match. Enter the same password in both fields.",
      });
    }
  });
}
