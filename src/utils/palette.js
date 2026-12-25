// Ranks how well a query matches any of an item's keywords.
// 3: a keyword starts with the query, 2: a word inside one does, 1: it appears
// anywhere, 0: no match. An empty query matches everything with 1.
export function scoreMatch(query, keywords) {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  let best = 0;
  for (const keyword of keywords) {
    const text = String(keyword || "").toLowerCase();
    if (!text) continue;
    if (text.startsWith(q)) return 3;
    if (text.split(/[\s\-.,/]+/).some((word) => word.startsWith(q))) best = 2;
    else if (best < 1 && text.includes(q)) best = 1;
  }
  return best;
}

// Filters and ranks one group; ties keep their original order.
export function filterGroup(items, query, limit = Infinity) {
  return items
    .map((item, index) => ({
      item,
      index,
      score: scoreMatch(query, item.keywords),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map((entry) => entry.item);
}
