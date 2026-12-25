export const isMac =
  typeof navigator !== "undefined" &&
  /mac|iphone|ipad/i.test(
    navigator.userAgentData?.platform || navigator.platform || "",
  );

export const modKey = isMac ? "⌘" : "Ctrl";

export const hasKeyboard =
  typeof window !== "undefined" &&
  Boolean(window.matchMedia?.("(hover: hover) and (pointer: fine)").matches);

// True while the user is typing somewhere, so single-key shortcuts stay out of the way.
export function isTyping(target) {
  if (!target) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}
