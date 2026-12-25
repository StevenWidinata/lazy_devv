// Loaders for everything kept in localStorage. Values can come from older
// versions, a restored backup, another tab, or hand edits, so each loader
// keeps only well-formed entries and never throws: a bad value must not stop
// the app from opening.
import { hydrateCustomTool } from "./customTools.js";

const isObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const asList = (value) => (Array.isArray(value) ? value : []);
const uniqueBy = (list, key) => {
  const seen = new Set();
  return list.filter((item) => {
    const k = key(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

export function loadStrings(value) {
  return uniqueBy(
    asList(value).filter((x) => typeof x === "string" && x),
    (x) => x,
  );
}

let fallbackId = 0;
const newId = () =>
  globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${(fallbackId += 1)}`;

// Recent prompts: older versions stored plain strings.
export function loadHistory(value) {
  const entries = asList(value)
    .map((x) => {
      if (typeof x === "string") return { id: newId(), text: x, createdAt: 0 };
      if (isObject(x) && typeof x.text === "string")
        return {
          id: typeof x.id === "string" && x.id ? x.id : newId(),
          text: x.text,
          createdAt: Number.isFinite(x.createdAt) ? x.createdAt : 0,
        };
      return null;
    })
    .filter((x) => x && x.text.trim());
  return uniqueBy(entries, (x) => x.id).slice(0, 20);
}

export function loadSaved(value) {
  const entries = asList(value)
    .filter((x) => isObject(x) && typeof x.text === "string" && x.text.trim())
    .map((x) => ({
      id: typeof x.id === "string" && x.id ? x.id : newId(),
      text: x.text,
      createdAt: Number.isFinite(x.createdAt) ? x.createdAt : 0,
      ...(typeof x.templateId === "string" && { templateId: x.templateId }),
      ...(isObject(x.vars) && {
        vars: Object.fromEntries(
          Object.entries(x.vars).filter(([, v]) => typeof v === "string"),
        ),
      }),
      ...(Array.isArray(x.extras) && { extras: loadStrings(x.extras) }),
    }));
  return uniqueBy(entries, (x) => x.id).slice(0, 200);
}

// Custom templates may not reuse a built-in template's id.
export function loadTemplates(value, builtInIds = []) {
  const entries = asList(value)
    .filter(
      (t) =>
        isObject(t) &&
        typeof t.id === "string" &&
        t.id &&
        !builtInIds.includes(t.id) &&
        typeof t.title === "string" &&
        t.title.trim() &&
        typeof t.template === "string",
    )
    .map(({ id, title, template }) => ({
      id,
      title: title.slice(0, 40),
      template,
      category: "Custom",
      custom: true,
    }));
  return uniqueBy(entries, (t) => t.id);
}

export function loadEnhancers(value, builtIn = []) {
  return loadStrings(value).filter((x) => !builtIn.includes(x));
}

// Custom tools may not reuse a built-in tool's id.
export function loadTools(value, builtInIds = []) {
  const tools = asList(value)
    .filter(
      (t) =>
        isObject(t) &&
        typeof t.id === "string" &&
        t.id &&
        !builtInIds.includes(t.id) &&
        typeof t.name === "string" &&
        t.name.trim(),
    )
    .map((t) => {
      try {
        return hydrateCustomTool(t);
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  return uniqueBy(tools, (t) => t.id);
}

export function loadText(value, fallback) {
  return typeof value === "string" && value ? value : fallback;
}
