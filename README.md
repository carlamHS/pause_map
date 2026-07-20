# Pause Map

Pause Map is a local-first reflection tool for the moment between an emotionally urgent impulse and an action. It helps a person understand the urge without shaming the emotion or erasing the valid desire underneath it.

## Run locally

Requirements: Node.js 20 or newer and a modern browser.

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). The app needs no account or backend.

```bash
npm test
npm run build
npm run preview
```

## What the MVP includes

- Rapid Pause: a four-step, approximately one-minute intervention.
- Deep Map: an eight-step, one-question-at-a-time guided reflection.
- Three-lane visual map: Outside me → Inside me → What I choose.
- Local IndexedDB persistence, passphrase-encrypted backup/restore, per-entry deletion, and delete-all.
- A deterministic, fully offline guide plus a schema-validated Ollama adapter boundary.
- Explicit provenance for user-written, AI-suggested, and user-confirmed content.
- Safety routing for explicit harm and other serious support signals.
- Responsive, keyboard-accessible PWA shell with reduced-motion and high-contrast support.
- An optional editable example reflection, available from Settings and never loaded without a click.

Delayed-decision reminders, embeddings, speech input, and model download management are post-MVP work rather than privacy theatre.

See [docs/PRODUCT.md](docs/PRODUCT.md) for the product thesis, interaction model, architecture, safety posture, roadmap, and evaluation plan.
