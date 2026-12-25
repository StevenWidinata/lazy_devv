import { useEffect, useMemo, useRef, useState } from "react";
import { FileText, History, Layers, Search, Star } from "lucide-react";
import BrandIcon from "./BrandIcon";
import Dialog from "./Dialog";
import { hasKeyboard } from "./utils/keys";
import { filterGroup } from "./utils/palette";

function Keys({ keys }) {
  return (
    <span className="flex shrink-0 items-center gap-1">
      {keys.map((key) => (
        <kbd key={key} className="keycap">
          {key}
        </kbd>
      ))}
    </span>
  );
}

function ItemIcon({ item }) {
  if (item.tool) return <BrandIcon tool={item.tool} />;
  const Icon = item.icon;
  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-raised text-fg-2"
    >
      <Icon size={16} strokeWidth={1.5} />
    </span>
  );
}

function PaletteBody({ groups: buildGroups, onClose }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef(null);
  const groups = useMemo(() => buildGroups(query), [buildGroups, query]);
  const flat = groups.flatMap((group) => group.items);

  useEffect(() => {
    listRef.current
      ?.querySelector(`#palette-item-${active}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function run(item) {
    if (!item) return;
    // Runs inside the click/keydown, so a new tab opened here isn't blocked.
    item.run();
    onClose();
  }

  function onKeyDown(event) {
    if (event.key === "ArrowDown" && flat.length) {
      event.preventDefault();
      setActive((i) => (i + 1) % flat.length);
    } else if (event.key === "ArrowUp" && flat.length) {
      event.preventDefault();
      setActive((i) => (i - 1 + flat.length) % flat.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run(flat[active]);
    }
  }

  let index = -1;
  return (
    <>
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Search
          size={18}
          strokeWidth={1.5}
          aria-hidden="true"
          className="shrink-0 text-fg-3"
        />
        <input
          autoFocus
          id="palette-input"
          name="palette"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-autocomplete="list"
          aria-activedescendant={
            flat[active] ? `palette-item-${active}` : undefined
          }
          aria-label="Search apps, AIs, templates and commands"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="Search apps, AIs, templates and commands…"
          className="h-14 min-w-0 flex-1 bg-transparent text-base text-fg outline-none placeholder:text-fg-3"
        />
        {hasKeyboard && <kbd className="keycap">Esc</kbd>}
      </div>
      <div
        ref={listRef}
        id="palette-list"
        role="listbox"
        aria-label="Results"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2"
      >
        {flat.length === 0 && (
          <p className="px-3 py-6 text-center text-sm text-fg-2">
            Nothing matches “{query.trim()}”. Try an app name, an AI or a task
            like slides
          </p>
        )}
        {groups.map(
          (group) =>
            group.items.length > 0 && (
              <div
                key={group.id}
                role="group"
                aria-labelledby={`palette-group-${group.id}`}
                className="pb-2"
              >
                <p
                  id={`palette-group-${group.id}`}
                  className="px-2 pb-1 pt-2 text-xs text-fg-3"
                >
                  {group.title}
                </p>
                {group.items.map((item) => {
                  index += 1;
                  const i = index;
                  return (
                    <button
                      type="button"
                      tabIndex={-1}
                      key={item.id}
                      id={`palette-item-${i}`}
                      role="option"
                      aria-selected={i === active}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => i !== active && setActive(i)}
                      onClick={() => run(item)}
                      className={`flex h-11 w-full items-center gap-3 rounded-lg px-2 text-left text-sm ${
                        i === active ? "bg-raised" : ""
                      }`}
                    >
                      <ItemIcon item={item} />
                      <span className="min-w-0 flex-1 truncate">
                        {item.label}
                      </span>
                      {item.keys && hasKeyboard ? (
                        <Keys keys={item.keys} />
                      ) : (
                        item.meta && (
                          <span className="shrink-0 text-xs text-fg-3">
                            {item.meta}
                          </span>
                        )
                      )}
                    </button>
                  );
                })}
              </div>
            ),
        )}
      </div>
      {hasKeyboard && (
        <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-xs text-fg-3">
          <span className="flex items-center gap-1.5">
            <Keys keys={["↑", "↓"]} /> to move
          </span>
          <span className="flex items-center gap-1.5">
            <Keys keys={["↵"]} /> to run
          </span>
        </div>
      )}
    </>
  );
}

export default function CommandPalette({
  open,
  onClose,
  actions,
  sendTools,
  templates,
  history,
  saved,
  apps,
  recipes,
  onSend,
  onApplyTemplate,
  onReuse,
  onOpenApp,
  onOpenRecipe,
}) {
  const buildGroups = useMemo(() => {
    // A command can always be found by its own name, not only its keywords.
    const commands = actions.map((action) => ({
      ...action,
      keywords: [action.label, ...(action.keywords || [])],
    }));
    const send = sendTools.map((tool) => ({
      id: `send-${tool.id}`,
      tool,
      label: tool.name,
      meta: tool.promptUrl ? "Fills in prompt" : "Copy, then paste",
      keywords: [tool.name, tool.category, ...(tool.aliases || []), "send ai"],
      run: () => onSend(tool),
    }));
    const tpl = templates.map((template) => ({
      id: `tpl-${template.id}`,
      icon: FileText,
      label: template.title,
      meta: "Template",
      keywords: [template.title, template.category, "template"],
      run: () => onApplyTemplate(template),
    }));
    const recent = history.map((item) => ({
      id: `recent-${item.id}`,
      icon: History,
      label: item.text,
      keywords: [item.text],
      run: () => onReuse(item),
    }));
    const keep = saved.map((item) => ({
      id: `saved-${item.id}`,
      icon: Star,
      label: item.text,
      keywords: [item.text],
      run: () => onReuse(item),
    }));
    const app = apps.map((tool) => ({
      id: `app-${tool.id}`,
      tool,
      label: tool.name,
      meta: tool.category,
      keywords: [tool.name, tool.category, ...(tool.aliases || [])],
      run: () => onOpenApp(tool),
    }));
    const packs = recipes.map((recipe) => ({
      id: `pack-${recipe.id}`,
      icon: Layers,
      label: recipe.title,
      meta: "Pack",
      keywords: [recipe.title, recipe.description, ...recipe.aliases],
      run: () => onOpenRecipe(recipe),
    }));
    return (query) => {
      const empty = !query.trim();
      return [
        {
          id: "actions",
          title: "Commands",
          items: filterGroup(commands, query, empty ? 8 : 4),
        },
        {
          id: "send",
          title: "Send prompt to",
          items: filterGroup(send, query, empty ? 5 : 6),
        },
        {
          id: "recent",
          title: "Recent prompts",
          items: filterGroup(recent, query, empty ? 3 : 4),
        },
        {
          id: "saved",
          title: "Saved prompts",
          items: filterGroup(keep, query, empty ? 3 : 4),
        },
        {
          id: "templates",
          title: "Templates",
          items: empty ? [] : filterGroup(tpl, query, 4),
        },
        {
          id: "apps",
          title: "Apps",
          items: empty ? [] : filterGroup(app, query, 6),
        },
        {
          id: "packs",
          title: "Workspace packs",
          items: empty ? [] : filterGroup(packs, query, 4),
        },
      ];
    };
  }, [
    actions,
    sendTools,
    templates,
    history,
    saved,
    apps,
    recipes,
    onSend,
    onApplyTemplate,
    onReuse,
    onOpenApp,
    onOpenRecipe,
  ]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      ariaLabel="Command palette"
      placement="top"
      width="max-w-xl"
      hideHeader
    >
      <PaletteBody groups={buildGroups} onClose={onClose} />
    </Dialog>
  );
}
