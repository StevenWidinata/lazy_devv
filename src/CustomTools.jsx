import { useState } from "react";
import { Pencil, Plus, X } from "lucide-react";
import BrandIcon from "./BrandIcon";
import { PROMPT_TOKEN, isValidToolAddress } from "./utils/customTools";

const EMPTY = { name: "", url: "" };

// `custom` holds hydrated tools; their address is urlTemplate or url.
export default function CustomTools({ custom, onSave, onRemove }) {
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState(null);

  function fail(field, text) {
    setError({ field, text });
    document.getElementById(`custom-${field}`)?.focus();
  }

  function reset() {
    setForm(EMPTY);
    setEditingId(null);
    setError(null);
  }

  function submit(event) {
    event.preventDefault();
    const name = form.name.trim();
    const address = form.url.trim();
    if (!name) return fail("name", "Give the tool a name");
    if (!isValidToolAddress(address))
      return fail("url", "Use a full address that starts with https://");
    onSave({ id: editingId, name, address });
    reset();
  }

  function edit(tool) {
    setForm({ name: tool.name, url: tool.urlTemplate || tool.url });
    setEditingId(tool.id);
    setError(null);
    window.setTimeout(() => document.getElementById("custom-name")?.focus(), 0);
  }

  const field = (key) => ({
    id: `custom-${key}`,
    name: key,
    value: form[key],
    autoComplete: "off",
    "aria-invalid": error?.field === key || undefined,
    "aria-describedby":
      [
        key === "url" && "custom-url-help",
        error?.field === key && "custom-error",
      ]
        .filter(Boolean)
        .join(" ") || undefined,
    onChange: (e) => {
      setForm({ ...form, [key]: e.target.value });
      if (error?.field === key) setError(null);
    },
  });

  const fills = form.url.includes(PROMPT_TOKEN);

  return (
    <section aria-labelledby="custom-title" className="card p-4 sm:p-6">
      <h2 id="custom-title" className="section-title">
        Your own AI tools
      </h2>
      <p className="mt-1 text-sm text-fg-2">
        They appear in Send to and in search
      </p>
      {custom.length > 0 && (
        <ul className="mt-4 grid grid-cols-1 gap-1">
          {custom.map((tool) => (
            <li
              key={tool.id}
              className={`flex items-center gap-3 rounded-lg pl-2 ${editingId === tool.id ? "bg-raised" : ""}`}
            >
              <BrandIcon tool={tool} />
              <span className="min-w-0 flex-1 py-1">
                <span className="block truncate text-sm font-medium">
                  {tool.name}
                </span>
                <span className="block truncate text-xs text-fg-3">
                  {tool.promptUrl ? "Prompt filled in" : "Copy, then paste"},{" "}
                  {tool.urlTemplate || tool.url}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Edit ${tool.name}`}
                onClick={() => edit(tool)}
                className="btn btn-ghost icon-btn"
              >
                <Pencil size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Remove ${tool.name}`}
                onClick={() => {
                  if (editingId === tool.id) reset();
                  onRemove(tool);
                }}
                className="btn btn-ghost icon-btn"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={submit} noValidate className="mt-4 grid gap-3">
        <div>
          <label
            htmlFor="custom-name"
            className="mb-1.5 block text-sm text-fg-2"
          >
            Name
          </label>
          <input
            {...field("name")}
            maxLength={40}
            className="control h-10 w-full"
            placeholder="Meta AI…"
          />
        </div>
        <div>
          <label
            htmlFor="custom-url"
            className="mb-1.5 block text-sm text-fg-2"
          >
            Address
          </label>
          <input
            {...field("url")}
            type="url"
            inputMode="url"
            spellCheck={false}
            className="control h-10 w-full font-mono text-sm"
            placeholder="https://example.com/?q={prompt}…"
          />
          <p id="custom-url-help" className="mt-2 text-xs leading-5 text-fg-3">
            {fills ? (
              "Your prompt goes where {prompt} is, so the site opens with it filled in"
            ) : (
              <>
                Put <code className="font-mono text-fg-2">{PROMPT_TOKEN}</code>{" "}
                where the site expects your text and it opens with the prompt
                filled in. Without it, the prompt is copied for you to paste
              </>
            )}
          </p>
        </div>
        {error && (
          <p id="custom-error" role="alert" className="text-sm text-negative">
            {error.text}
          </p>
        )}
        <div className="flex gap-2">
          <button type="submit" className="btn btn-secondary">
            {editingId ? (
              "Save changes"
            ) : (
              <>
                <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
                Add tool
              </>
            )}
          </button>
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
