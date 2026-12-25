import { useState } from "react";
import { History, Search, Star, X } from "lucide-react";
import { filterPrompts } from "./utils/library";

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

function Row({ item, icon: Icon, meta, starred, onUse, onStar, onDelete }) {
  return (
    <li className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => onUse(item)}
        className="flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-2 text-left text-sm transition-colors duration-150 ease-out hover:bg-raised"
      >
        <Icon
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className="shrink-0 text-fg-3"
        />
        <span className="min-w-0 flex-1 truncate">{item.text}</span>
        <span className="hidden shrink-0 text-xs tabular-nums text-fg-3 sm:inline">
          {meta}
        </span>
      </button>
      {onStar && (
        <button
          type="button"
          aria-pressed={starred}
          aria-label={
            starred
              ? `Remove from saved: ${item.text.slice(0, 40)}`
              : `Save prompt: ${item.text.slice(0, 40)}`
          }
          title={starred ? "Saved" : "Save"}
          onClick={() => onStar(item)}
          className={`btn btn-ghost icon-btn ${starred ? "text-accent-text hover:text-accent-text" : ""}`}
        >
          <Star
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className={starred ? "fill-current" : ""}
          />
        </button>
      )}
      <button
        type="button"
        aria-label={`Delete prompt: ${item.text.slice(0, 40)}`}
        onClick={() => onDelete(item)}
        className="btn btn-ghost icon-btn"
      >
        <X size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </li>
  );
}

export default function PromptLibrary({
  history,
  saved,
  templates,
  isStarred,
  onUse,
  onStarRecent,
  onDeleteRecent,
  onDeleteSaved,
}) {
  const [tab, setTab] = useState("recent");
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const list = tab === "recent" ? history : saved;
  const matches = filterPrompts(list, query);
  const searching = Boolean(query.trim());
  const visible =
    showAll || searching ? matches : matches.slice(0, PREVIEW_COUNT);
  const templateTitle = (id) => templates.find((t) => t.id === id)?.title;

  const tabs = [
    { id: "recent", label: "Recent", count: history.length },
    { id: "saved", label: "Saved", count: saved.length },
  ];

  return (
    <section aria-labelledby="library-title" className="card p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="library-title" className="section-title mr-auto">
          Your prompts
        </h2>
        <div className="flex gap-1" role="group" aria-label="Which prompts">
          {tabs.map((t) => (
            <button
              type="button"
              key={t.id}
              aria-pressed={tab === t.id}
              onClick={() => {
                setTab(t.id);
                setShowAll(false);
              }}
              className="chip"
            >
              {t.label}
              <span className="tabular-nums text-fg-3">{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      {list.length > 0 && (
        <div className="relative mt-4">
          <label htmlFor="library-search" className="sr-only">
            Search {tab === "recent" ? "recent" : "saved"} prompts
          </label>
          <Search
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3"
          />
          <input
            id="library-search"
            name="library-search"
            type="search"
            value={query}
            autoComplete="off"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setQuery("")}
            placeholder={`Search ${tab === "recent" ? "recent" : "saved"} prompts…`}
            className="control h-10 w-full pl-9"
          />
        </div>
      )}

      {list.length === 0 ? (
        <p className="mt-3 text-sm text-fg-2">
          {tab === "recent"
            ? "Prompts you send show up here, so you can reuse them without retyping. The last 20 are kept"
            : "Star a recent prompt, or press Save under your prompt, to keep it here for good"}
        </p>
      ) : matches.length === 0 ? (
        <p className="mt-4 text-sm text-fg-2">
          No prompts match “{query.trim()}”
        </p>
      ) : (
        <>
          {searching && (
            <p
              className="mt-3 text-xs tabular-nums text-fg-3"
              aria-live="polite"
            >
              {matches.length} of {list.length}
            </p>
          )}
          <ul className="mt-3 grid grid-cols-1 gap-1">
            {visible.map((item) =>
              tab === "recent" ? (
                <Row
                  key={item.id}
                  item={item}
                  icon={History}
                  meta={when(item.createdAt)}
                  starred={isStarred(item)}
                  onUse={onUse}
                  onStar={onStarRecent}
                  onDelete={onDeleteRecent}
                />
              ) : (
                <Row
                  key={item.id}
                  item={item}
                  icon={Star}
                  meta={templateTitle(item.templateId) || when(item.createdAt)}
                  onUse={onUse}
                  onDelete={onDeleteSaved}
                />
              ),
            )}
          </ul>
          {!searching && matches.length > PREVIEW_COUNT && (
            <button
              type="button"
              className="btn btn-ghost mt-2"
              aria-expanded={showAll}
              onClick={() => setShowAll((open) => !open)}
            >
              {showAll ? "Show fewer" : `Show all ${matches.length}`}
            </button>
          )}
        </>
      )}
    </section>
  );
}
