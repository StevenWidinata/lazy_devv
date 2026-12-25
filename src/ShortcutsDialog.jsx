import Dialog from "./Dialog";
import { modKey } from "./utils/keys";

export default function ShortcutsDialog({ open, onClose, defaultName }) {
  const rows = [
    { keys: [modKey, "K"], label: "Search and run anything" },
    { keys: ["/"], label: "Jump to the prompt" },
    { keys: [modKey, "↵"], label: `Send to ${defaultName}, your default AI` },
    { keys: ["1", "–", "9"], label: "Send to that AI in the Send to list" },
    { keys: ["?"], label: "Show these shortcuts" },
    { keys: ["Esc"], label: "Close a window or clear search" },
  ];
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Keyboard shortcuts"
      description="Number keys and ? work when you aren't typing in a box"
      width="max-w-md"
    >
      <ul className="overflow-y-auto p-2 sm:px-4">
        {rows.map((row) => (
          <li
            key={row.label}
            className="flex min-h-11 items-center gap-4 border-b border-line px-2 py-2 text-sm last:border-b-0"
          >
            <span className="min-w-0 flex-1 text-fg-2">{row.label}</span>
            <span className="flex shrink-0 items-center gap-1">
              {row.keys.map((key, i) =>
                key === "–" ? (
                  <span key={i} className="text-fg-3">
                    to
                  </span>
                ) : (
                  <kbd key={i} className="keycap">
                    {key}
                  </kbd>
                ),
              )}
            </span>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
