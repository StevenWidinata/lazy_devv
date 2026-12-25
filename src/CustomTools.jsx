import { useState } from "react";
import { Plus, X } from "lucide-react";
import BrandIcon from "./BrandIcon";
import { isHttpUrl } from "./utils/prompt";

export default function CustomTools({ custom, onAdd, onRemove }) {
  const [form, setForm] = useState({ name: "", url: "" });
  const [error, setError] = useState(null);

  function fail(field, text) {
    setError({ field, text });
    document.getElementById(`custom-${field}`)?.focus();
  }

  function submit(event) {
    event.preventDefault();
    const name = form.name.trim();
    const url = form.url.trim();
    if (!name) return fail("name", "Give the tool a name");
    if (!isHttpUrl(url))
      return fail("url", "Use a full address that starts with https://");
    onAdd({ name, url });
    setForm({ name: "", url: "" });
    setError(null);
  }

  const field = (key) => ({
    id: `custom-${key}`,
    name: key,
    value: form[key],
    autoComplete: "off",
    "aria-invalid": error?.field === key || undefined,
    "aria-describedby": error?.field === key ? "custom-error" : undefined,
    onChange: (e) => {
      setForm({ ...form, [key]: e.target.value });
      if (error?.field === key) setError(null);
    },
  });

  return (
    <section aria-labelledby="custom-title" className="card p-4 sm:p-6">
      <h2 id="custom-title" className="section-title">
        Your own AI tools
      </h2>
      <p className="mt-1 text-sm text-fg-2">
        Added tools appear under Copy, then paste
      </p>
      {custom.length > 0 && (
        <ul className="mt-4 grid grid-cols-1 gap-1">
          {custom.map((tool) => (
            <li key={tool.id} className="flex items-center gap-3 pl-2">
              <BrandIcon tool={tool} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {tool.name}
                </span>
                <span className="block truncate text-xs text-fg-3">
                  {tool.url}
                </span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${tool.name}`}
                onClick={() => onRemove(tool)}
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
            className="control h-10 w-full"
            placeholder="https://example.com…"
          />
        </div>
        {error && (
          <p id="custom-error" role="alert" className="text-sm text-negative">
            {error.text}
          </p>
        )}
        <button type="submit" className="btn btn-secondary justify-self-start">
          <Plus size={16} strokeWidth={1.5} aria-hidden="true" />
          Add tool
        </button>
      </form>
    </section>
  );
}
