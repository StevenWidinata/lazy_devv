import { useState } from "react";
import { History, X } from "lucide-react";

const PREVIEW_COUNT = 5;
const relative = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
const dateFormat = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
});

function when(timestamp) {
  if (!timestamp) return "";
  const minutes = Math.round((timestamp - Date.now()) / 60000);
  if (minutes > -1) return "just now";
  if (minutes > -60) return relative.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relative.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (days > -7) return relative.format(days, "day");
  return dateFormat.format(timestamp);
}

export default function RecentPrompts({ history, onUse, onDelete }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? history : history.slice(0, PREVIEW_COUNT);

  return (
    <section aria-labelledby="recent-title" className="card p-4 sm:p-6">
      <h2 id="recent-title" className="section-title">
        Recent prompts
      </h2>
      {history.length ? (
        <>
          <p className="mt-1 text-sm text-fg-2">
            Pick one to put it back in the editor
          </p>
          <ul className="mt-4 grid grid-cols-1 gap-1">
            {visible.map((item) => (
              <li key={item.id} className="group flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onUse(item)}
                  className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 text-left text-sm transition-colors duration-150 ease-out hover:bg-raised"
                >
                  <History
                    size={16}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="shrink-0 text-fg-3"
                  />
                  <span className="min-w-0 flex-1 truncate">{item.text}</span>
                  <span className="shrink-0 text-xs tabular-nums text-fg-3">
                    {when(item.createdAt)}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Delete prompt: ${item.text.slice(0, 40)}`}
                  onClick={() => onDelete(item)}
                  className="btn btn-ghost icon-btn"
                >
                  <X size={16} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          {history.length > PREVIEW_COUNT && (
            <button
              type="button"
              className="btn btn-ghost mt-2"
              aria-expanded={showAll}
              onClick={() => setShowAll((open) => !open)}
            >
              {showAll ? "Show fewer" : `Show all ${history.length}`}
            </button>
          )}
        </>
      ) : (
        <p className="mt-1 text-sm text-fg-2">
          Prompts you send show up here, so you can reuse them without retyping.
        </p>
      )}
    </section>
  );
}
