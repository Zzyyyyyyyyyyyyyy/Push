import type { ReactNode } from "react";

import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div
      style={{
        background: "var(--surface)",
        color: "var(--ink-3)",
        display: "flex",
        flexDirection: "column",
        minHeight: "100svh",
      }}
    >
      <MarketingNav activeHref="/auth/login" activeLabel="Account" />

      <main
        style={{
          alignItems: "center",
          display: "flex",
          flex: 1,
          justifyContent: "center",
          padding: "56px 24px",
        }}
      >
        {children}
      </main>

      <MarketingFooter />
    </div>
  );
}
