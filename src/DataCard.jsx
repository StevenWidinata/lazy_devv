import { useRef, useState } from "react";
import { Download, MonitorDown, Upload } from "lucide-react";
import Dialog from "./Dialog";
import { parseBackup } from "./utils/backup";

const isIOS =
  typeof navigator !== "undefined" &&
  /iphone|ipad|ipod/i.test(navigator.userAgent) &&
  !window.MSStream;

const dateFormat = new Intl.DateTimeFormat(undefined, {
  year: "numeric",
  month: "short",
  day: "numeric",
});

function plural(n, word) {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

export default function DataCard({
  canInstall,
  installed,
  onInstall,
  onDownload,
  onRestore,
}) {
  const fileRef = useRef(null);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");

  async function pick(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const result = parseBackup(await file.text());
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setPending(result);
  }

  const summary = pending?.summary;

  return (
    <section aria-labelledby="data-title" className="card p-4 sm:p-6">
      <h2 id="data-title" className="section-title">
        Install and back up
      </h2>
      <p className="mt-1 text-sm text-fg-2">
        Your prompts, templates and tools are stored only in this browser
      </p>

      <div className="mt-6">
        <h3 className="text-sm font-medium">App</h3>
        {installed ? (
          <p className="mt-1 text-sm text-fg-2">
            You're using the installed app. It works offline too
          </p>
        ) : canInstall ? (
          <>
            <p className="mt-1 text-sm text-fg-2">
              Opens in its own window and works offline
            </p>
            <button
              type="button"
              className="btn btn-secondary mt-3"
              onClick={onInstall}
            >
              <MonitorDown size={16} strokeWidth={1.5} aria-hidden="true" />
              Install Lazy Dev
            </button>
          </>
        ) : (
          <p className="mt-1 text-sm text-fg-2">
            {isIOS
              ? "On iPhone or iPad, tap Share, then Add to Home Screen"
              : "Use the install option in your browser's address bar or menu to add Lazy Dev as an app. It works offline once it has loaded"}
          </p>
        )}
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-medium">Backup</h3>
        <p className="mt-1 text-sm text-fg-2">
          Move everything to another browser, or keep a copy safe
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onDownload}
          >
            <Download size={16} strokeWidth={1.5} aria-hidden="true" />
            Download backup
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => fileRef.current?.click()}
          >
            <Upload size={16} strokeWidth={1.5} aria-hidden="true" />
            Restore from file
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            tabIndex={-1}
            aria-label="Backup file"
            onChange={pick}
          />
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-negative">
            {error}
          </p>
        )}
      </div>

      <Dialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        title="Restore this backup?"
        description={
          pending?.exportedAt
            ? `Made on ${dateFormat.format(new Date(pending.exportedAt))}`
            : undefined
        }
        width="max-w-md"
      >
        {summary && (
          <div className="p-4 sm:px-6">
            <p className="text-sm text-fg-2">
              It has {plural(summary.savedPrompts, "saved prompt")},{" "}
              {plural(summary.customTemplates, "template")},{" "}
              {plural(summary.tools, "custom tool")} and{" "}
              {plural(summary.history, "recent prompt")}.
            </p>
            <p className="mt-3 text-sm text-fg">
              Everything Lazy Dev has in this browser now will be replaced. The
              page reloads after restoring.
            </p>
          </div>
        )}
        <footer className="flex justify-end gap-2 border-t border-line p-4 sm:px-6">
          <button
            type="button"
            autoFocus
            className="btn btn-ghost"
            onClick={() => setPending(null)}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onRestore(pending.data)}
          >
            Replace my data
          </button>
        </footer>
      </Dialog>
    </section>
  );
}
