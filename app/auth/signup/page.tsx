"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase";

import "./signup.css";

type FieldErrors = {
  businessName?: string;
  confirmPassword?: string;
  email?: string;
  password?: string;
  general?: string;
};

function normalizeAuthError(message: string): FieldErrors {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("already registered") ||
    normalized.includes("user already registered") ||
    normalized.includes("already been registered")
  ) {
    return { email: "EMAIL ALREADY IN USE." };
  }

  if (
    normalized.includes("password should be at least") ||
    normalized.includes("weak password") ||
    normalized.includes("password is too short")
  ) {
    return { password: "PASSWORD TOO WEAK." };
  }

  return { general: message.toUpperCase() };
}

export default function SignupPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FieldErrors = {};

    if (!businessName.trim()) {
      nextErrors.businessName = "BUSINESS NAME REQUIRED.";
    }

    if (password !== confirmPassword) {
      nextErrors.confirmPassword = "PASSWORDS DO NOT MATCH.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    if (signUpError) {
      setErrors(normalizeAuthError(signUpError.message));
      setIsSubmitting(false);
      return;
    }

    if (!signUpData.session || !signUpData.user) {
      setErrors({
        general: "EMAIL CONFIRMATION REQUIRED BEFORE DASHBOARD ACCESS.",
      });
      setIsSubmitting(false);
      return;
    }

    const provisionResponse = await fetch("/api/auth/provision-tenant", {
      body: JSON.stringify({ business_name: businessName.trim() }),
      headers: {
        "Content-Type": "application/json",
      },
      method: "POST",
    });

    if (!provisionResponse.ok) {
      const payload = (await provisionResponse.json().catch(() => null)) as
        | { error?: string }
        | null;

      setErrors({
        general: (payload?.error ?? "FAILED TO PROVISION TENANT.").toUpperCase(),
      });
      setIsSubmitting(false);
      return;
    }

    const { error: refreshError } = await supabase.auth.refreshSession();

    if (refreshError) {
      setErrors({ general: refreshError.message.toUpperCase() });
      setIsSubmitting(false);
      return;
    }

    router.replace("/merchant/dashboard");
    router.refresh();
  }

  return (
    <section className="auth-page auth-page--signup">
      <div className="auth-card">
        <div className="auth-card__header">
          <p className="auth-card__eyebrow">Merchant Onboarding</p>
          <h1 className="auth-card__title">Sign Up</h1>
          <p className="auth-card__copy">
            CREATE YOUR PUSH MERCHANT ACCOUNT, PROVISION YOUR TENANT, AND ENTER
            THE DASHBOARD.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span className="auth-field__label">Business Name</span>
            <input
              autoComplete="organization"
              className="auth-field__input"
              name="business_name"
              onChange={(event) => setBusinessName(event.target.value)}
              required
              type="text"
              value={businessName}
            />
            {errors.businessName ? (
              <span className="auth-field__error">{errors.businessName}</span>
            ) : null}
          </label>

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
            {errors.email ? (
              <span className="auth-field__error">{errors.email}</span>
            ) : null}
          </label>

          <label className="auth-field">
            <span className="auth-field__label">Password</span>
            <input
              autoComplete="new-password"
              className="auth-field__input"
              name="password"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
            {errors.password ? (
              <span className="auth-field__error">{errors.password}</span>
            ) : null}
          </label>

          <label className="auth-field">
            <span className="auth-field__label">Confirm Password</span>
            <input
              autoComplete="new-password"
              className="auth-field__input"
              name="confirm_password"
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              type="password"
              value={confirmPassword}
            />
            {errors.confirmPassword ? (
              <span className="auth-field__error">{errors.confirmPassword}</span>
            ) : null}
          </label>

          {errors.general ? (
            <p className="auth-error" role="alert">
              {errors.general}
            </p>
          ) : null}

          <button className="auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Creating Account" : "Create Account"}
          </button>
        </form>

        <p className="auth-switch">
          ALREADY HAVE AN ACCOUNT?{" "}
          <Link className="auth-switch__link" href="/auth/login">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
