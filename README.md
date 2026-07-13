# CookMode

**Paste any recipe link. Cook from a screen that was actually designed for the kitchen.**

Online recipes are optimized for SEO and ads, not for the moment you're actually cooking — small text, endless scrolling, popups, and a life story between you and step 1. CookMode takes any recipe URL and restructures it into a clean, kitchen-friendly view:

- 🧾 **Clean recipe view** — title, times, ingredients, and steps. Nothing else.
- 👩‍🍳 **Cook mode** — one step at a time in huge type, readable from across the counter. Advance with the spacebar, arrow keys, or a tap anywhere on the screen. Your screen stays awake while you cook.
- 💬 **Ask about this recipe** — quick, grounded answers ("can I substitute buttermilk?") powered by Claude, in one or two sentences because your hands are covered in flour.

## How it works

1. **Parse** — a server-side route fetches the recipe page and extracts the schema.org `Recipe` JSON-LD that most recipe sites embed for search engines. This is far more reliable than scraping visible HTML.
2. **Restructure** — ingredients, steps, and metadata are normalized into a clean layout (including multi-section recipes like "for the sauce" / "for the cake").
3. **Cook** — cook mode uses the browser Wake Lock API and whole-screen tap targets so navigation needs as little dexterity as possible.

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and paste a recipe URL.

To enable the Q&A feature, copy `.env.example` to `.env.local` and add an [Anthropic API key](https://platform.claude.com):

```bash
cp .env.example .env.local
```

## Chrome extension

The `extension/` folder contains a Manifest V3 Chrome extension: click the CookMode icon on any recipe page and it opens that recipe in cook mode in a new tab — no copying URLs. Because the extension reads the recipe's structured data from the page *already loaded in your browser*, it also works on sites that block server-side fetching (AllRecipes, Serious Eats).

It includes a **send to phone** button: a QR code that opens the same recipe in the hosted web app, so you can capture on your laptop and cook from the counter.

```bash
cd extension
npm install
npm run build
```

Then in Chrome: `chrome://extensions` → enable **Developer mode** → **Load unpacked** → select `extension/dist`. After deploying the web app, set your deployment URL in `extension/src/config.ts` so the QR handoff points at it.

## Tech

Next.js (App Router) · TypeScript · Tailwind CSS · Claude API · Chrome Extension (MV3, Vite)

## Limitations

- Pages without schema.org Recipe markup (or behind paywalls) can't be parsed yet — an LLM-extraction fallback is the natural next step.
- Recipes are not stored; each session is ephemeral by design.
- Always links back to the original source — the recipe belongs to its author.
