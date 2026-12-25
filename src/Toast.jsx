// Always-mounted live region so screen readers announce each new notice.
// raised: lift above the phone dock. raisedAll: lift on every screen size,
// for the queue bar, which shows on desktop too.
export default function Toast({ notice, raised, raisedAll, onDismiss }) {
  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-4 bottom-4 z-40 flex justify-center transition-transform duration-300 ease-out sm:inset-x-auto sm:bottom-6 sm:right-6 ${
        raisedAll
          ? "-translate-y-20"
          : raised
            ? "-translate-y-20 lg:translate-y-0"
            : ""
      }`}
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      {notice && (
        <div
          key={notice.id}
          role="status"
          className="pointer-events-auto flex min-h-11 max-w-md items-center gap-3 rounded-xl border border-line-strong bg-raised py-2 pl-4 pr-2 text-sm text-fg"
          style={{ boxShadow: "var(--shadow-float)" }}
        >
          <span className="min-w-0 flex-1">{notice.text}</span>
          {notice.action && (
            <button
              type="button"
              className="btn btn-ghost h-8 text-accent-text hover:text-accent-text"
              onClick={() => {
                notice.action.run();
                onDismiss();
              }}
            >
              {notice.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
