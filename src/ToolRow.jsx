import { Pin } from "lucide-react";
import BrandIcon from "./BrandIcon";
import { hasKeyboard } from "./utils/keys";

// One row for a tool: click to send/open. Apps get a pin toggle that sorts
// them first; AI rows show the number key that sends to them instead.
// With `pick` set (0 = not picked, n = place in the queue) the row is a
// toggle for choosing several AIs.
export default function ToolRow({
  tool,
  pinned,
  onPin,
  onSelect,
  actionLabel,
  shortcut,
  pick,
}) {
  const picking = pick !== undefined;
  const showKey = shortcut && hasKeyboard && !picking;
  return (
    <div className="group relative">
      <button
        type="button"
        className={`tool-row ${onPin || showKey || picking ? "" : "!pr-3"} ${
          pick ? "!border-accent" : ""
        }`}
        onClick={() => onSelect(tool)}
        aria-label={picking ? tool.name : `${actionLabel} ${tool.name}`}
        aria-pressed={picking ? pick > 0 : undefined}
        aria-keyshortcuts={showKey ? shortcut : undefined}
      >
        <BrandIcon tool={tool} />
        <span className="min-w-0 flex-1 truncate" translate="no">
          {tool.name}
        </span>
      </button>
      {showKey && (
        <kbd
          aria-hidden="true"
          className="keycap pointer-events-none absolute right-3 top-1/2 -translate-y-1/2"
        >
          {shortcut}
        </kbd>
      )}
      {picking && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute right-3 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-[5px] border text-[11px] font-medium tabular-nums ${
            pick
              ? "border-accent bg-accent text-accent-ink"
              : "border-line-strong text-transparent"
          }`}
        >
          {pick || ""}
        </span>
      )}
      {onPin && (
        <button
          type="button"
          onClick={() => onPin(tool.id)}
          aria-pressed={pinned}
          aria-label={pinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
          title={pinned ? "Unpin" : "Pin to top"}
          className={`absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg transition-[opacity,background-color,color] duration-150 ease-out hover:bg-raised-2 ${
            pinned
              ? "text-accent-text"
              : "text-fg-3 hover:text-fg [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:focus-visible:opacity-100 [@media(hover:hover)]:group-hover:opacity-100"
          }`}
        >
          <Pin
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className={pinned ? "fill-current" : ""}
          />
        </button>
      )}
    </div>
  );
}
