"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { createClient } from "@/lib/supabase";

import "./login.css";

function getRedirectTarget(value: string | null): string {
  if (!value || !value.startsWith("/")) {
    return "/merchant/dashboard";
  }

  return value;
}

function formatAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("invalid login credentials") ||
    normalized.includes("invalid credentials")
  ) {
    return "INVALID EMAIL OR PASSWORD.";
  }

  if (normalized.includes("email not confirmed")) {
    return "EMAIL CONFIRMATION REQUIRED.";
  }

  return message.toUpperCase();
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [supabase] = useState(() => createClient());
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(formatAuthError(signInError.message));
      setIsSubmitting(false);
      return;
    }

    router.replace(getRedirectTarget(searchParams.get("redirectTo")));
    router.refresh();
  }

  return (
    <section className="auth-page auth-page--login">
      <div className="auth-card">
        <div className="auth-card__header">
          <p className="auth-card__eyebrow">Merchant Access</p>
          <h1 className="auth-card__title">Sign In</h1>
          <p className="auth-card__copy">
            ACCESS THE PUSH MERCHANT DASHBOARD WITH YOUR EMAIL AND PASSWORD.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span className="auth-field__label">Email</span>
            <input
              autoComplete="email"
              className="auth-field__input"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>

          <label className="auth-field">
            <span className="auth-field__label">Password</span>
            <input
              autoComplete="current-password"
              className="auth-field__input"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>

          {error ? (
            <p className="auth-error" role="alert">
              {error}
            </p>
          ) : null}

          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Signing In" : "Sign In"}
          </button>
        </form>

        <p className="auth-switch">
          DON&apos;T HAVE AN ACCOUNT?{" "}
          <Link className="auth-switch__link" href="/auth/signup">
            Sign up
          </Link>
        </p>
      </div>
    </section>
  );
}
