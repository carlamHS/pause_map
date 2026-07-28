# Pause Map — product and system design

## 1. Product thesis

Pause Map restores authorship at the point where emotion begins to feel like a command. It helps a person separate observable events, emotional meaning, valid desire, and deliberate response—privately, without diagnosing them or assuming that delay is always correct.

The primary outcome is not immediate happiness. It is a decision the user can still recognise as their own after urgency subsides.

## 2. Problems and jobs to be done

- When comparison, uncertainty, novelty, shame, excitement, or fear creates action pressure, help me create enough distance to choose.
- When an event seems to prove something painful about me, help me distinguish that meaning from the event itself.
- When fear distorts a real aspiration, preserve the aspiration while removing the false emergency.
- When a pattern repeats, help me notice it tentatively and correct the interpretation.
- When I record sensitive material, keep it private, portable, and under my control.

## 3. Core design principles

1. Restore choice before seeking insight.
2. Preserve the valid desire.
3. Treat interpretations as editable hypotheses, never diagnoses.
4. Ask one useful question at a time.
5. Show provenance wherever psychological meaning is inferred.
6. Remain useful with no model, network, or account.
7. Add friction in proportion to consequence and irreversibility, not emotion alone.
8. Avoid scores, streaks, rewards, and manipulative reminders.

## 4. Usage contexts, not stereotypes

- A person with a phone in hand, about to send, buy, trade, quit, post, or check again.
- A tired professional interpreting a peer's visible success as proof of falling behind.
- A person revisiting an earlier decision after bodily activation has reduced.
- A user who cannot name an emotion but can name the action pressure.
- A privacy-sensitive user who will not journal if content leaves the device.
- A screen-reader or keyboard user, or anyone with limited attention and one free hand.

## 5. Rapid Pause

The MVP uses four prompts: (1) what must you do, (2) what happened immediately before, (3) how command-like is the pull, and (4) what response leaves the most choice. Outcomes include continue, delay, investigate, reduce scale, take a reversible step, or do nothing. The flow does not require an emotion label or long explanation. Safety language interrupts the flow when necessary.

## 6. Deep Map

The conversational sequence is: observed trigger → feeling/body response → action urge → attached meaning → valid value/desire → emotional promise of action → compatible mindset → deliberate response. The promise question is skippable. A progressive side rail shows the map being formed without exposing the user to a blank canvas.

## 7. Interview state machine

States are `idle`, `capture_urge`, `capture_trigger`, `assess_pressure`, `choose_barrier`, and `complete` for Rapid Pause. Deep Map uses `trigger`, `emotion`, `urge`, `interpretation`, `value`, `promise`, `mindset`, `action`, and `complete`.

Every submitted answer passes through safety routing, schema validation, provenance assignment, and then map projection. Model output enters a separate `suggested` state. Only explicit acceptance changes it to `user_confirmed`; rejection removes it without rewriting the user's source text. “I don't know” is valid input, and optional states can be skipped.

## 8. Visual map

Three lanes reduce graph complexity: **Outside me** contains observed triggers and missing context; **Inside me** contains emotion, body signal, urge, interpretation, value, rule, belief, and promised relief; **What I choose** contains compatible mindset and action. Cards state their type and provenance in text, so colour is supplementary. Edges use a constrained vocabulary and do not imply causality beyond the user's confirmation.

## 9. Structured data model

`Reflection` owns timestamps, mode, command pressure, lifecycle state, graph nodes, graph edges, and an optional decision. `MapNode` owns type, lane, editable label, provenance, and confirmation state. `Provenance` records source, creation, confirmation, and original wording. Zod validates every record at the storage and model boundaries. The schema is designed for later revisions, soft deletion, decisions, reviews, outcomes, and migration metadata; the MVP currently persists completed reflections and hard-deletes only after an explicit user action.

## 10. Local LLM architecture

`LocalModelAdapter` separates product logic from model providers. The included Ollama adapter performs a short health check, enforces a 12-second timeout, requests JSON, parses it through a strict suggestion schema, and never mutates application state. The default target is configurable and intentionally not auto-connected. Model context should contain only the active reflection plus retrieved relevant snippets—not the full archive.

Future capability levels are: structured non-AI, local extraction, local conversation, and an optional larger local model. A Web Worker or local HTTP bridge should isolate inference. Embeddings should be locally produced and stored, with pattern candidates requiring confirmation.

## 11. Non-LLM fallback

The question library and interview transitions are deterministic. Compatible-mindset starter wording is assembled locally from the user's stated value, interpretation, and urge. No network or model is required to complete, save, inspect, export, or delete a reflection.

## 12. Privacy and security

IndexedDB is the source of truth. No account, analytics, third-party journal SDK, hosted font, or background upload exists. The app can request persistent browser storage and clearly warns that browser-data clearing and shared unlocked profiles remain risks. Service-worker caching provides an offline shell. Backups are passphrase-encrypted with AES-256-GCM and a 310,000-round PBKDF2-SHA256 browser KDF; the passphrase is never stored. Future security work should add recovery testing, storage health, a memory-hard KDF when broadly available, and model-file deletion controls.

## 13. Safety and clinical boundaries

The product says what it is not: therapy, crisis support, diagnosis, medical advice, financial advice, or safeguarding. Deterministic phrase routing catches explicit self-harm, suicide, violence, serious gambling/trading loss of control, psychosis-like wording, and coercion signals. Urgent risk displaces normal reflection with immediate-service and trusted-person guidance; serious non-immediate signals offer support without declaring a crisis. Production work requires regionalised resources, a reviewed policy, adversarial testing, and a clear false-positive dismissal path.

For finance, the tool may examine urgency, reversibility, missing evidence, and loss tolerance. It never names assets, recommends transactions, calculates speculative strategies, or implies that emotional clarity removes financial risk.

## 14. Accessibility

The UI uses semantic buttons and labels, large targets, a skip link, visible focus, live regions, plain language, responsive single-column layouts, and non-colour provenance labels. Reduced-motion and increased-contrast preferences are honoured. The flow accepts short answers, optional skips, and “I don't know.” Speech input is deliberately out of scope for the public demo rather than being presented as an inactive control.

## 15. Technology stack

React and TypeScript support a typed component/state architecture; Vite provides a small PWA-ready browser build; Zod validates psychological and model-derived structures; IndexedDB stores sensitive structured data; native Service Worker and manifest APIs provide offline/installable foundations; Web Crypto is reserved for encrypted portability; Vitest and Testing Library cover deterministic logic and UI behaviour. The application intentionally has no server.

## 16. Browser plan

Baseline: current Chromium, Firefox, and Safari with JavaScript and IndexedDB. Service workers and install prompts degrade independently; the website remains usable without installation. Persistent-storage requests may be unavailable or denied. WebGPU/local WASM inference is future progressive enhancement; Ollama offers a desktop bridge where CORS is configured. If IndexedDB fails, the app reports that saving is unavailable rather than pretending data is durable.

## 17. MVP scope

Included: the two complete flows, qualitative command pressure, progressive map, local persistence, provenance, encrypted backup/restore, deletion, safety interruption, PWA shell, offline fallback, local-model abstraction, responsive UI, and unit tests. Excluded: live model setup UX, embeddings and cross-session patterns, scheduled reviews, browser extension, sync, collaborative or clinician views, speech recognition, and graph editing gestures.

## 18. Roadmap

- **Phase 1 — validate the pause:** usability test Rapid Pause under mild simulated activation; refine language, timings, and save/exit behaviour.
- **Phase 2 — private intelligence:** local-model onboarding, worker isolation, richer confirm/reject suggestion UI, automated backup recovery checks, and model-file controls.
- **Phase 3 — useful memory:** local embeddings, tentative repeated-pattern proposals, delayed-decision reviews, and quiet device-local reminders.
- **Phase 4 — portability:** audited optional encrypted sync/share target and extension capture, only if user research shows the value outweighs privacy cost.

## 19. Risks, assumptions, and open questions

- Reflection can become rumination; timeboxing and “enough insight, choose a step” need testing.
- Safety phrase matching is intentionally conservative and insufficient as a production risk classifier.
- Local models may be slow, culturally narrow, overconfident, or inaccessible on low-end hardware.
- Browser storage creates a false sense of durability unless backup and storage-health language is unmistakable.
- A three-lane map may oversimplify nonlinear experiences; test whether users prefer clarity or graph flexibility.
- The compatible-mindset template may sound unlike the user; production needs voice controls and easy rejection.
- Research must answer whether people return for Deep Map, which barriers feel supportive rather than paternalistic, and whether pattern discovery increases agency without implanting narratives.

## 20. Evaluation

Primary measures: completion while activated; identification of the urge; separation of observation and interpretation; identification of a valid value; reported regain of choice; credibility of the mindset; later alignment and regret; provenance comprehension; inappropriate AI inference rate; usefulness with AI disabled; privacy-model comprehension; and accessibility task completion. Do not optimise happiness, total session time, streaks, or engagement. Safety reviews track missed escalations, false alarms, harmful financial framing, and model overreach.

## Why these decisions

Command pressure is more actionable than emotion intensity because it routes the decision without pretending clinical precision. Two modes respect two cognitive states: urgency needs few choices; insight needs progressive structure. The three-lane map is legible on a phone and reinforces the product's central separation. IndexedDB plus deterministic logic makes privacy and offline utility real today. AI is placed behind a typed suggestion boundary because fluency must never be mistaken for authority.
