import { useState } from "react";
import {
  Check,
  Copy,
  Link2,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { hasKeyboard } from "./utils/keys";
import { humanizeVariable, templateVariables } from "./utils/prompt";

const count = new Intl.NumberFormat();

function On({ on }) {
  return on ? (
    <Check
      size={14}
      strokeWidth={2}
      aria-hidden="true"
      className="text-accent-text"
    />
  ) : null;
}

function AddOnForm({ onAdd, onCancel }) {
  const [text, setText] = useState("");
  return (
    <form
      className="flex w-full flex-wrap items-center gap-2 sm:w-auto"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim()) onAdd(text.trim());
      }}
    >
      <label htmlFor="new-addon" className="sr-only">
        New add-on
      </label>
      <input
        id="new-addon"
        name="addon"
        autoFocus
        value={text}
        maxLength={120}
        autoComplete="off"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
        placeholder="Answer in Indonesian…"
        className="control h-8 min-w-0 flex-1 text-sm sm:w-56 sm:flex-none"
      />
      <button type="submit" className="btn btn-secondary h-8">
        Add
      </button>
      <button type="button" className="btn btn-ghost h-8" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}

export default function PromptComposer({
  inputRef,
  prompt,
  setPrompt,
  activeTemplate,
  setActiveTemplate,
  vars,
  setVar,
  extras,
  setExtras,
  templates,
  enhancers,
  customEnhancers,
  output,
  onCopy,
  onClear,
  onNewTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onAddEnhancer,
  onRemoveEnhancer,
  isSaved,
  onToggleSave,
  onShare,
}) {
  const [addingAddOn, setAddingAddOn] = useState(false);
  // Only show the final prompt when it differs from what was typed.
  const shaped = Boolean(activeTemplate) || extras.length > 0;
  const hasContent = Boolean(prompt.trim()) || shaped;
  const fields = activeTemplate
    ? templateVariables(activeTemplate.template)
    : [];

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
                <On on={on} />
                {template.title}
              </button>
            );
          })}
          <button
            type="button"
            className="chip text-fg-3"
            onClick={onNewTemplate}
          >
            <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
            New
          </button>
        </div>
      </fieldset>

      {activeTemplate && (fields.length > 0 || activeTemplate.custom) && (
        <div className="mt-3 rounded-xl border border-line bg-page p-3 sm:p-4">
          {fields.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {fields.map((name) => (
                <div key={name}>
                  <label
                    htmlFor={`var-${name}`}
                    className="mb-1.5 block text-xs text-fg-2"
                  >
                    {humanizeVariable(name)}
                  </label>
                  <input
                    id={`var-${name}`}
                    name={name}
                    value={vars[name] || ""}
                    autoComplete="off"
                    onChange={(e) => setVar(name, e.target.value)}
                    placeholder={`${humanizeVariable(name)}…`}
                    className="control h-9 w-full text-sm"
                  />
                </div>
              ))}
            </div>
          )}
          {activeTemplate.custom && (
            <div
              className={`flex items-center gap-1 ${fields.length ? "mt-3" : ""}`}
            >
              <span className="mr-auto text-xs text-fg-3">Your template</span>
              <button
                type="button"
                className="btn btn-ghost h-8"
                onClick={() => onEditTemplate(activeTemplate)}
              >
                <Pencil size={14} strokeWidth={1.5} aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                className="btn btn-ghost h-8"
                onClick={() => onDeleteTemplate(activeTemplate)}
              >
                <Trash2 size={14} strokeWidth={1.5} aria-hidden="true" />
                Delete
              </button>
            </div>
          )}
        </div>
      )}

      <fieldset className="mt-4">
        <legend className="mb-2 text-sm text-fg-2">Add to the end</legend>
        <div className="flex flex-wrap items-center gap-2">
          {enhancers.map((item) => {
            const on = extras.includes(item);
            const mine = customEnhancers.includes(item);
            const toggle = (
              <button
                type="button"
                key={item}
                aria-pressed={on}
                onClick={() =>
                  setExtras((all) =>
                    on ? all.filter((x) => x !== item) : [...all, item],
                  )
                }
                className={`chip max-w-full ${mine ? "rounded-r-none" : ""}`}
              >
                <On on={on} />
                <span className="truncate">{item.replace(/\.$/, "")}</span>
              </button>
            );
            if (!mine) return toggle;
            return (
              <span key={item} className="flex max-w-full">
                {toggle}
                <button
                  type="button"
                  aria-label={`Remove add-on: ${item}`}
                  onClick={() => onRemoveEnhancer(item)}
                  className="chip -ml-px rounded-l-none px-2"
                >
                  <X size={14} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </span>
            );
          })}
          {addingAddOn ? (
            <AddOnForm
              onAdd={(text) => {
                onAddEnhancer(text);
                setAddingAddOn(false);
              }}
              onCancel={() => setAddingAddOn(false)}
            />
          ) : (
            <button
              type="button"
              className="chip text-fg-3"
              onClick={() => setAddingAddOn(true)}
            >
              <Plus size={14} strokeWidth={1.5} aria-hidden="true" />
              Add your own
            </button>
          )}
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

      <div className="mt-4 flex flex-wrap items-center gap-2">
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
          className={`btn btn-ghost ${isSaved ? "text-accent-text hover:text-accent-text" : ""}`}
          onClick={onToggleSave}
          disabled={!prompt.trim()}
          aria-pressed={isSaved}
          title={
            isSaved ? "Remove from saved prompts" : "Keep this prompt in Saved"
          }
        >
          <Star
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className={isSaved ? "fill-current" : ""}
          />
          {isSaved ? "Saved" : "Save"}
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onShare}
          disabled={!output}
          title="Copy a link that opens Lazy Dev with this prompt filled in"
        >
          <Link2 size={16} strokeWidth={1.5} aria-hidden="true" />
          Share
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
