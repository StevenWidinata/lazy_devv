# Lazy Dev

One prompt, every AI. Write a prompt once, shape it with a template, and send it to ChatGPT, Claude, Gemini, Perplexity or any other AI, plus quick links to everyday apps.

Everything runs in the browser. There is no backend, no account and no API key; your data stays in `localStorage`.

## What it does

- **Send to any AI.** ChatGPT, Claude, Perplexity, You.com and Google open with the prompt filled in. The rest get it copied to the clipboard so you can paste. Prompts too long for a link are copied instead.
- **Send to several AIs** in the order you pick them, one click (or Enter) each, since browsers allow one new tab per click.
- **Templates** with fill-in fields: any `{word}` in a template becomes a box to fill in. Save your own templates and "add to the end" lines.
- **Your prompts:** the last 20 sent prompts, plus saved prompts that keep their template, fields and add-ons. Both lists are searchable.
- **Customize Send to:** hide AIs, reorder them, and pick the default.
- **Your own tools:** put `{prompt}` in the address (for example `https://www.bing.com/search?q={prompt}`) and the tool opens with the prompt filled in.
- **Share** a prompt as a link that opens Lazy Dev with it filled in.
- **Backup and restore** everything as a JSON file.
- **Installable and offline:** a service worker caches the app after the first visit.

## Keyboard shortcuts

| Keys | Action |
| --- | --- |
| `Ctrl/⌘ K` | Search apps, AIs, templates, prompts and commands |
| `/` | Jump to the prompt |
| `Ctrl/⌘ Enter` | Send to the default AI |
| `1` to `9` | Send to that AI in the Send to list |
| `?` | Show shortcuts |

## Local development

```bash
npm install
npm run dev
```

The service worker is only registered in production builds, so it never caches files while you develop.

## Checks

```bash
npm run test
npm run build
```

## Deploy to Vercel

1. Push `main` to GitHub.
2. Import `StevenWidinata/lazy_devv` at [Vercel](https://vercel.com/new).
3. Vercel detects Vite. Keep build command `npm run build` and output directory `dist`.
4. Deploy.

No environment variables or backend needed. `vercel.json` sets the security headers (a Content Security Policy that allows only this site's scripts, `nosniff`, a referrer policy, a permissions policy) and long-lived caching for the hashed files in `/assets`.

Keep `index.html` free of inline `<script>` tags: the CSP would block them in production. `npm run test` checks this.
