"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase";
import "./redeem-terminal.css";

type RedeemTerminalLayoutProps = {
  children: ReactNode;
};

export default function RedeemTerminalLayout({
  children,
}: RedeemTerminalLayoutProps) {
  const router = useRouter();
  const [supabase] = useState(() => createClient());
  const [userEmail, setUserEmail] = useState("");
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    let isMounted = true;

    void supabase.auth.getUser().then(({ data }) => {
      if (isMounted) {
        setUserEmail(data.user?.email ?? "");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      setUserEmail(session?.user?.email ?? "");
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function handleSignOut() {
    setIsSigningOut(true);
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <div className="rt-shell">
      <header className="rt-topbar">
        <div className="rt-topbar-logo" aria-label="Push Redeem Terminal">
          Push
          <span className="rt-topbar-logo-dot" />
        </div>
        <div className="rt-topbar-email" aria-live="polite">
          {userEmail || "SIGNED IN"}
        </div>
        <button
          type="button"
          className="rt-signout"
          onClick={handleSignOut}
          disabled={isSigningOut}
        >
          {isSigningOut ? "SIGNING OUT" : "SIGN OUT"}
        </button>
      </header>

      <main className="rt-main">{children}</main>
    </div>
  );
}
