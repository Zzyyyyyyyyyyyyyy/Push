"use client";

import { useEffect, useRef } from "react";

export interface NavItem {
  key: string;
  label: string;
  icon: string;
  danger?: boolean;
}

interface SettingsShellProps {
  title: string;
  navItems: NavItem[];
  activeSection: string;
  onSectionChange: (key: string) => void;
  children: React.ReactNode;
}

export function SettingsShell({
  title,
  navItems,
  activeSection,
  onSectionChange,
  children,
}: SettingsShellProps) {
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    const activeEl = chipRefs.current[activeSection];
    if (activeEl && typeof activeEl.scrollIntoView === "function") {
      activeEl.scrollIntoView({
        inline: "center",
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [activeSection]);

  return (
    <div className="settings-shell">
      {/* Mobile chip row (visible ≤768px via CSS) */}
      <nav
        className="settings-chip-row"
        role="tablist"
        aria-label="Settings sections"
      >
        {navItems.map((item) => {
          const isActive = item.key === activeSection;
          return (
            <button
              key={item.key}
              ref={(el) => {
                chipRefs.current[item.key] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`settings-chip${isActive ? " settings-chip--active" : ""}${item.danger ? " settings-chip--danger" : ""}`}
              onClick={() => onSectionChange(item.key)}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Sidebar (desktop only — hidden ≤768px via CSS) */}
      <aside className="settings-sidebar">
        <div className="settings-sidebar__header">
          <span className="settings-sidebar__label">Settings</span>
          <span className="settings-sidebar__title">{title}</span>
        </div>
        <nav className="settings-sidebar__nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={`settings-nav-item${item.key === activeSection ? " settings-nav-item--active" : ""}${item.danger ? " settings-nav-item--danger" : ""}`}
              onClick={() => onSectionChange(item.key)}
            >
              <span className="settings-nav-item__icon">{item.icon}</span>
              <span className="settings-nav-item__label">{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main pane */}
      <main className="settings-pane">{children}</main>
    </div>
  );
}
