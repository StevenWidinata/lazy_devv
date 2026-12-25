// Everything Lazy Dev keeps in localStorage, with a check for each value so a
// hand-edited or foreign file can't break the app after a restore.
const isList = (value) => Array.isArray(value);
const isText = (value) => typeof value === "string";

export const BACKUP_KEYS = {
  favorites: isList,
  history: isList,
  tools: isList,
  savedPrompts: isList,
  customTemplates: isList,
  customEnhancers: isList,
  aiOrder: isList,
  aiHidden: isList,
  aiDefault: isText,
  theme: (value) => value === "dark" || value === "light",
};

export const MAX_BACKUP_BYTES = 2 * 1024 * 1024;

export function createBackup(read, now = new Date()) {
  const data = {};
  for (const key of Object.keys(BACKUP_KEYS)) {
    const value = read(key);
    if (value !== undefined && value !== null) data[key] = value;
  }
  return { app: "lazy-dev", version: 1, exportedAt: now.toISOString(), data };
}

// Returns { ok: true, data, summary } or { ok: false, error } with a message
// that says what to do.
export function parseBackup(text) {
  if (text.length > MAX_BACKUP_BYTES)
    return { ok: false, error: "That file is too big to be a Lazy Dev backup" };
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      ok: false,
      error:
        "That file isn't a Lazy Dev backup. Pick the .json file you downloaded",
    };
  }
  if (
    !parsed ||
    parsed.app !== "lazy-dev" ||
    typeof parsed.data !== "object" ||
    !parsed.data
  )
    return {
      ok: false,
      error:
        "That file isn't a Lazy Dev backup. Pick the .json file you downloaded",
    };
  if (parsed.version !== 1)
    return {
      ok: false,
      error: "This backup is from a newer version of Lazy Dev",
    };

  const data = {};
  for (const [key, valid] of Object.entries(BACKUP_KEYS)) {
    if (key in parsed.data && valid(parsed.data[key]))
      data[key] = parsed.data[key];
  }
  const count = (key) => (isList(data[key]) ? data[key].length : 0);
  return {
    ok: true,
    data,
    exportedAt: isText(parsed.exportedAt) ? parsed.exportedAt : null,
    summary: {
      savedPrompts: count("savedPrompts"),
      history: count("history"),
      customTemplates: count("customTemplates"),
      tools: count("tools"),
    },
  };
}

// Links over this length get unreliable in chat apps and some browsers.
export const MAX_SHARE_URL = 8000;

export function buildShareUrl(origin, prompt) {
  const url = `${origin}/?prompt=${encodeURIComponent(prompt)}`;
  return url.length > MAX_SHARE_URL ? null : url;
}

export function readSharedPrompt(search) {
  const value = new URLSearchParams(search).get("prompt");
  return value ? value.slice(0, 20000) : null;
}
