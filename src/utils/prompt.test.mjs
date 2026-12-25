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
console.log("palette + ordering + history: ok");
