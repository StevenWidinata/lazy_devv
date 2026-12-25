// Links longer than this risk being cut off or rejected by the site, so the
// prompt is copied for pasting instead. Kept well under common URL limits.
export const MAX_LINK_LENGTH = 4000;

const VARIABLE = /\{([a-zA-Z][\w ]{0,30})\}/g;

// Names of the fill-in fields in a template, in order, without {input}.
export function templateVariables(template) {
  const names = [];
  for (const [, raw] of template.matchAll(VARIABLE)) {
    const name = raw.trim();
    if (name.toLowerCase() !== "input" && !names.includes(name))
      names.push(name);
  }
  return names;
}

// "target_language" -> "Target language"
export function humanizeVariable(name) {
  const words = name
    .replace(/[_\s]+/g, " ")
    .trim()
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

// Fills {input} (every occurrence) and each {field}. An empty field stays
// visible as [field] so it is easy to spot in the preview.
export function fillTemplate(template, input, values = {}) {
  return template.replace(VARIABLE, (match, raw) => {
    const name = raw.trim();
    if (name.toLowerCase() === "input") return input.trim();
    const value = (values[name] || "").trim();
    return value || `[${name}]`;
  });
}

export function applyTemplate(template, input) {
  return fillTemplate(template, input);
}

// Templates saved by the user must take the prompt somewhere.
export function ensureInputSlot(template) {
  return /\{\s*input\s*\}/i.test(template)
    ? template
    : `${template.trimEnd()}\n\n{input}`;
}

export function appendEnhancers(prompt, selectedEnhancers) {
  return [prompt.trim(), ...selectedEnhancers].filter(Boolean).join("\n\n");
}

export function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function getLaunchUrl(tool, prompt) {
  const encoded = encodeURIComponent(prompt);
  return tool.promptUrl ? tool.promptUrl(encoded) : tool.url;
}
