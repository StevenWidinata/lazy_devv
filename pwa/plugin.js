import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// Emits sw.js with the exact list of built files, and a version that changes
// whenever any of them does, so each deploy installs cleanly.
export default function serviceWorker() {
  return {
    name: "lazy-dev-service-worker",
    apply: "build",
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle)
        .filter((name) => !name.endsWith(".map") && name !== "sw.js")
        // Fonts for scripts the page doesn't use stay out of the precache;
        // the browser only downloads them if such text appears.
        .filter((name) => !/(cyrillic|vietnamese|symbols|greek)/.test(name));
      const statics = [
        "/theme.js",
        "/manifest.webmanifest",
        "/favicon.svg",
        "/icons/icon-192.png",
        "/icons/apple-touch-icon.png",
      ];
      const precache = [
        "/",
        ...files.filter((n) => n !== "index.html").map((n) => `/${n}`),
        ...statics,
      ];
      const version = createHash("sha256")
        .update(precache.join("\n"))
        .update(
          files
            .map((n) => String(bundle[n].code ?? bundle[n].source ?? ""))
            .join(""),
        )
        .digest("hex")
        .slice(0, 12);
      const template = readFileSync(
        new URL("./sw.js", import.meta.url),
        "utf8",
      );
      const source = template
        .replaceAll("__VERSION__", version)
        .replaceAll("__PRECACHE__", JSON.stringify(precache, null, 2));
      if (source.includes("__")) this.error("sw.js still has a placeholder");
      this.emitFile({ type: "asset", fileName: "sw.js", source });
    },
  };
}
