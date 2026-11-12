import type { Metadata } from "next";
import { ForgotPasswordFlow } from "@/features/auth/password-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 md:py-16">
      <h1 className="text-4xl md:text-5xl">Forgot your password?</h1>
      <p className="mt-3 mb-8 text-ink-soft">
        Enter your email. We will send you a code, and you can choose a new password.
      </p>
      <ForgotPasswordFlow />
    </div>
  );
}
