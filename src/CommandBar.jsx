import { useMemo, useRef, useState } from "react";
import { Layers, Search, X } from "lucide-react";
import BrandIcon from "./BrandIcon";
import { searchCatalog } from "./utils/catalog";

export default function CommandBar({
  tools,
  recipes,
  onOpenTool,
  onOpenRecipe,
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const inputRef = useRef(null);
  const results = useMemo(
    () => searchCatalog(query, tools, recipes),
    [query, recipes, tools],
  );
  const expanded = open && Boolean(query.trim());

  function select(result) {
    if (!result) return;
    if (result.type === "app") onOpenTool(result.item);
    else onOpenRecipe(result.item);
    setQuery("");
    setOpen(false);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      if (query) setQuery("");
      else inputRef.current?.blur();
      return;
    }
    if (!results.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    }
    if (event.key === "Enter") {
      event.preventDefault();
      select(results[activeIndex]);
    }
  }

  return (
    <div
      className="relative w-full"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <label htmlFor="command-search" className="sr-only">
        Open an app or workspace pack
      </label>
      <Search
        size={16}
        strokeWidth={1.5}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-3"
      />
      <input
        ref={inputRef}
        id="command-search"
        name="command-search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActiveIndex(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        className="control h-10 w-full pl-9 pr-10"
        type="search"
        role="combobox"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="go"
        placeholder="Find an app or pack…"
        aria-expanded={expanded}
        aria-controls="command-results"
        aria-autocomplete="list"
        aria-activedescendant={
          expanded && results[activeIndex]
            ? `command-result-${activeIndex}`
            : undefined
        }
      />
      {query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setQuery("");
            inputRef.current?.focus();
          }}
          className="btn btn-ghost icon-btn absolute right-0.5 top-0.5 h-9"
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}
      {expanded && (
        <div
          id="command-results"
          role="listbox"
          aria-label="Matches"
          className="absolute inset-x-0 top-full z-20 mt-2 max-h-[min(24rem,60vh)] overflow-auto rounded-xl border border-line-strong bg-card p-1.5"
          style={{ boxShadow: "var(--shadow-float)" }}
        >
          {results.length ? (
            results.map((result, index) => (
              <button
                type="button"
                tabIndex={-1}
                id={`command-result-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                key={`${result.type}-${result.item.id}`}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => select(result)}
                className={`flex h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-sm ${
                  index === activeIndex ? "bg-raised" : ""
                }`}
              >
                {result.type === "app" ? (
                  <BrandIcon tool={result.item} />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-fg-2"
                  >
                    <Layers size={16} strokeWidth={1.5} />
                  </span>
                )}
                <span className="min-w-0 flex-1 truncate font-medium">
                  {result.item.title || result.item.name}
                </span>
                <span className="shrink-0 text-xs text-fg-3">
                  {result.type === "recipe" ? "Pack" : result.item.category}
                </span>
              </button>
            ))
          ) : (
            <p className="px-3 py-3 text-sm text-fg-2">
              Nothing matches “{query.trim()}”. Try an app name or a task like
              slides.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
