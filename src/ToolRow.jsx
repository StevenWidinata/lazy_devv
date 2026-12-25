import { Pin } from "lucide-react";
import BrandIcon from "./BrandIcon";

// One row for a tool: click to send/open, plus a pin toggle that sorts it first.
export default function ToolRow({
  tool,
  pinned,
  onPin,
  onSelect,
  actionLabel,
}) {
  return (
    <div className="group relative">
      <button
        type="button"
        className="tool-row"
        onClick={() => onSelect(tool)}
        aria-label={`${actionLabel} ${tool.name}`}
      >
        <BrandIcon tool={tool} />
        <span className="min-w-0 flex-1 truncate" translate="no">
          {tool.name}
        </span>
      </button>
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
    </div>
  );
}
