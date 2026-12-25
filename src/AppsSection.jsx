import { useState } from "react";
import ToolRow from "./ToolRow";

const PREVIEW_COUNT = 10;

export default function AppsSection({ apps, pinned, onPin, onOpen }) {
  const [category, setCategory] = useState("All");
  const [showAll, setShowAll] = useState(false);
  const counts = apps.reduce((all, tool) => {
    all[tool.category] = (all[tool.category] || 0) + 1;
    return all;
  }, {});
  const categories = ["All", ...Object.keys(counts)];
  const filtered =
    category === "All" ? apps : apps.filter((t) => t.category === category);
  const collapsed = category === "All" && !showAll;
  const visible = collapsed ? filtered.slice(0, PREVIEW_COUNT) : filtered;

  return (
    <section aria-labelledby="apps-title" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="apps-title" className="section-title">
          Open an app
        </h2>
        <p className="text-sm text-fg-2">Opens the site in a new tab</p>
      </div>
      <div
        className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Filter apps by category"
      >
        {categories.map((name) => (
          <button
            type="button"
            key={name}
            aria-pressed={category === name}
            onClick={() => setCategory(name)}
            className="chip"
          >
            {name}
            <span className="tabular-nums text-fg-3">
              {name === "All" ? apps.length : counts[name]}
            </span>
          </button>
        ))}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {visible.map((tool) => (
          <li key={tool.id}>
            <ToolRow
              tool={tool}
              pinned={pinned.includes(tool.id)}
              onPin={onPin}
              onSelect={onOpen}
              actionLabel="Open"
            />
          </li>
        ))}
      </ul>
      {category === "All" && filtered.length > PREVIEW_COUNT && (
        <button
          type="button"
          className="btn btn-ghost mt-3"
          aria-expanded={showAll}
          onClick={() => setShowAll((open) => !open)}
        >
          {showAll ? "Show fewer" : `Show all ${filtered.length} apps`}
        </button>
      )}
    </section>
  );
}
