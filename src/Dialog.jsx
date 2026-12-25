import { useEffect, useRef } from "react";
import { X } from "lucide-react";

// Native <dialog>: focus trap, Escape and an inert page come from the browser.
export default function Dialog({
  open,
  onClose,
  title,
  description,
  ariaLabel,
  placement = "center",
  width = "max-w-lg",
  hideHeader = false,
  children,
}) {
  const ref = useRef(null);
  // The native close event arrives a moment after close() is called. By then
  // another dialog may be open, so only report it while this one should be.
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={ariaLabel}
      aria-labelledby={!ariaLabel && title ? "dialog-title" : undefined}
      onClose={() => {
        if (openRef.current) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        // A press on the backdrop lands on the <dialog> itself.
        if (event.target === ref.current) onClose();
      }}
      className={`dialog m-0 w-[calc(100vw-32px)] ${width} overflow-hidden rounded-2xl border border-line-strong bg-card p-0 text-fg ${
        placement === "top" ? "dialog-top" : "dialog-center"
      }`}
      style={{ boxShadow: "var(--shadow-float)" }}
    >
      {open && (
        <div className="flex max-h-[inherit] flex-col">
          {!hideHeader && (
            <header className="flex items-start gap-4 border-b border-line p-4 sm:px-6">
              <div className="min-w-0 flex-1">
                <h2 id="dialog-title" className="text-lg font-medium">
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-sm text-fg-2">{description}</p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-ghost icon-btn -mr-2 -mt-1"
                aria-label="Close"
                onClick={onClose}
              >
                <X size={18} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </header>
          )}
          {children}
        </div>
      )}
    </dialog>
  );
}
