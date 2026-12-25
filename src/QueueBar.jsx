import { useEffect, useRef } from "react";
import BrandIcon from "./BrandIcon";

// Browsers allow one new tab per click, so the rest of a multi-send waits
// here, one click (or Enter) per AI.
export default function QueueBar({ queue, onNext, onStop }) {
  const nextRef = useRef(null);
  const next = queue?.tools[queue.index];

  // Keep focus on the next button, so Enter steps through the list.
  useEffect(() => {
    if (next) nextRef.current?.focus({ preventScroll: true });
  }, [next]);

  if (!next) return null;
  const last = queue.tools[queue.index - 1];
  return (
    <div
      role="region"
      aria-label="Sending to several AIs"
      className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-lg sm:bottom-6"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      <div
        className="flex items-center gap-3 rounded-2xl border border-line-strong bg-raised p-3"
        style={{ boxShadow: "var(--shadow-float)" }}
      >
        <BrandIcon tool={next} />
        <div className="min-w-0 flex-1" aria-live="polite">
          <p className="truncate text-sm">
            Next: <span translate="no">{next.name}</span>
          </p>
          <p className="truncate text-xs tabular-nums text-fg-3">
            {queue.index + 1} of {queue.tools.length}, sent to{" "}
            <span translate="no">{last.name}</span>
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={onStop}>
          Stop
        </button>
        <button
          ref={nextRef}
          type="button"
          className="btn btn-primary"
          onClick={onNext}
        >
          Open {next.name}
        </button>
      </div>
    </div>
  );
}
