import { isHttpUrl } from "./prompt.js";

export const PROMPT_TOKEN = "{prompt}";

// A tool address is valid when it is http(s), with or without {prompt} in it.
export function isValidToolAddress(address) {
  const value = String(address || "").trim();
  return isHttpUrl(value.split(PROMPT_TOKEN).join("test"));
}

// Turns a saved custom tool into a catalog tool. An address containing
// {prompt} becomes a deep link; the site's home is used for its icon and for
// prompts too long for a link.
export function hydrateCustomTool(stored) {
  const address = String(stored.urlTemplate || stored.url || "").trim();
  if (!isValidToolAddress(address)) return null;
  const base = { ...stored, category: "Custom" };
  if (!address.includes(PROMPT_TOKEN)) return { ...base, url: address };
  // {prompt} can sit anywhere, even in the host name, so the home page is
  // worked out with a stand-in value rather than with the token removed.
  const home = new URL(address.split(PROMPT_TOKEN).join("x")).origin;
  return {
    ...base,
    url: home,
    urlTemplate: address,
    promptUrl: (encoded) => address.split(PROMPT_TOKEN).join(encoded),
  };
}

// What gets stored: plain data only, never the generated function.
export function storableTool(tool) {
  const { id, name, icon } = tool;
  return tool.urlTemplate
    ? { id, name, icon, urlTemplate: tool.urlTemplate }
    : { id, name, icon, url: tool.url };
}
