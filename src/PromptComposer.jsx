import { Check, Copy, X } from "lucide-react";

const hasKeyboard =
  typeof window !== "undefined" &&
  window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;

const count = new Intl.NumberFormat();

export default function PromptComposer({
  inputRef,
  prompt,
  setPrompt,
  activeTemplate,
  setActiveTemplate,
  extras,
  setExtras,
  templates,
  enhancers,
  output,
  onCopy,
  onClear,
}) {
  // Only show the final prompt when it differs from what was typed.
  const shaped = Boolean(activeTemplate) || extras.length > 0;
  const hasContent = Boolean(prompt.trim()) || shaped;

  return (
    <section className="card p-4 sm:p-6" aria-labelledby="prompt-label">
      <div className="mb-2 flex items-center justify-between gap-3">
        <label
          id="prompt-label"
          htmlFor="prompt"
          className="text-sm font-medium"
        >
          Your prompt
        </label>
        {hasKeyboard && (
          <span className="flex items-center gap-1.5 text-xs text-fg-3">
            Press <kbd className="keycap">/</kbd> to jump here
          </span>
        )}
      </div>
      <textarea
        id="prompt"
        name="prompt"
        ref={inputRef}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        rows={5}
        autoComplete="off"
        placeholder="Ask anything, or paste code, an error or text to work on…"
        className="control block min-h-32 w-full resize-y py-3 leading-6"
      />

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm text-fg-2">Template</legend>
        <div className="flex flex-wrap gap-2">
          {templates.map((template) => {
            const on = activeTemplate?.id === template.id;
            return (
              <button
                type="button"
                key={template.id}
                aria-pressed={on}
                onClick={() => setActiveTemplate(on ? null : template)}
                className="chip"
              >
                {on && (
                  <Check
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="text-accent-text"
                  />
                )}
                {template.title}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm text-fg-2">Add to the end</legend>
        <div className="flex flex-wrap gap-2">
          {enhancers.map((item) => {
            const on = extras.includes(item);
            return (
              <button
                type="button"
                key={item}
                aria-pressed={on}
                onClick={() =>
                  setExtras((all) =>
                    on ? all.filter((x) => x !== item) : [...all, item],
                  )
                }
                className="chip"
              >
                {on && (
                  <Check
                    size={14}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="text-accent-text"
                  />
                )}
                {item.replace(/\.$/, "")}
              </button>
            );
          })}
        </div>
      </fieldset>

      {shaped && (
        <div className="mt-4 rounded-xl border border-line bg-page p-3 sm:p-4">
          <p className="text-xs text-fg-3">Final prompt, as it will be sent</p>
          <pre className="mt-2 max-h-56 overflow-auto whitespace-pre-wrap break-words font-sans text-sm leading-6 text-fg-2">
            {output}
          </pre>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCopy}
          disabled={!output}
        >
          <Copy size={16} strokeWidth={1.5} aria-hidden="true" />
          Copy
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onClear}
          disabled={!hasContent}
        >
          <X size={16} strokeWidth={1.5} aria-hidden="true" />
          Clear
        </button>
        <span className="ml-auto text-xs tabular-nums text-fg-3">
          {count.format(output.length)} characters
        </span>
      </div>
    </section>
  );
}
