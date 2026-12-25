export function validateCatalog(tools, recipes) {
  const ids = new Set();
  for (const tool of tools) {
    if (ids.has(tool.id)) throw new Error(`Duplicate tool id: ${tool.id}`);
    ids.add(tool.id);
  }
  for (const recipe of recipes) {
    for (const id of recipe.apps) {
      if (!ids.has(id))
        throw new Error(`Unknown tool "${id}" in recipe "${recipe.id}"`);
    }
  }
  return true;
}
