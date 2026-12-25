import assert from "node:assert/strict";
import {
  applyTemplate,
  appendEnhancers,
  getLaunchUrl,
  isHttpUrl,
} from "./prompt.js";
import { validateCatalog } from "./catalog.js";
import { prepareLaunch } from "./launcher.js";

assert.equal(applyTemplate("Ask: {input}", "  hello  "), "Ask: hello");
assert.equal(
  appendEnhancers("Question", ["Use bullets."]),
  "Question\n\nUse bullets.",
);
assert.equal(isHttpUrl("https://example.com"), true);
assert.equal(isHttpUrl("javascript:alert(1)"), false);
assert.equal(
  getLaunchUrl(
    {
      url: "https://example.com",
      promptUrl: (prompt) => `https://x.test?q=${prompt}`,
    },
    "hello world",
  ),
  "https://x.test?q=hello%20world",
);
assert.equal(
  validateCatalog([{ id: "a" }], [{ id: "recipe", apps: ["a"] }]),
  true,
);
assert.throws(
  () => validateCatalog([{ id: "a" }, { id: "a" }], []),
  /Duplicate/,
);
assert.throws(
  () => validateCatalog([{ id: "a" }], [{ id: "recipe", apps: ["missing"] }]),
  /Unknown/,
);
const writes = [];
{
  const result = prepareLaunch({ url: "https://site.test" }, "prompt", {
    writeText: async (text) => writes.push(text),
  });
  assert.equal(result.url, "https://site.test");
  assert.equal(result.mode, "paste");
  assert.equal(await result.copied, true);
  assert.deepEqual(writes, ["prompt"]);
}
{
  const result = prepareLaunch({ url: "https://site.test" }, "prompt", {
    writeText: async () => {
      throw new Error("blocked");
    },
  });
  assert.equal(await result.copied, false);
}
{
  // No clipboard API at all (e.g. insecure context) must not throw.
  const result = prepareLaunch(
    { url: "https://site.test" },
    "prompt",
    undefined,
  );
  assert.equal(await result.copied, false);
}
assert.deepEqual(
  prepareLaunch(
    {
      url: "https://site.test",
      promptUrl: (text) => `https://site.test?q=${text}`,
    },
    "hello world",
  ),
  { url: "https://site.test?q=hello%20world", mode: "deep-link" },
);

{
  const {
    MAX_LINK_LENGTH,
    ensureInputSlot,
    fillTemplate,
    humanizeVariable,
    templateVariables,
  } = await import("./prompt.js");
  assert.deepEqual(
    templateVariables("In {language}, {input} for {audience} in {language}"),
    ["language", "audience"],
  );
  assert.equal(humanizeVariable("target_language"), "Target language");
  // Every {input} is filled; empty fields stay visible as [name].
  assert.equal(
    fillTemplate("{input} / {input} in {language} for {who}", " x ", {
      language: "Go",
    }),
    "x / x in Go for [who]",
  );
  assert.equal(ensureInputSlot("Summarize"), "Summarize\n\n{input}");
  assert.equal(ensureInputSlot("A {input} B"), "A {input} B");

  // A prompt too long for a link is copied instead of deep-linked.
  const tool = {
    url: "https://site.test",
    promptUrl: (text) => `https://site.test?q=${text}`,
  };
  const long = prepareLaunch(tool, "a".repeat(MAX_LINK_LENGTH), {
    writeText: async () => {},
  });
  assert.equal(long.mode, "paste");
  assert.equal(long.tooLong, true);
  assert.equal(long.url, "https://site.test");
  assert.equal(await long.copied, true);
}

console.log("prompt utilities: ok");

import { filterGroup, scoreMatch } from "./palette.js";
import { applyOrder, initialOrder, moveWithinGroup } from "./toolPrefs.js";
{
  assert.equal(scoreMatch("gem", ["Gemini"]), 3);
  assert.equal(scoreMatch("pres", ["Build presentation"]), 2);
  assert.equal(scoreMatch("ent", ["Build presentation"]), 1);
  assert.equal(scoreMatch("zzz", ["Gemini"]), 0);
  assert.equal(scoreMatch("  ", ["anything"]), 1);
  const items = [
    { id: "a", keywords: ["Design UI", "figma"] },
    { id: "b", keywords: ["Build presentation", "slides"] },
    { id: "c", keywords: ["Slack"] },
  ];
  // Both start with "sl" via a keyword, so ties keep catalog order.
  assert.deepEqual(
    filterGroup(items, "sl").map((x) => x.id),
    ["b", "c"],
  );
  assert.deepEqual(
    filterGroup(items, "", 2).map((x) => x.id),
    ["a", "b"],
  );
}
{
  const tools = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "new" }];
  assert.deepEqual(
    applyOrder(tools, ["c", "a", "gone"]).map((t) => t.id),
    ["c", "a", "b", "new"],
  );
  const group = (id) => (id === "x" ? "fill" : "paste");
  // "b" skips over "x" from the other group and swaps with "a".
  assert.deepEqual(moveWithinGroup(["a", "x", "b"], "b", -1, group), [
    "b",
    "x",
    "a",
  ]);
  assert.deepEqual(moveWithinGroup(["a", "b"], "a", -1, group), ["a", "b"]);
  assert.deepEqual(initialOrder(tools, ["c"]), ["c", "a", "b", "new"]);
}
{
  const { historyEntry } = await import("./launcher.js");
  assert.equal(typeof historyEntry("hi").createdAt, "number");
}
{
  const { hydrateCustomTool, isValidToolAddress, storableTool } =
    await import("./customTools.js");
  const { getLaunchUrl } = await import("./prompt.js");
  assert.equal(isValidToolAddress("https://x.test/?q={prompt}"), true);
  assert.equal(isValidToolAddress("javascript:alert({prompt})"), false);
  assert.equal(isValidToolAddress("not a url"), false);

  const deep = hydrateCustomTool({
    id: "c1",
    name: "Bing",
    urlTemplate: "https://www.bing.com/search?q={prompt}",
  });
  assert.equal(deep.url, "https://www.bing.com");
  assert.equal(
    getLaunchUrl(deep, "a b&c"),
    "https://www.bing.com/search?q=a%20b%26c",
  );
  assert.deepEqual(storableTool(deep), {
    id: "c1",
    name: "Bing",
    icon: undefined,
    urlTemplate: "https://www.bing.com/search?q={prompt}",
  });

  // Tools saved by older versions only have url.
  const plain = hydrateCustomTool({
    id: "c2",
    name: "X",
    url: "https://x.test",
  });
  assert.equal(plain.promptUrl, undefined);
  assert.equal(plain.category, "Custom");
  assert.equal(
    hydrateCustomTool({ id: "c3", name: "Bad", url: "ftp://x" }),
    null,
  );
}
{
  const { filterPrompts, findSaved } = await import("./library.js");
  const list = [
    { text: "Explain React hooks" },
    { text: "Debug this Python error" },
  ];
  assert.deepEqual(filterPrompts(list, "react HOOKS"), [list[0]]);
  assert.deepEqual(filterPrompts(list, "  "), list);
  assert.deepEqual(filterPrompts(list, "python react"), []);
  const saved = [{ text: "hi", templateId: "debug" }, { text: "hi" }];
  assert.equal(findSaved(saved, " hi ", "debug"), saved[0]);
  assert.equal(findSaved(saved, "hi"), saved[1]);
  assert.equal(findSaved(saved, "hi", "other"), undefined);
}
console.log("palette + ordering + history: ok");
console.log("custom tools + library: ok");
{
  const { buildShareUrl, createBackup, parseBackup, readSharedPrompt } =
    await import("./backup.js");
  const store = {
    savedPrompts: [{ id: "1", text: "hi" }],
    theme: "light",
    junk: 1,
  };
  const backup = createBackup(
    (k) => store[k],
    new Date("2026-12-25T00:00:00Z"),
  );
  assert.deepEqual(backup.data, {
    savedPrompts: [{ id: "1", text: "hi" }],
    theme: "light",
  });
  assert.equal(backup.exportedAt, "2026-12-25T00:00:00.000Z");

  const parsed = parseBackup(JSON.stringify(backup));
  assert.equal(parsed.ok, true);
  assert.equal(parsed.summary.savedPrompts, 1);
  // Wrong types and unknown keys are dropped, not restored.
  const bad = parseBackup(
    JSON.stringify({
      app: "lazy-dev",
      version: 1,
      data: { favorites: "x", theme: "neon", evil: [1], history: [] },
    }),
  );
  assert.deepEqual(bad.data, { history: [] });
  assert.equal(parseBackup("not json").ok, false);
  assert.equal(
    parseBackup(JSON.stringify({ app: "other", data: {} })).ok,
    false,
  );
  assert.equal(
    parseBackup(JSON.stringify({ app: "lazy-dev", version: 2, data: {} })).ok,
    false,
  );

  assert.equal(
    buildShareUrl("https://x.test", "a b&c"),
    "https://x.test/?prompt=a%20b%26c",
  );
  assert.equal(buildShareUrl("https://x.test", "a".repeat(9000)), null);
  assert.equal(readSharedPrompt("?prompt=a%20b%26c"), "a b&c");
  assert.equal(readSharedPrompt("?other=1"), null);
}
console.log("backup + share: ok");
{
  // The CSP allows only scripts from this site, so index.html must not
  // contain inline scripts: they would be silently blocked in production.
  const { readFileSync } = await import("node:fs");
  const html = readFileSync(
    new URL("../../index.html", import.meta.url),
    "utf8",
  );
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>/g)];
  assert.equal(inline.length, 0, "index.html must not have inline <script>");
  const vercel = JSON.parse(
    readFileSync(new URL("../../vercel.json", import.meta.url), "utf8"),
  );
  const csp = vercel.headers[0].headers.find(
    (h) => h.key === "Content-Security-Policy",
  ).value;
  assert.match(csp, /script-src 'self';/);
}
console.log("csp: ok");
{
  const {
    loadHistory,
    loadSaved,
    loadStrings,
    loadTemplates,
    loadTools,
    loadEnhancers,
    loadText,
  } = await import("./stored.js");
  const { hydrateCustomTool } = await import("./customTools.js");
  // Junk from a bad backup or hand edit must never throw or survive.
  for (const junk of [null, 5, "x", {}, [1, null, "", {}, []]]) {
    assert.doesNotThrow(() => {
      loadHistory(junk);
      loadSaved(junk);
      loadStrings(junk);
      loadTemplates(junk);
      loadTools(junk);
    });
  }
  assert.deepEqual(loadStrings(["a", "a", 3, "", "b"]), ["a", "b"]);
  const history = loadHistory([
    "old string",
    { id: "1", text: "hi" },
    { text: 3 },
  ]);
  assert.equal(history.length, 2);
  assert.equal(history[0].text, "old string");
  assert.equal(history[1].createdAt, 0);
  const saved = loadSaved([
    {
      id: "s",
      text: "t",
      templateId: "debug",
      vars: { a: "1", b: 2 },
      extras: ["x", 1],
    },
    { id: "s", text: "dupe id" },
  ]);
  assert.deepEqual(saved, [
    {
      id: "s",
      text: "t",
      createdAt: 0,
      templateId: "debug",
      vars: { a: "1" },
      extras: ["x"],
    },
  ]);
  // Custom entries can't take over built-in ids.
  assert.equal(
    loadTemplates([{ id: "debug", title: "x", template: "y" }], ["debug"])
      .length,
    0,
  );
  assert.equal(
    loadTools(
      [{ id: "chatgpt", name: "x", url: "https://x.test" }],
      ["chatgpt"],
    ).length,
    0,
  );
  assert.deepEqual(
    loadEnhancers(["Keep it concise.", "Mine"], ["Keep it concise."]),
    ["Mine"],
  );
  assert.equal(loadText(4, "chatgpt"), "chatgpt");
  // {prompt} in the host name no longer throws while working out the home page.
  assert.equal(
    hydrateCustomTool({
      id: "c",
      name: "n",
      url: "https://{prompt}.example.com",
    }).url,
    "https://x.example.com",
  );
}
console.log("stored data loaders: ok");
