"use client";

import { useState } from "react";

interface ConnectButtonProps {
  name: string;
  initialConnected: boolean;
  variant?: "header" | "sidebar";
}

export default function ConnectButton({
  name,
  initialConnected,
  variant = "header",
}: ConnectButtonProps) {
  const [connected, setConnected] = useState(initialConnected);

  if (variant === "sidebar") {
    if (connected) {
      return (
        <div className="int-sidebar-actions">
          <button
            type="button"
            className="int-btn int-btn--danger-ghost"
            onClick={() => setConnected(false)}
          >
            Disconnect
          </button>
          <button type="button" className="int-btn int-btn--secondary">
            Reconfigure
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        className="int-btn int-btn--primary"
        onClick={() => setConnected(true)}
      >
        Connect {name}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={connected ? "int-btn int-btn--secondary" : "int-btn int-btn--primary"}
      onClick={() => setConnected((value) => !value)}
    >
      {connected ? "Connected" : `Connect ${name}`}
    </button>
  );
}
