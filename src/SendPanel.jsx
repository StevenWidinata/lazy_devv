import { forwardRef } from "react";
import ToolRow from "./ToolRow";

function Group({ title, hint, tools, pinned, onPin, onSend }) {
  if (!tools.length) return null;
  return (
    <div>
      <h3 className="text-sm font-medium text-fg">{title}</h3>
      <p className="mt-0.5 text-xs text-fg-3">{hint}</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {tools.map((tool) => (
          <li key={tool.id}>
            <ToolRow
              tool={tool}
              pinned={pinned.includes(tool.id)}
              onPin={onPin}
              onSelect={onSend}
              actionLabel="Send to"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

// Tools are split by how they receive the prompt, so the behavior is visible
// before the click instead of after it.
const SendPanel = forwardRef(function SendPanel(
  { tools, pinned, onPin, onSend, hasPrompt },
  ref,
) {
  const fills = tools.filter((tool) => tool.promptUrl);
  const pastes = tools.filter((tool) => !tool.promptUrl);
  return (
    <section
      ref={ref}
      id="send"
      aria-labelledby="send-title"
      className="card scroll-mt-6 p-4 sm:p-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
    >
      <h2 id="send-title" className="section-title">
        Send to
      </h2>
      <p className="mt-1 text-sm text-fg-2">
        {hasPrompt
          ? "Your prompt goes with you. Pinned tools come first"
          : "Nothing written yet, so a tool opens without a prompt"}
      </p>
      <div className="mt-6 space-y-6">
        <Group
          title="Prompt filled in"
          hint="Opens with your prompt already typed"
          tools={fills}
          pinned={pinned}
          onPin={onPin}
          onSend={onSend}
        />
        <Group
          title="Copy, then paste"
          hint="Copies your prompt, then opens the site for you to paste"
          tools={pastes}
          pinned={pinned}
          onPin={onPin}
          onSend={onSend}
        />
      </div>
    </section>
  );
});

export default SendPanel;
