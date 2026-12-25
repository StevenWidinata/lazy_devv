import { useState } from "react";

const SIZES = {
  sm: "h-5 w-5 rounded-[5px] text-[8px]",
  md: "h-8 w-8 rounded-lg text-[10px]",
};

export default function BrandIcon({ tool, size = "md" }) {
  const [failed, setFailed] = useState(false);
  let domain = "";
  try {
    domain = new URL(tool.url).hostname;
  } catch {
    // Fall through to the text mark.
  }
  const px = size === "sm" ? 20 : 32;
  const showImage = domain && !failed;

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-line bg-raised font-mono font-medium text-fg-2 ${SIZES[size]}`}
    >
      {showImage ? (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`}
          alt=""
          width={px}
          height={px}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
        />
      ) : (
        (tool.icon || tool.name.slice(0, 2)).slice(0, 3)
      )}
    </span>
  );
}
