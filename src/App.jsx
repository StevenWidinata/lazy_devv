import { useEffect, useRef, useState } from "react";
import {
  Copy,
  CopyPlus,
  CornerDownLeft,
  Download,
  FilePlus,
  Link2,
  MonitorDown,
  Keyboard,
  Moon,
  PenLine,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import AppsSection from "./AppsSection";
import CommandPalette from "./CommandPalette";
import CustomizeDialog from "./CustomizeDialog";
import CustomTools from "./CustomTools";
import DataCard from "./DataCard";
import MobileDock from "./MobileDock";
import PromptComposer from "./PromptComposer";
import QueueBar from "./QueueBar";
import PromptLibrary from "./PromptLibrary";
import RecipePacks from "./RecipePacks";
import SendPanel from "./SendPanel";
import ShortcutsDialog from "./ShortcutsDialog";
import TemplateDialog from "./TemplateDialog";
import Toast from "./Toast";
import { defaultTools } from "./data/aiTools";
import { enhancers, promptTemplates } from "./data/promptTemplates";
import { recipes } from "./data/recipes";
import { validateCatalog } from "./utils/catalog";
import { historyEntry, prepareLaunch } from "./utils/launcher";
import {
  appendEnhancers,
  ensureInputSlot,
  fillTemplate,
  templateVariables,
} from "./utils/prompt";
import {
  BACKUP_KEYS,
  buildShareUrl,
  createBackup,
  readSharedPrompt,
} from "./utils/backup";
import { hydrateCustomTool, storableTool } from "./utils/customTools";
import { hasKeyboard, isTyping, modKey } from "./utils/keys";
import { MAX_SAVED, findSaved } from "./utils/library";
import { getStoredValue, setStoredValue } from "./utils/storage";
import {
  loadEnhancers,
  loadHistory,
  loadSaved,
  loadStrings,
  loadTemplates,
  loadText,
  loadTools,
} from "./utils/stored";
import { applyOrder, initialOrder, moveWithinGroup } from "./utils/toolPrefs";

// Catch broken catalog edits during development, once, not on every render.
if (import.meta.env.DEV) validateCatalog(defaultTools, recipes);

const DEFAULT_AI = "chatgpt";
const isPromptTool = (tool) =>
  ["AI", "Search", "Code", "Image", "Custom"].includes(tool.category);
const builtInToolIds = defaultTools.map((tool) => tool.id);
const builtInTemplateIds = promptTemplates.map((t) => t.id);
const seedOrder = (pins) =>
  initialOrder(defaultTools.filter(isPromptTool), loadStrings(pins));
const loadOrder = (value) =>
  Array.isArray(value)
    ? loadStrings(value)
    : seedOrder(getStoredValue("favorites", []));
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
  // A shared link (?prompt=...) opens with that prompt filled in.
  const [sharedPrompt] = useState(() =>
    readSharedPrompt(window.location.search),
  );
  const [prompt, setPrompt] = useState(sharedPrompt || "");
  const [installEvent, setInstallEvent] = useState(null);
  const [installed, setInstalled] = useState(
    () =>
      window.matchMedia?.("(display-mode: standalone)").matches ||
      window.navigator.standalone === true,
  );
  const [template, setTemplate] = useState(null);
  const [extras, setExtras] = useState([]);
  const [vars, setVars] = useState({});
  // Every stored value goes through a loader that drops malformed entries.
  const [customTemplates, setCustomTemplates] = useState(() =>
    loadTemplates(getStoredValue("customTemplates", []), builtInTemplateIds),
  );
  const [customEnhancers, setCustomEnhancers] = useState(() =>
    loadEnhancers(getStoredValue("customEnhancers", []), enhancers),
  );
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [picked, setPicked] = useState(null);
  const [queue, setQueue] = useState(null);
  const [favorites, setFavorites] = useState(() =>
    loadStrings(getStoredValue("favorites", [])),
  );
  const [history, setHistory] = useState(() =>
    loadHistory(getStoredValue("history", [])),
  );
  const [custom, setCustom] = useState(() =>
    loadTools(getStoredValue("tools", []), builtInToolIds),
  );
  const [saved, setSaved] = useState(() =>
    loadSaved(getStoredValue("savedPrompts", [])),
  );
  const [notice, setNoticeState] = useState(null);
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains("theme-light")
      ? "light"
      : "dark",
  );
  const [recipe, setRecipe] = useState(null);
  const [recipeFocus, setRecipeFocus] = useState(0);
  const [sendVisible, setSendVisible] = useState(false);
  const [dialog, setDialog] = useState(null);
  // Older versions pinned AIs instead of ordering them; pins seed the order.
  const [order, setOrder] = useState(() =>
    loadOrder(getStoredValue("aiOrder", null)),
  );
  const [hidden, setHidden] = useState(() =>
    loadStrings(getStoredValue("aiHidden", [])),
  );
  const [defaultId, setDefaultId] = useState(() =>
    loadText(getStoredValue("aiDefault", null), DEFAULT_AI),
  );

  const tools = [...defaultTools, ...custom];
  const allTemplates = [...promptTemplates, ...customTemplates];
  const allEnhancers = [...enhancers, ...customEnhancers];
  const base = template
    ? fillTemplate(
        template.template,
        prompt || "[paste your content here]",
        vars,
      )
    : prompt;
  const output = appendEnhancers(base, extras);
  const promptTools = applyOrder(tools.filter(isPromptTool), order);
  const shownTools = promptTools.filter((tool) => !hidden.includes(tool.id));
  const fills = shownTools.filter((tool) => tool.promptUrl);
  const pastes = shownTools.filter((tool) => !tool.promptUrl);
  const sendOrder = [...fills, ...pastes];
  const defaultTool =
    tools.find((tool) => tool.id === defaultId) || sendOrder[0] || null;
  const apps = pinnedFirst(
    tools.filter((tool) => !isPromptTool(tool)),
    favorites,
  );
  const dockTools = [defaultTool, ...sendOrder]
    .filter(Boolean)
    .filter((tool, i, all) => all.indexOf(tool) === i)
    .slice(0, 4);

  const notify = (text, action) =>
    setNoticeState({ id: Date.now(), text, action });

  useEffect(() => {
    setStoredValue("favorites", favorites);
    setStoredValue("history", history);
    setStoredValue("tools", custom.map(storableTool));
    setStoredValue("savedPrompts", saved);
    setStoredValue("aiOrder", order);
    setStoredValue("aiHidden", hidden);
    setStoredValue("aiDefault", defaultId);
    setStoredValue(
      "customTemplates",
      customTemplates.map(({ id, title, template }) => ({
        id,
        title,
        template,
      })),
    );
    setStoredValue("customEnhancers", customEnhancers);
  }, [
    favorites,
    history,
    custom,
    order,
    hidden,
    defaultId,
    customTemplates,
    customEnhancers,
    saved,
  ]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("theme-dark", theme === "dark");
    root.classList.toggle("theme-light", theme === "light");
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#141415" : "#fafafa");
  }, [theme]);

  // Another tab changed something: take its version, so the next save here
  // doesn't overwrite it with stale data.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.storageArea !== window.localStorage || !event.key) return;
      let value = null;
      try {
        value = event.newValue === null ? null : JSON.parse(event.newValue);
      } catch {
        return;
      }
      const apply = {
        favorites: () => setFavorites(loadStrings(value)),
        history: () => setHistory(loadHistory(value)),
        tools: () => setCustom(loadTools(value, builtInToolIds)),
        savedPrompts: () => setSaved(loadSaved(value)),
        customTemplates: () =>
          setCustomTemplates(loadTemplates(value, builtInTemplateIds)),
        customEnhancers: () =>
          setCustomEnhancers(loadEnhancers(value, enhancers)),
        aiOrder: () => setOrder(loadOrder(value)),
        aiHidden: () => setHidden(loadStrings(value)),
        aiDefault: () => setDefaultId(loadText(value, DEFAULT_AI)),
        theme: () => (value === "dark" || value === "light") && setTheme(value),
      }[event.key];
      apply?.();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // One listener for every shortcut; it reads fresh state through a ref.
  const latest = useRef(null);
  latest.current = { dialog, defaultTool, sendOrder, send, picked, togglePick };
  useEffect(() => {
    const onKey = (e) => {
      const { dialog, defaultTool, sendOrder, send, picked, togglePick } =
        latest.current;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        // Toggle the palette, but never close another open window with it.
        setDialog((d) => (d === "palette" ? null : d || "palette"));
        return;
      }
      if (dialog || e.repeat) return;
      if (mod && e.key === "Enter") {
        if (!defaultTool) return;
        e.preventDefault();
        send(defaultTool);
        return;
      }
      if (mod || e.altKey || isTyping(e.target)) return;
      if (e.key === "/") {
        e.preventDefault();
        promptRef.current?.focus();
      } else if (e.key === "?") {
        e.preventDefault();
        setDialog("shortcuts");
      } else if (/^[1-9]$/.test(e.key) && sendOrder[Number(e.key) - 1]) {
        e.preventDefault();
        const tool = sendOrder[Number(e.key) - 1];
        if (picked) togglePick(tool);
        else send(tool);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(
      () => setNoticeState(null),
      notice.action ? 6000 : 3500,
    );
    return () => window.clearTimeout(id);
  }, [notice]);

  useEffect(() => {
    if (!sharedPrompt) return;
    window.history.replaceState(null, "", window.location.pathname);
    setNoticeState({
      id: Date.now(),
      text: "Shared prompt loaded. Read it before you send it",
    });
  }, [sharedPrompt]);

  // Install prompt (Chromium) and online/offline notices.
  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setInstallEvent(event);
    };
    const onInstalled = () => {
      setInstallEvent(null);
      setInstalled(true);
    };
    const onOffline = () =>
      setNoticeState({
        id: Date.now(),
        text: "You're offline. Lazy Dev still works, but AI sites need a connection",
      });
    const onOnline = () =>
      setNoticeState({ id: Date.now(), text: "Back online" });
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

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
          ? result.tooLong
            ? `Too long for a link, so it was copied. Paste it into ${tool.name}`
            : `Prompt copied. Paste it into ${tool.name}`
          : `Couldn't copy the prompt. Use Copy, then paste it into ${tool.name}`,
      ),
    );
  }

  async function copy() {
    if (!output) {
      notify("Nothing to copy yet. Write a prompt first");
      return;
    }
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

  // Deferred so it runs after a closing dialog hands focus back.
  function focusPrompt() {
    window.setTimeout(() => {
      promptRef.current?.focus();
      promptRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 0);
  }

  // Saved prompts can carry their template, field values and add-ons.
  function reusePrompt(item) {
    const savedTemplate =
      item.templateId && allTemplates.find((t) => t.id === item.templateId);
    setPrompt(item.text);
    setTemplate(savedTemplate || null);
    if (savedTemplate && item.vars)
      setVars((all) => ({ ...all, ...item.vars }));
    setExtras(
      Array.isArray(item.extras)
        ? item.extras.filter((x) => allEnhancers.includes(x))
        : [],
    );
    focusPrompt();
  }

  const currentSaved = findSaved(saved, prompt, template?.id || null);

  function removeSaved(item, message = "Removed from saved") {
    const index = saved.findIndex((x) => x.id === item.id);
    setSaved((all) => all.filter((x) => x.id !== item.id));
    notify(message, {
      label: "Undo",
      run: () =>
        setSaved((all) => {
          const next = [...all];
          next.splice(index, 0, item);
          return next;
        }),
    });
  }

  function addSaved(entry) {
    setSaved((all) => [entry, ...all].slice(0, MAX_SAVED));
    notify("Saved to your prompts");
  }

  function toggleSaveCurrent() {
    if (currentSaved) return removeSaved(currentSaved);
    const fields = template ? templateVariables(template.template) : [];
    addSaved({
      ...historyEntry(prompt.trim()),
      templateId: template?.id,
      vars: Object.fromEntries(fields.map((name) => [name, vars[name] || ""])),
      extras,
    });
  }

  function starRecent(item) {
    const existing = findSaved(saved, item.text);
    if (existing) removeSaved(existing);
    else addSaved(historyEntry(item.text));
  }

  function chooseTemplate(next) {
    setTemplate(next);
    focusPrompt();
  }

  const toggleHidden = (id) =>
    setHidden((all) =>
      all.includes(id) ? all.filter((x) => x !== id) : [...all, id],
    );
  const groupOf = (id) =>
    tools.find((tool) => tool.id === id)?.promptUrl ? "fill" : "paste";
  const moveTool = (id, direction) =>
    setOrder(
      moveWithinGroup(
        promptTools.map((tool) => tool.id),
        id,
        direction,
        groupOf,
      ),
    );

  function resetSendList() {
    const snapshot = { order, hidden, defaultId };
    setOrder(initialOrder(defaultTools.filter(isPromptTool), []));
    setHidden([]);
    setDefaultId(DEFAULT_AI);
    notify("Send to list reset", {
      label: "Undo",
      run: () => {
        setOrder(snapshot.order);
        setHidden(snapshot.hidden);
        setDefaultId(snapshot.defaultId);
      },
    });
  }

  const setVar = (name, value) => setVars((all) => ({ ...all, [name]: value }));
  // Closes a dialog only if it is still the open one.
  const closeDialog = (name) => () =>
    setDialog((current) => (current === name ? null : current));

  function openTemplateDialog(existing = null) {
    setEditingTemplate(existing);
    window.setTimeout(() => setDialog("template"), 0);
  }

  function saveTemplate({ title, template: text }) {
    const body = ensureInputSlot(text);
    if (editingTemplate) {
      const updated = { ...editingTemplate, title, template: body };
      setCustomTemplates((all) =>
        all.map((t) => (t.id === updated.id ? updated : t)),
      );
      if (template?.id === updated.id) setTemplate(updated);
      notify(`Saved ${title}`);
    } else {
      const created = {
        id: `tpl-${Date.now()}`,
        title,
        template: body,
        category: "Custom",
        custom: true,
      };
      setCustomTemplates((all) => [...all, created]);
      setTemplate(created);
      notify(`${title} saved and selected`);
    }
    setDialog(null);
    setEditingTemplate(null);
  }

  function deleteTemplate(item) {
    const index = customTemplates.findIndex((t) => t.id === item.id);
    setCustomTemplates((all) => all.filter((t) => t.id !== item.id));
    if (template?.id === item.id) setTemplate(null);
    notify(`${item.title} deleted`, {
      label: "Undo",
      run: () =>
        setCustomTemplates((all) => {
          const next = [...all];
          next.splice(index, 0, item);
          return next;
        }),
    });
  }

  function addEnhancer(text) {
    if (!allEnhancers.includes(text))
      setCustomEnhancers((all) => [...all, text]);
    setExtras((all) => (all.includes(text) ? all : [...all, text]));
  }

  function removeEnhancer(text) {
    const wasOn = extras.includes(text);
    setCustomEnhancers((all) => all.filter((x) => x !== text));
    setExtras((all) => all.filter((x) => x !== text));
    notify("Add-on removed", {
      label: "Undo",
      run: () => {
        setCustomEnhancers((all) => [...all, text]);
        if (wasOn) setExtras((all) => [...all, text]);
      },
    });
  }

  function startPicking() {
    setPicked([]);
    sendRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function togglePick(tool) {
    setPicked((all) =>
      all.includes(tool.id)
        ? all.filter((id) => id !== tool.id)
        : [...all, tool.id],
    );
  }

  function startQueue() {
    const list = picked
      .map((id) => tools.find((tool) => tool.id === id))
      .filter(Boolean);
    if (!list.length) return;
    send(list[0]);
    setPicked(null);
    setQueue(list.length > 1 ? { tools: list, index: 1 } : null);
  }

  function nextInQueue() {
    send(queue.tools[queue.index]);
    setQueue(
      queue.index + 1 < queue.tools.length
        ? { ...queue, index: queue.index + 1 }
        : null,
    );
  }

  async function share() {
    if (!output) {
      notify("Nothing to share yet. Write a prompt first");
      return;
    }
    const url = buildShareUrl(window.location.origin, output);
    if (!url) {
      notify("Too long to share as a link. Use Copy instead");
      return;
    }
    const touch = window.matchMedia?.("(pointer: coarse)").matches;
    if (touch && navigator.share) {
      try {
        await navigator.share({ title: "Lazy Dev prompt", url });
      } catch {
        // Closing the share sheet is not an error.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      notify("Link copied. It opens Lazy Dev with this prompt filled in");
    } catch {
      notify("Couldn't copy the link");
    }
  }

  function downloadBackup() {
    const backup = createBackup((key) => getStoredValue(key, null));
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `lazy-dev-backup-${backup.exportedAt.slice(0, 10)}.json`;
    // Some browsers only download from a link that is in the page, and cancel
    // the download if its address is released right away.
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    notify("Backup downloaded");
  }

  // Replaces every stored key, then reloads so all state starts fresh.
  function restoreBackup(data) {
    for (const key of Object.keys(BACKUP_KEYS)) {
      if (key in data) setStoredValue(key, data[key]);
      else
        try {
          window.localStorage.removeItem(key);
        } catch {
          // Storage blocked: nothing to remove.
        }
    }
    window.location.replace(window.location.pathname);
  }

  async function install() {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice.catch(() => null);
    setInstallEvent(null);
  }

  const actions = [
    {
      id: "focus",
      icon: PenLine,
      label: "Write a prompt",
      keys: ["/"],
      keywords: ["write prompt", "focus editor", "jump"],
      run: focusPrompt,
    },
    defaultTool && {
      id: "send-default",
      icon: CornerDownLeft,
      label: `Send to ${defaultTool.name}`,
      keys: [modKey, "↵"],
      keywords: ["send default", defaultTool.name],
      run: () => send(defaultTool),
    },
    {
      id: "copy",
      icon: Copy,
      label: "Copy prompt",
      keywords: ["copy prompt", "clipboard"],
      run: copy,
    },
    {
      id: "clear",
      icon: X,
      label: "Clear prompt",
      keywords: ["clear prompt", "reset", "delete"],
      run: clear,
    },
    {
      id: "several",
      icon: CopyPlus,
      label: "Send to several AIs",
      keywords: ["send to several", "compare", "multi send", "many"],
      run: () => window.setTimeout(startPicking, 0),
    },
    {
      id: "share",
      icon: Link2,
      label: "Share prompt as a link",
      keywords: ["share link", "send to a friend", "url"],
      run: share,
    },
    {
      id: "backup",
      icon: Download,
      label: "Download backup",
      keywords: ["backup", "export", "download data"],
      run: downloadBackup,
    },
    installEvent && {
      id: "install",
      icon: MonitorDown,
      label: "Install Lazy Dev",
      keywords: ["install app", "pwa", "offline"],
      run: install,
    },
    {
      id: "new-template",
      icon: FilePlus,
      label: "New template",
      keywords: ["new template", "create template", "save template"],
      run: () => openTemplateDialog(),
    },
    {
      id: "customize",
      icon: SlidersHorizontal,
      label: "Customize Send to",
      keywords: [
        "customize send",
        "hide ai",
        "reorder",
        "default ai",
        "settings",
      ],
      run: () => window.setTimeout(() => setDialog("customize"), 0),
    },
    {
      id: "theme",
      icon: theme === "dark" ? Sun : Moon,
      label: `Switch to ${theme === "dark" ? "light" : "dark"} theme`,
      keywords: ["theme", "dark mode", "light mode"],
      run: toggleTheme,
    },
    {
      id: "shortcuts",
      icon: Keyboard,
      label: "Keyboard shortcuts",
      keys: ["?"],
      keywords: ["keyboard shortcuts", "help", "keys"],
      run: () => window.setTimeout(() => setDialog("shortcuts"), 0),
    },
  ].filter(Boolean);

  function saveTool({ id, name, address }) {
    const tool = hydrateCustomTool({
      id: id || `custom-${Date.now()}`,
      name,
      icon: name.slice(0, 2).toUpperCase(),
      url: address,
    });
    if (!tool) return;
    setCustom((all) =>
      id ? all.map((x) => (x.id === id ? tool : x)) : [...all, tool],
    );
    notify(
      id
        ? `${name} updated`
        : `${name} added to Send to, ${tool.promptUrl ? "with your prompt filled in" : "as copy, then paste"}`,
    );
  }

  function removeTool(tool) {
    const index = custom.findIndex((x) => x.id === tool.id);
    setCustom((all) => all.filter((x) => x.id !== tool.id));
    notify(`${tool.name} removed`, {
      label: "Undo",
      run: () =>
        setCustom((all) => {
          const next = [...all];
          next.splice(index, 0, tool);
          return next;
        }),
    });
  }

  function openRecipe(item) {
    setRecipe(item);
    setRecipeFocus((n) => n + 1);
  }

  const dockVisible = Boolean(output) && !sendVisible && !picked && !queue;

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
          <button
            type="button"
            onClick={() => setDialog("palette")}
            aria-keyshortcuts="Control+K Meta+K"
            aria-haspopup="dialog"
            className="control flex h-10 w-full items-center gap-2 text-left text-fg-3"
          >
            <Search size={16} strokeWidth={1.5} aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">
              Search apps, AIs and commands…
            </span>
            {hasKeyboard && (
              <span className="flex items-center gap-1" aria-hidden="true">
                <kbd className="keycap">{modKey}</kbd>
                <kbd className="keycap">K</kbd>
              </span>
            )}
          </button>
        </div>
        {hasKeyboard && (
          <button
            type="button"
            className="btn btn-ghost icon-btn ml-auto lg:ml-0"
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            onClick={() => setDialog("shortcuts")}
          >
            <Keyboard size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          className={`btn btn-ghost icon-btn lg:ml-0 ${hasKeyboard ? "" : "ml-auto"}`}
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

        <div className="mt-8 grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_440px] lg:grid-rows-[auto_1fr] lg:gap-6">
          <PromptComposer
            inputRef={promptRef}
            prompt={prompt}
            setPrompt={setPrompt}
            activeTemplate={template}
            setActiveTemplate={setTemplate}
            vars={vars}
            setVar={setVar}
            extras={extras}
            setExtras={setExtras}
            templates={allTemplates}
            enhancers={allEnhancers}
            customEnhancers={customEnhancers}
            output={output}
            onCopy={copy}
            onClear={clear}
            onNewTemplate={() => openTemplateDialog()}
            onEditTemplate={openTemplateDialog}
            onDeleteTemplate={deleteTemplate}
            onAddEnhancer={addEnhancer}
            onRemoveEnhancer={removeEnhancer}
            isSaved={Boolean(currentSaved)}
            onToggleSave={toggleSaveCurrent}
            onShare={share}
          />
          <SendPanel
            ref={sendRef}
            fills={fills}
            pastes={pastes}
            onSend={send}
            hasPrompt={Boolean(output)}
            defaultTool={defaultTool}
            onCustomize={() => setDialog("customize")}
            picked={picked}
            onStartPicking={startPicking}
            onTogglePick={togglePick}
            onCancelPicking={() => setPicked(null)}
            onStartQueue={startQueue}
          />
          <div className="lg:col-start-1 lg:row-start-2">
            <PromptLibrary
              history={history}
              saved={saved}
              templates={allTemplates}
              isStarred={(item) => Boolean(findSaved(saved, item.text))}
              onUse={reusePrompt}
              onStarRecent={starRecent}
              onDeleteRecent={deletePrompt}
              onDeleteSaved={(item) =>
                removeSaved(item, "Saved prompt deleted")
              }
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

        <div className="mt-12 grid grid-cols-1 items-start gap-4 pb-12 lg:grid-cols-2 lg:gap-6">
          <CustomTools
            custom={custom}
            onSave={saveTool}
            onRemove={removeTool}
          />
          <DataCard
            canInstall={Boolean(installEvent)}
            installed={installed}
            onInstall={install}
            onDownload={downloadBackup}
            onRestore={restoreBackup}
          />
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
      <CommandPalette
        open={dialog === "palette"}
        onClose={closeDialog("palette")}
        actions={actions}
        sendTools={promptTools}
        templates={allTemplates}
        history={history}
        saved={saved}
        apps={apps}
        recipes={recipes}
        onSend={send}
        onApplyTemplate={chooseTemplate}
        onReuse={reusePrompt}
        onOpenApp={openApp}
        onOpenRecipe={openRecipe}
      />
      <CustomizeDialog
        open={dialog === "customize"}
        onClose={closeDialog("customize")}
        tools={promptTools}
        hidden={hidden}
        defaultId={defaultTool?.id}
        onToggle={toggleHidden}
        onMove={moveTool}
        onDefault={setDefaultId}
        onReset={resetSendList}
      />
      <TemplateDialog
        open={dialog === "template"}
        initial={editingTemplate}
        onSave={saveTemplate}
        onClose={() => {
          closeDialog("template")();
          setEditingTemplate(null);
        }}
      />
      <ShortcutsDialog
        open={dialog === "shortcuts"}
        onClose={closeDialog("shortcuts")}
        defaultName={defaultTool?.name || "your default AI"}
      />
      <QueueBar
        queue={queue}
        onNext={nextInQueue}
        onStop={() => setQueue(null)}
      />
      <Toast
        notice={notice}
        raised={dockVisible}
        raisedAll={Boolean(queue)}
        onDismiss={() => setNoticeState(null)}
      />
    </div>
  );
}
