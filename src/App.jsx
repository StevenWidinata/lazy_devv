import { useEffect, useRef, useState } from "react";
import { Moon, Sun } from "lucide-react";
import AppsSection from "./AppsSection";
import CommandBar from "./CommandBar";
import CustomTools from "./CustomTools";
import MobileDock from "./MobileDock";
import PromptComposer from "./PromptComposer";
import RecentPrompts from "./RecentPrompts";
import RecipePacks from "./RecipePacks";
import SendPanel from "./SendPanel";
import Toast from "./Toast";
import { defaultTools } from "./data/aiTools";
import { enhancers, promptTemplates } from "./data/promptTemplates";
import { recipes } from "./data/recipes";
import { validateCatalog } from "./utils/catalog";
import { historyEntry, prepareLaunch } from "./utils/launcher";
import { appendEnhancers, applyTemplate } from "./utils/prompt";
import { getStoredValue, setStoredValue } from "./utils/storage";

// Catch broken catalog edits during development, once, not on every render.
if (import.meta.env.DEV) validateCatalog(defaultTools, recipes);

const DOCK_DEFAULTS = ["chatgpt", "claude", "gemini", "perplexity"];
const isPromptTool = (tool) =>
  ["AI", "Search", "Code", "Image", "Custom"].includes(tool.category);
const pinnedFirst = (list, pinned) => [
  ...list.filter((tool) => pinned.includes(tool.id)),
  ...list.filter((tool) => !pinned.includes(tool.id)),
];

function Mark() {
  return (
    <svg width="28" height="28" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="var(--accent)" />
      <path d="M20 14h9v27h16v9H20z" fill="var(--accent-ink)" />
    </svg>
  );
}

export default function App() {
  const promptRef = useRef(null);
  const sendRef = useRef(null);
  const [prompt, setPrompt] = useState("");
  const [template, setTemplate] = useState(null);
  const [extras, setExtras] = useState([]);
  const [favorites, setFavorites] = useState(() =>
    getStoredValue("favorites", []),
  );
  const [history, setHistory] = useState(() =>
    getStoredValue("history", []).map((x) =>
      typeof x === "string" ? historyEntry(x) : x,
    ),
  );
  const [custom, setCustom] = useState(() => getStoredValue("tools", []));
  const [notice, setNoticeState] = useState(null);
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains("theme-light")
      ? "light"
      : "dark",
  );
  const [recipe, setRecipe] = useState(null);
  const [recipeFocus, setRecipeFocus] = useState(0);
  const [sendVisible, setSendVisible] = useState(false);

  const tools = [...defaultTools, ...custom];
  const base = template
    ? applyTemplate(template.template, prompt || "[paste your content here]")
    : prompt;
  const output = appendEnhancers(base, extras);
  const promptTools = pinnedFirst(tools.filter(isPromptTool), favorites);
  const apps = pinnedFirst(
    tools.filter((tool) => !isPromptTool(tool)),
    favorites,
  );
  const dockTools = [
    ...promptTools.filter((tool) => favorites.includes(tool.id)),
    ...DOCK_DEFAULTS.map((id) => tools.find((tool) => tool.id === id)),
  ]
    .filter(Boolean)
    .filter((tool, i, all) => all.indexOf(tool) === i)
    .slice(0, 4);

  const notify = (text, action) =>
    setNoticeState({ id: Date.now(), text, action });

  useEffect(() => {
    setStoredValue("favorites", favorites);
    setStoredValue("history", history);
    setStoredValue("tools", custom);
  }, [favorites, history, custom]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("theme-dark", theme === "dark");
    root.classList.toggle("theme-light", theme === "light");
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#141415" : "#fafafa");
  }, [theme]);

  useEffect(() => {
    const fn = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && tag !== "TEXTAREA" && tag !== "INPUT") {
        e.preventDefault();
        promptRef.current?.focus();
      }
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(
      () => setNoticeState(null),
      notice.action ? 6000 : 3500,
    );
    return () => window.clearTimeout(id);
  }, [notice]);

  // The phone dock only shows while the send list is off screen.
  useEffect(() => {
    const node = sendRef.current;
    if (!node || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) =>
      setSendVisible(entry.isIntersecting),
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    setStoredValue("theme", next);
  };
  const pin = (id) =>
    setFavorites((all) =>
      all.includes(id) ? all.filter((x) => x !== id) : [...all, id],
    );
  const openApp = (tool) =>
    window.open(tool.url, "_blank", "noopener,noreferrer");

  function send(tool) {
    if (!prompt.trim() && !template) {
      openApp(tool);
      notify(`Opened ${tool.name} with no prompt`);
      return;
    }
    // Open in the same tick as the click so phone browsers don't block it.
    const result = prepareLaunch(tool, output);
    window.open(result.url, "_blank", "noopener,noreferrer");
    setHistory((all) =>
      [historyEntry(output), ...all.filter((x) => x.text !== output)].slice(
        0,
        20,
      ),
    );
    if (result.mode === "deep-link") {
      notify(`Sent to ${tool.name}`);
      return;
    }
    result.copied.then((ok) =>
      notify(
        ok
          ? `Prompt copied. Paste it into ${tool.name}`
          : `Couldn't copy the prompt. Use Copy, then paste it into ${tool.name}`,
      ),
    );
  }

  async function copy() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      notify("Prompt copied");
    } catch {
      notify("Couldn't copy. Select the text and copy it yourself");
    }
  }

  function clear() {
    const snapshot = { prompt, template, extras };
    setPrompt("");
    setTemplate(null);
    setExtras([]);
    notify("Prompt cleared", {
      label: "Undo",
      run: () => {
        setPrompt(snapshot.prompt);
        setTemplate(snapshot.template);
        setExtras(snapshot.extras);
      },
    });
  }

  function deletePrompt(item) {
    const index = history.findIndex((entry) => entry.id === item.id);
    setHistory((all) => all.filter((entry) => entry.id !== item.id));
    notify("Prompt deleted", {
      label: "Undo",
      run: () =>
        setHistory((all) => {
          const next = [...all];
          next.splice(index, 0, item);
          return next;
        }),
    });
  }

  function reusePrompt(item) {
    setPrompt(item.text);
    setTemplate(null);
    setExtras([]);
    promptRef.current?.focus();
    promptRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function addTool({ name, url }) {
    setCustom((all) => [
      ...all,
      {
        id: `custom-${Date.now()}`,
        name,
        url,
        category: "Custom",
        icon: name.slice(0, 2).toUpperCase(),
      },
    ]);
    notify(`${name} added to Send to`);
  }

  function removeTool(tool) {
    setCustom((all) => all.filter((x) => x.id !== tool.id));
    notify(`${tool.name} removed`, {
      label: "Undo",
      run: () => setCustom((all) => [...all, tool]),
    });
  }

  function openRecipe(item) {
    setRecipe(item);
    setRecipeFocus((n) => n + 1);
  }

  const dockVisible = Boolean(output) && !sendVisible;

  return (
    <div className="min-h-screen pb-24 lg:pb-0">
      <a
        href="#prompt"
        className="btn btn-primary fixed left-4 top-4 z-50 -translate-y-20 focus:translate-y-0"
      >
        Skip to prompt
      </a>
      <header className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-4 pt-4 sm:px-6 sm:pt-6 lg:flex-nowrap lg:gap-6">
        <a
          href="/"
          className="flex items-center gap-2.5 rounded-lg"
          aria-label="Lazy Dev, home"
        >
          <Mark />
          <span className="text-[17px] font-semibold" translate="no">
            Lazy Dev
          </span>
        </a>
        <div className="order-last w-full lg:order-none lg:ml-auto lg:max-w-md">
          <CommandBar
            tools={tools}
            recipes={recipes}
            onOpenTool={openApp}
            onOpenRecipe={openRecipe}
          />
        </div>
        <button
          type="button"
          className="btn btn-ghost icon-btn ml-auto lg:ml-0"
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          onClick={toggleTheme}
        >
          {theme === "dark" ? (
            <Sun size={18} strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Moon size={18} strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 pt-8 sm:px-6 sm:pt-12">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-medium leading-tight tracking-[-0.02em] sm:text-4xl">
            One prompt, every AI
          </h1>
          <p className="mt-2 text-base text-fg-2 [text-wrap:pretty] sm:text-lg">
            Write it once, shape it with a template, then send it to any AI
          </p>
        </div>

        <div className="mt-8 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_440px] lg:gap-6">
          <PromptComposer
            inputRef={promptRef}
            prompt={prompt}
            setPrompt={setPrompt}
            activeTemplate={template}
            setActiveTemplate={setTemplate}
            extras={extras}
            setExtras={setExtras}
            templates={promptTemplates}
            enhancers={enhancers}
            output={output}
            onCopy={copy}
            onClear={clear}
          />
          <SendPanel
            ref={sendRef}
            tools={promptTools}
            pinned={favorites}
            onPin={pin}
            onSend={send}
            hasPrompt={Boolean(output)}
          />
          <div className="lg:col-start-1 lg:row-start-2">
            <RecentPrompts
              history={history}
              onUse={reusePrompt}
              onDelete={deletePrompt}
            />
          </div>
        </div>

        <AppsSection
          apps={apps}
          pinned={favorites}
          onPin={pin}
          onOpen={openApp}
        />

        <RecipePacks
          recipes={recipes}
          tools={tools}
          activeRecipe={recipe}
          setActiveRecipe={setRecipe}
          focusToken={recipeFocus}
        />

        <div className="mt-12 max-w-xl pb-12">
          <CustomTools custom={custom} onAdd={addTool} onRemove={removeTool} />
        </div>
      </main>

      <MobileDock
        visible={dockVisible}
        tools={dockTools}
        onSend={send}
        onCopy={copy}
        onMore={() =>
          sendRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
        }
      />
      <Toast
        notice={notice}
        raised={dockVisible}
        onDismiss={() => setNoticeState(null)}
      />
    </div>
  );
}
