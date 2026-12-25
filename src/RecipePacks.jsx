import { useEffect, useRef } from "react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import BrandIcon from "./BrandIcon";

export default function RecipePacks({
  recipes,
  tools,
  activeRecipe,
  setActiveRecipe,
  focusToken,
}) {
  const refs = useRef({});
  const byId = Object.fromEntries(tools.map((tool) => [tool.id, tool]));

  // When a pack is chosen from search, bring it into view.
  useEffect(() => {
    if (!focusToken || !activeRecipe) return;
    refs.current[activeRecipe.id]?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, [focusToken, activeRecipe]);

  return (
    <section aria-labelledby="packs-title" className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="packs-title" className="section-title">
          Workspace packs
        </h2>
        <p className="text-sm text-fg-2">The set of tools for one job</p>
      </div>
      <ul className="mt-4 grid items-start gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((recipe) => {
          const open = activeRecipe?.id === recipe.id;
          const packTools = recipe.apps.map((id) => byId[id]).filter(Boolean);
          return (
            <li
              key={recipe.id}
              ref={(node) => {
                refs.current[recipe.id] = node;
              }}
              className={`card overflow-hidden transition-colors duration-150 ease-out ${open ? "border-line-strong" : ""}`}
            >
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`pack-${recipe.id}`}
                onClick={() => setActiveRecipe(open ? null : recipe)}
                className="flex w-full items-start gap-3 p-4 text-left transition-colors duration-150 ease-out hover:bg-raised"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{recipe.title}</span>
                  <span className="mt-0.5 block text-sm text-fg-2">
                    {recipe.description.replace(/\.$/, "")}
                  </span>
                  <span className="mt-3 flex gap-1.5">
                    {packTools.map((tool) => (
                      <BrandIcon key={tool.id} tool={tool} size="sm" />
                    ))}
                  </span>
                </span>
                <ChevronDown
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className={`mt-1 shrink-0 text-fg-3 transition-transform duration-200 ease-out ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open && (
                <div
                  id={`pack-${recipe.id}`}
                  className="border-t border-line p-2"
                >
                  <p className="px-2 pb-2 pt-1 text-xs text-fg-3">
                    Browsers allow one new tab per click, so open each one
                  </p>
                  <ul className="grid gap-1">
                    {packTools.map((tool) => (
                      <li key={tool.id}>
                        <a
                          href={tool.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex h-11 items-center gap-3 rounded-lg px-2 text-sm transition-colors duration-150 ease-out hover:bg-raised"
                        >
                          <BrandIcon tool={tool} />
                          <span
                            className="min-w-0 flex-1 truncate"
                            translate="no"
                          >
                            {tool.name}
                          </span>
                          <ArrowUpRight
                            size={16}
                            strokeWidth={1.5}
                            aria-hidden="true"
                            className="text-fg-3"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
