"use client";
import { useEffect, useState } from "react";
import { exitDemoMode } from "@/lib/demo";

export function DemoBanner() {
  const [role, setRole] = useState<"creator" | "merchant" | null>(null);

  useEffect(() => {
    const match = document.cookie.match(/push-demo-role=(creator|merchant)/);
    if (match) setRole(match[1] as "creator" | "merchant");
  }, []);

  if (!role) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: "var(--editorial-pink)",
        height: "40px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
      }}
      role="status"
    >
      <span
        style={{
          fontFamily: "var(--font-mono, 'CS Genio Mono', monospace)",
          fontSize: "14px",
          fontWeight: 500,
          letterSpacing: "0",
          textTransform: "uppercase",
          color: "var(--snow)",
        }}
      >
        Demo mode
        <span
          style={{
            fontWeight: 400,
            textTransform: "none",
            letterSpacing: "0",
            opacity: 0.75,
            marginLeft: "12px",
          }}
        >
          You&apos;re in demo mode. Data is not persisted.
        </span>
      </span>
      <button
        onClick={() => exitDemoMode()}
        style={{
          background: "transparent",
          border: "1px solid var(--snow)",
          borderRadius: "var(--r-sm)",
          color: "var(--snow)",
          fontFamily: "var(--font-mono, 'CS Genio Mono', monospace)",
          fontSize: "12px",
          fontWeight: 600,
          letterSpacing: "0.04em",
          textTransform: "uppercase",
          padding: "4px 12px",
          cursor: "pointer",
          transition: "transform 180ms var(--spring), background 180ms ease",
        }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.transform = "translate(1px, 1px)")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.transform = "none")
        }
      >
        Exit
      </button>
    </div>
  );
}
