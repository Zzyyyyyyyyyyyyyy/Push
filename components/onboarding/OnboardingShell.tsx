"use client";

import { type ReactNode } from "react";

import { MarketingFooter, MarketingNav } from "@/components/marketing/MarketingChrome";

import { ProgressDots } from "./ProgressDots";
import "./onboarding.css";

interface OnboardingShellProps {
  role: "Creator" | "Merchant";
  totalSteps: number;
  currentStep: number;
  completedSteps: number;
  children: ReactNode;
  isComplete?: boolean;
  onDashboard?: () => void;
}

export function OnboardingShell({
  role,
  totalSteps,
  currentStep,
  completedSteps,
  children,
  isComplete = false,
  onDashboard,
}: OnboardingShellProps) {
  if (isComplete) {
    return (
      <div className="ob2-page">
        <MarketingNav activeHref="/onboarding" activeLabel="Onboarding" />

        <main className="ob2-celebrate-wrap">
          <section className="ob2-celebrate-panel candy-panel candy-panel--sky">
            <p className="eyebrow eyebrow--marketing">(YOU'RE LIVE)</p>
            <h1 className="ob2-celebrate-title">You&apos;re live.</h1>
            <p className="ob2-celebrate-copy">
              Your {role.toLowerCase()} profile is set up and ready. Every step is complete and the
              dashboard is next.
            </p>
            <div className="ob2-step-actions">
              <button className="btn-primary" onClick={onDashboard} type="button">
                Go to dashboard
              </button>
            </div>
          </section>
        </main>

        <MarketingFooter />
      </div>
    );
  }

  return (
    <div className="ob2-page">
      <MarketingNav activeHref="/onboarding" activeLabel="Onboarding" />

      <main className="ob2-main-shell">
        <div className="ob2-layout">
          <aside className="ob2-sidebar lg-surface--dark">
            <p className="eyebrow eyebrow--marketing ob2-sidebar__eyebrow">({role.toUpperCase()} SETUP)</p>
            <h1 className="ob2-sidebar__title">Seven steps to launch.</h1>
            <p className="ob2-sidebar__copy">
              Set up your profile, location, team, and QR flow in one pass.
            </p>

            <div className="ob2-sidebar__progress">
              <p className="ob2-sidebar__progress-label">
                {completedSteps} of {totalSteps} complete
              </p>
              <ProgressDots
                completed={completedSteps}
                current={currentStep}
                total={totalSteps}
              />
            </div>

            <div className="ob2-sidebar__display" aria-hidden="true">
              <span>{completedSteps}</span>
              <small>/{totalSteps}</small>
            </div>
          </aside>

          <section className="ob2-main">
            <div className="ob2-main__intro">
              <p className="eyebrow eyebrow--marketing">(CHECKLIST)</p>
              <h2>Every setup task, in order.</h2>
              <p>
                Open a step, complete it, or skip it for now. Your progress stays saved locally.
              </p>
            </div>

            <div className="ob2-steps">{children}</div>
          </section>
        </div>
      </main>

      <MarketingFooter />
    </div>
  );
}
