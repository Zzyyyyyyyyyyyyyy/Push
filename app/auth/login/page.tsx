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
      <div className="ticket-panel auth-ticket">
        <span className="ticket-panel__grommet ticket-panel__grommet--tl" />
        <span className="ticket-panel__grommet ticket-panel__grommet--tr" />
        <span className="ticket-panel__grommet ticket-panel__grommet--bl" />
        <span className="ticket-panel__grommet ticket-panel__grommet--br" />

        <div className="auth-ticket__header">
          <p className="eyebrow eyebrow--marketing auth-ticket__eyebrow">(WELCOME BACK)</p>
          <h1 className="ticket-panel__title">Welcome back</h1>
          <p className="ticket-panel__body auth-ticket__copy">
            Sign in with the email and password tied to your Push merchant account.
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

          <div className="ticket-panel__cta auth-ticket__cta">
            <button className="btn-ink" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Signing In" : "Sign In"}
            </button>
          </div>
        </form>
      </div>

      <div className="auth-switch">
        <Link className="btn-ghost" href="/auth/signup">
          Don&apos;t have an account? Sign up
        </Link>
      </div>
    </section>
  );
}
