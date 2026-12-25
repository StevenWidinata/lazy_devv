import { useState } from "react";
import Dialog from "./Dialog";
import { humanizeVariable, templateVariables } from "./utils/prompt";

function TemplateForm({ initial, onSave, onClose }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [body, setBody] = useState(initial?.template || "");
  const [error, setError] = useState(null);
  const fields = templateVariables(body);

  function submit(event) {
    event.preventDefault();
    if (!title.trim()) {
      setError({ field: "title", text: "Give the template a name" });
      document.getElementById("tpl-title")?.focus();
      return;
    }
    if (!body.trim()) {
      setError({ field: "body", text: "Write the template text" });
      document.getElementById("tpl-body")?.focus();
      return;
    }
    onSave({ title: title.trim(), template: body.trim() });
  }

  const invalid = (field) =>
    error?.field === field
      ? { "aria-invalid": true, "aria-describedby": "tpl-error" }
      : {};

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:px-6">
        <div>
          <label htmlFor="tpl-title" className="mb-1.5 block text-sm text-fg-2">
            Name
          </label>
          <input
            id="tpl-title"
            name="title"
            value={title}
            maxLength={40}
            autoComplete="off"
            onChange={(e) => {
              setTitle(e.target.value);
              if (error?.field === "title") setError(null);
            }}
            placeholder="Code review…"
            className="control h-10 w-full"
            {...invalid("title")}
          />
        </div>
        <div>
          <label htmlFor="tpl-body" className="mb-1.5 block text-sm text-fg-2">
            Template
          </label>
          <textarea
            id="tpl-body"
            name="template"
            value={body}
            rows={6}
            autoComplete="off"
            onChange={(e) => {
              setBody(e.target.value);
              if (error?.field === "body") setError(null);
            }}
            placeholder={
              "Review this {language} code for bugs and readability:\n\n{input}"
            }
            className="control block w-full resize-y py-3 font-mono text-sm leading-6"
            {...invalid("body")}
          />
          <p className="mt-2 text-xs leading-5 text-fg-3">
            Put <code className="font-mono text-fg-2">{"{input}"}</code> where
            your prompt goes. If you leave it out, your prompt is added at the
            end. Any other word in braces, like{" "}
            <code className="font-mono text-fg-2">{"{language}"}</code>, becomes
            a field to fill in.
          </p>
        </div>
        {fields.length > 0 && (
          <p className="text-sm text-fg-2">
            Fields: {fields.map(humanizeVariable).join(", ")}
          </p>
        )}
        {error && (
          <p id="tpl-error" role="alert" className="text-sm text-negative">
            {error.text}
          </p>
        )}
      </div>
      <footer className="flex justify-end gap-2 border-t border-line p-4 sm:px-6">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary">
          {initial ? "Save changes" : "Save template"}
        </button>
      </footer>
    </form>
  );
}

export default function TemplateDialog({ open, initial, onSave, onClose }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={initial ? "Edit template" : "New template"}
      description="Saved in this browser and shown with the other templates"
    >
      <TemplateForm
        key={initial?.id || "new"}
        initial={initial}
        onSave={onSave}
        onClose={onClose}
      />
    </Dialog>
  );
}
