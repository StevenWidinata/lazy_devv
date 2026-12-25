// Sorts tools by a saved id order. Tools missing from it (new defaults or
// newly added custom tools) keep their catalog order after the known ones.
export function applyOrder(tools, order) {
  const rank = new Map(order.map((id, i) => [id, i]));
  return tools
    .map((tool, index) => ({ tool, index, rank: rank.get(tool.id) }))
    .sort((a, b) => {
      if (a.rank !== undefined && b.rank !== undefined) return a.rank - b.rank;
      if (a.rank !== undefined) return -1;
      if (b.rank !== undefined) return 1;
      return a.index - b.index;
    })
    .map((entry) => entry.tool);
}

// Moves an id one step up (-1) or down (1), skipping ids from other groups,
// so a tool only ever swaps with its visible neighbour.
export function moveWithinGroup(ids, id, direction, groupOf) {
  const from = ids.indexOf(id);
  if (from === -1) return ids;
  const group = groupOf(id);
  for (let to = from + direction; to >= 0 && to < ids.length; to += direction) {
    if (groupOf(ids[to]) !== group) continue;
    const next = [...ids];
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  }
  return ids;
}

// First-run order: earlier pins (from before reordering existed) go first.
export function initialOrder(tools, pinned) {
  return [
    ...tools.filter((tool) => pinned.includes(tool.id)),
    ...tools.filter((tool) => !pinned.includes(tool.id)),
  ].map((tool) => tool.id);
}
