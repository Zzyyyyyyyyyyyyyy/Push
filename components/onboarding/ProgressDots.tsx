"use client";

interface ProgressDotsProps {
  completed: number;
  total: number;
  current: number;
}

export function ProgressDots({ completed, total, current }: ProgressDotsProps) {
  return (
    <div aria-label={`Step ${current} of ${total}`} className="ob2-progress" role="status">
      {Array.from({ length: total }, (_, index) => {
        const step = index + 1;
        const state =
          step <= completed
            ? "done"
            : step === current
              ? "current"
              : "pending";

        return <span className={`ob2-progress__dot ob2-progress__dot--${state}`} key={step} />;
      })}
    </div>
  );
}
