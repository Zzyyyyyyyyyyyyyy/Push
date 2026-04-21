import type { ReactNode } from "react";
import Link from "next/link";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div
      style={{
        minHeight: "100svh",
        background: "var(--surface-bright)",
        padding: "32px 24px",
      }}
    >
      <div
        style={{
          margin: "0 auto",
          maxWidth: "1280px",
        }}
      >
        <Link
          href="/"
          aria-label="Push"
          style={{
            alignItems: "center",
            color: "var(--dark)",
            display: "inline-flex",
            fontFamily: "var(--font-display)",
            fontSize: "24px",
            fontStyle: "italic",
            fontWeight: 900,
            gap: "8px",
            letterSpacing: "-0.04em",
            lineHeight: 1,
            marginBottom: "48px",
            textDecoration: "none",
            textTransform: "none",
          }}
        >
          <span>Push</span>
          <span
            aria-hidden="true"
            style={{
              background: "var(--primary)",
              display: "inline-block",
              height: "8px",
              width: "8px",
            }}
          />
        </Link>
      </div>

      <div
        style={{
          alignItems: "center",
          display: "flex",
          justifyContent: "center",
          minHeight: "calc(100svh - 112px)",
        }}
      >
        {children}
      </div>
    </div>
  );
}
