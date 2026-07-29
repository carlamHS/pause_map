# Pause Map

**[Try the public demo](https://carlamHS.github.io/pause_map/)**

Pause Map is a local-first reflection tool for the moment between an emotionally urgent impulse and an action. It helps a person distinguish what happened, what it appeared to mean, what they feel pulled to do, and what they want to choose next.

## Early research prototype

Pause Map is a reflection tool, not therapy, diagnosis, crisis support, medical advice, or financial advice. If someone may be in immediate danger, contact local emergency services now.

The public demo works without an account, API key, server, or local model. It includes deterministic Rapid Pause and Deep Map flows. Optional Ollama features can polish a single answer or create a tentative My Compass draft only after the user explicitly asks.

## Privacy at a glance

Reflection text is stored in IndexedDB in the visitor’s browser. Pause Map does not operate a reflection-content server, use hosted models, or add analytics that collect reflection text. If the visitor explicitly uses Ollama, the selected text is sent to the Ollama process running on their own device. Clearing browser data can erase local reflections, and another person using the same unlocked browser profile may be able to access them. Encrypted backups can only be restored with their passphrase.

Read the complete [privacy explanation](PRIVACY.md) and [security guidance](SECURITY.md).

## Optional local AI

Ollama is never required. When available, it produces a reviewable rewrite or a tentative My Compass draft; it cannot silently replace user text. Accepted rewrites retain the original wording for Undo and provenance. See [local Ollama setup](docs/OLLAMA.md).

## Run locally

Requires Node.js 20 or newer and a modern browser.

```bash
npm ci
npm run dev
```

Open the Vite URL printed in the terminal, normally `http://localhost:5173`.

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

`npm run build` creates a static build in `dist/`, including a static SPA fallback page.

## Public-demo deployment

The repository deploys to GitHub Pages automatically after checks pass on pushes to `main`. Pull requests run the same checks but do not deploy.

The workflow sets `VITE_BASE_PATH` to the repository path, so the production build works at `https://<owner>.github.io/<repository>/`. To test that base path locally:

```bash
VITE_BASE_PATH=/pause_map/ npm run build
npm run preview
```

For a custom domain, configure the domain in GitHub Pages first, add its DNS records with the domain provider, then change the deployment environment to build with `VITE_BASE_PATH=/`. Do not purchase or configure a domain until you are ready to make that DNS change.

## PWA and offline behaviour

The app has a manifest and a small service worker. After a successful visit, the static application shell is available offline where the browser permits service-worker caching. Reflections remain in browser storage rather than the cache. Installation is browser-dependent and Pause Map does not show a custom install prompt.

## Demo material

The repository intentionally contains no real reflection data. See [demo asset guidance](docs/DEMO_ASSETS.md) for the five suggested screenshots and a short silent recording plan.

## Known limitations

- Safety routing is a limited, automated text check; it is not a clinical assessment and may miss important situations.
- The map is read-only in this MVP. Start a new reflection when wording no longer fits.
- Speech input, scheduled reviews, pattern discovery, graph editing, sync, and account features are out of scope.
- Local browser storage can be cleared or unavailable; export backups for anything important.
- The project has no licence yet. The repository owner must choose one before accepting outside code contributions or reuse.

## Contributing

Contributions and usability feedback are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. Never include real reflection content, health information, contact details, or crisis information in a public GitHub issue.

See [CHANGELOG.md](CHANGELOG.md) for release notes, [docs/PRODUCT.md](docs/PRODUCT.md) for the product and system design, and [docs/ROADMAP.md](docs/ROADMAP.md) for the full product cycle and detailed next milestone.
