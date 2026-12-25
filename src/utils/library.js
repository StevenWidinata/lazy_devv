export const MAX_SAVED = 200;

// Case-insensitive search over prompt text; every word must appear.
export function filterPrompts(list, query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return list;
  return list.filter((item) => {
    const text = item.text.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}

// A saved prompt matches when its text and template are the same.
export function findSaved(saved, text, templateId = null) {
  const clean = text.trim();
  return saved.find(
    (item) => item.text === clean && (item.templateId || null) === templateId,
  );
}
