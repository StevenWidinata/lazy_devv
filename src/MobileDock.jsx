import { ChevronDown, Copy } from "lucide-react";
import BrandIcon from "./BrandIcon";

// Phone-only bar: once a prompt exists and the send list is off screen,
// the top tools stay one tap away.
export default function MobileDock({ visible, tools, onSend, onCopy, onMore }) {
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card px-4 pt-3 transition-transform duration-300 ease-out lg:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-full"
      }`}
      style={{ paddingBottom: "calc(12px + env(safe-area-inset-bottom))" }}
      inert={!visible}
    >
      <div className="mx-auto flex max-w-xl items-center gap-2">
        <span className="sr-only">Send your prompt to</span>
        {tools.map((tool) => (
          <button
            type="button"
            key={tool.id}
            onClick={() => onSend(tool)}
            aria-label={`Send to ${tool.name}`}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-raised transition-transform duration-150 ease-out active:scale-95"
          >
            <BrandIcon tool={tool} />
          </button>
        ))}
        <button
          type="button"
          onClick={onMore}
          className="btn btn-secondary h-11 min-w-0 flex-1 whitespace-nowrap"
        >
          More
          <ChevronDown size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onCopy}
          aria-label="Copy prompt"
          className="btn btn-secondary icon-btn h-11 w-11"
        >
          <Copy size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
