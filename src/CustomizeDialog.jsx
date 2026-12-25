import { ChevronDown, ChevronUp } from "lucide-react";
import BrandIcon from "./BrandIcon";
import Dialog from "./Dialog";
import { modKey } from "./utils/keys";

function Row({
  tool,
  first,
  last,
  shown,
  isDefault,
  onToggle,
  onMove,
  onDefault,
}) {
  return (
    <li className="flex min-h-12 items-center gap-2 py-1">
      <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg px-2 transition-colors duration-150 ease-out hover:bg-raised">
        <input
          type="checkbox"
          checked={shown}
          onChange={() => onToggle(tool.id)}
          className="h-4 w-4 shrink-0 accent-[var(--accent)]"
        />
        <BrandIcon tool={tool} />
        <span
          className={`min-w-0 flex-1 truncate text-sm ${shown ? "text-fg" : "text-fg-3"}`}
          translate="no"
        >
          {tool.name}
        </span>
      </label>
      <label
        className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-xs text-fg-3 transition-colors duration-150 ease-out hover:bg-raised"
        title={`Make ${tool.name} the ${modKey}+Enter AI`}
      >
        <input
          type="radio"
          name="default-ai"
          checked={isDefault}
          onChange={() => onDefault(tool.id)}
          aria-label={`Make ${tool.name} the default`}
          className="h-4 w-4 accent-[var(--accent)]"
        />
        <span className={isDefault ? "text-accent-text" : "sr-only"}>
          Default
        </span>
      </label>
      <button
        type="button"
        className="btn btn-ghost icon-btn"
        aria-label={`Move ${tool.name} up`}
        disabled={first}
        onClick={() => onMove(tool.id, -1)}
      >
        <ChevronUp size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="btn btn-ghost icon-btn"
        aria-label={`Move ${tool.name} down`}
        disabled={last}
        onClick={() => onMove(tool.id, 1)}
      >
        <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </li>
  );
}

function Group({ title, tools, ...props }) {
  if (!tools.length) return null;
  return (
    <section className="mt-4 first:mt-0">
      <h3 className="px-2 text-sm font-medium">{title}</h3>
      <ul className="mt-1">
        {tools.map((tool, i) => (
          <Row
            key={tool.id}
            tool={tool}
            first={i === 0}
            last={i === tools.length - 1}
            shown={!props.hidden.includes(tool.id)}
            isDefault={props.defaultId === tool.id}
            onToggle={props.onToggle}
            onMove={props.onMove}
            onDefault={props.onDefault}
          />
        ))}
      </ul>
    </section>
  );
}

export default function CustomizeDialog({
  open,
  onClose,
  tools,
  hidden,
  defaultId,
  onToggle,
  onMove,
  onDefault,
  onReset,
}) {
  const shared = { hidden, defaultId, onToggle, onMove, onDefault };
  const shownCount = tools.filter((t) => !hidden.includes(t.id)).length;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Customize Send to"
      description={`Choose which AIs show and their order. The default one gets ${modKey}+Enter`}
    >
      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-4 sm:px-4">
        <Group
          title="Prompt filled in"
          tools={tools.filter((t) => t.promptUrl)}
          {...shared}
        />
        <Group
          title="Copy, then paste"
          tools={tools.filter((t) => !t.promptUrl)}
          {...shared}
        />
      </div>
      <footer className="flex items-center gap-3 border-t border-line p-4 sm:px-6">
        <span className="text-xs tabular-nums text-fg-3">
          {shownCount} of {tools.length} showing
        </span>
        <button
          type="button"
          className="btn btn-ghost ml-auto"
          onClick={onReset}
        >
          Reset
        </button>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Done
        </button>
      </footer>
    </Dialog>
  );
}
