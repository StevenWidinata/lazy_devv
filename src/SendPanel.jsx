import { forwardRef } from "react";
import { CopyPlus, SlidersHorizontal } from "lucide-react";
import ToolRow from "./ToolRow";
import { hasKeyboard, modKey } from "./utils/keys";

function Group({ title, hint, tools, offset, onSend, picked, onTogglePick }) {
  if (!tools.length) return null;
  return (
    <div>
      <h3 className="text-sm font-medium text-fg">{title}</h3>
      <p className="mt-0.5 text-xs text-fg-3">{hint}</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {tools.map((tool, i) => (
          <li key={tool.id}>
            <ToolRow
              tool={tool}
              onSelect={picked ? onTogglePick : onSend}
              actionLabel="Send to"
              shortcut={offset + i < 9 ? String(offset + i + 1) : undefined}
              pick={picked ? picked.indexOf(tool.id) + 1 : undefined}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

// Tools are split by how they receive the prompt, so the behavior is visible
// before the click instead of after it. Number keys follow the visible order.
const SendPanel = forwardRef(function SendPanel(
  {
    fills,
    pastes,
    onSend,
    hasPrompt,
    defaultTool,
    onCustomize,
    picked,
    onStartPicking,
    onTogglePick,
    onCancelPicking,
    onStartQueue,
  },
  ref,
) {
  const picking = Boolean(picked);
  const status = picking
    ? "Pick AIs in the order you want them opened"
    : hasPrompt
      ? "Your prompt goes with you"
      : "Nothing written yet, so a tool opens without a prompt";
  const groupProps = { onSend, picked, onTogglePick };
  return (
    <section
      ref={ref}
      id="send"
      aria-labelledby="send-title"
      className="card scroll-mt-6 p-4 sm:p-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h2 id="send-title" className="section-title">
            Send to
          </h2>
          <p className="mt-1 text-sm text-fg-2" aria-live="polite">
            {status}
          </p>
        </div>
        {!picking && (
          <button
            type="button"
            className="btn btn-ghost -mr-2 -mt-1"
            onClick={onCustomize}
          >
            <SlidersHorizontal size={16} strokeWidth={1.5} aria-hidden="true" />
            Customize
          </button>
        )}
      </div>
      {hasKeyboard && defaultTool && !picking && (
        <div className="mt-3 space-y-1.5 text-xs text-fg-3">
          <p className="flex items-center gap-1.5">
            <kbd className="keycap">{modKey}</kbd>
            <kbd className="keycap">↵</kbd>
            sends to <span className="text-fg-2">{defaultTool.name}</span>
          </p>
          <p>Or press the number shown on a tool</p>
        </div>
      )}
      {fills.length + pastes.length === 0 ? (
        <div className="mt-6 rounded-xl border border-line bg-page p-6 text-center">
          <p className="text-sm text-fg-2">Every AI is hidden right now</p>
          <button
            type="button"
            className="btn btn-secondary mt-3"
            onClick={onCustomize}
          >
            Choose AIs to show
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 space-y-6">
            <Group
              title="Prompt filled in"
              hint="Opens with your prompt already typed"
              tools={fills}
              offset={0}
              {...groupProps}
            />
            <Group
              title="Copy, then paste"
              hint="Copies your prompt, then opens the site for you to paste"
              tools={pastes}
              offset={fills.length}
              {...groupProps}
            />
          </div>
          <div className="mt-6 border-t border-line pt-4">
            {picking ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-auto text-sm tabular-nums text-fg-2">
                  {picked.length} picked
                  {!hasPrompt && picked.length > 0 && (
                    <span className="block text-xs text-fg-3">
                      Write a prompt to send it
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={onCancelPicking}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={picked.length < 2 || !hasPrompt}
                  onClick={onStartQueue}
                >
                  {picked.length < 2
                    ? "Pick at least 2"
                    : `Send to ${picked.length} AIs`}
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn btn-secondary w-full"
                onClick={onStartPicking}
              >
                <CopyPlus size={16} strokeWidth={1.5} aria-hidden="true" />
                Send to several AIs
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
});

export default SendPanel;
