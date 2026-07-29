# Pause Map roadmap

Status: early research prototype

Last reviewed: 29 July 2026

This roadmap describes two related cycles:

1. the complete experience a person should be able to move through; and
2. the delivery cycle used to change Pause Map without weakening its privacy or safety boundaries.

The roadmap is directional rather than a promise of dates. Each milestone must remain useful without an account, network connection, hosted model, or local model.

## Plan snapshot

The current baseline includes:

- deterministic Rapid Pause and Deep Map flows;
- local IndexedDB persistence, encrypted backup and deletion;
- a three-lane reflection map and reflection library;
- safety interruption and non-clinical boundaries;
- opt-in Ollama polishing with preview, approval and Undo;
- question-specific polishing boundaries for all eight Deep Map fields;
- an editable, opt-in My Compass draft made from user-confirmed reflection wording;
- a static GitHub Pages deployment, PWA shell, CI and unit/component tests.

The next release should make correction and provenance trustworthy before adding pattern discovery or delayed reviews.

## Full product cycle

```mermaid
flowchart TD
    A["Arrive and understand the boundary"] --> B{"Choose a mode"}
    B --> C["Rapid Pause"]
    B --> D["Deep Map"]
    C --> E["Write one answer at a time"]
    D --> E
    E --> F{"Safety routing"}
    F -->|"Urgent language"| G["Safety notice takes priority"]
    F -->|"Normal flow"| H{"Ask local AI to polish?"}
    H -->|"No"| I["Keep the user's words"]
    H -->|"Yes"| J["Preview local draft"]
    J --> K{"Accept, edit or reject"}
    K --> I
    I --> L["Choose an action or non-action"]
    L --> M["Save locally with provenance"]
    M --> N["Read the map or reflection history"]
    N --> O["Correct, revise or delete"]
    O --> P{"Enough confirmed reflections?"}
    P -->|"Yes, when requested"| Q["Draft and review My Compass"]
    P -->|"Not yet"| N
    Q --> R["Later decision review"]
    R --> S["Keep, correct or retire an interpretation"]
    S --> N
    N --> T["Encrypted export, restore or delete all"]
```

Safety routing is an interruption, not a claim that the situation was resolved. Local AI is an optional branch, never a prerequisite. My Compass remains a set of user-approved hypotheses, not a personality profile or diagnosis.

## Delivery cycle

Every change should follow the same small release loop:

1. **Evidence:** identify a usability observation, bug, safety concern or explicit research question.
2. **Boundary:** state the user outcome, privacy impact, non-goals and failure behaviour.
3. **Design:** define data/provenance changes and the deterministic fallback before UI work.
4. **Implement:** make the smallest reversible change that answers the research question.
5. **Verify:** run lint, type checking, unit/component tests, production build and focused manual accessibility checks.
6. **Review:** publish a pull request with screenshots or fictional test data and an explicit rollback path.
7. **Observe:** conduct moderated usability sessions without analytics or real reflection text in GitHub.
8. **Decide:** keep, revise or remove the change; update limitations and the changelog.
9. **Release:** merge only after the trust, privacy and safety gates pass; verify the public static deployment.

## Revised execution plan

### Milestone 0.1 — Public deterministic demo

Status: complete.

Outcome: a visitor can understand Pause Map, finish a Rapid Pause or Deep Map, save locally, inspect privacy boundaries, export or delete data, and use the core experience without AI.

### Milestone 0.2 — Optional local AI and My Compass

Status: implementation ready for review.

Outcome: a person can explicitly ask Ollama to copy-edit an active answer or draft My Compass. Suggestions are visibly separate, cannot silently replace user text, and remain local to the device.

Release gate:

- the configured model and failure reason are accurately displayed;
- invalid or incomplete model output cannot be saved;
- backup and deletion include My Compass;
- the deterministic experience remains complete when Ollama is stopped;
- model output is tested only with fictional, non-sensitive examples.

### Milestone 0.3 — Trustworthy correction and provenance

Status: next.

Outcome: a person can correct saved wording and understand exactly which words came from them, from the deterministic guide, or from a local model.

This milestone is detailed below.

### Milestone 0.4 — Delayed decision review

Status: planned after correction is trustworthy.

Outcome: a person can choose a future review time, revisit the original trigger, urge, interpretation and action, then record what happened without being told whether the original choice was correct.

The first version should use an in-app due list rather than notifications. It should support “review now,” “choose another date” and “remove review.” No engagement streaks or remote reminders.

### Milestone 0.5 — Evidence-linked Compass

Status: research milestone.

Outcome: each tentative Compass statement can show which user-confirmed reflections support it, and the person can accept, edit, reject or retire each statement independently.

Do not add embeddings or automatic pattern detection until manual evidence linking is understandable and useful.

### Milestone 0.6 — Research hardening

Status: future.

Outcome: accessibility, safety, backup recovery, browser compatibility and model-overreach findings are addressed before Pause Map is described as anything beyond an early research prototype.

Cloud sync, accounts, hosted AI, collaborative maps, speech input and clinical claims remain out of scope.

## Detailed next milestone: trustworthy correction and provenance

### User outcome

A person who notices that a saved map is wrong, awkward or overly influenced by a suggestion can correct it without starting over. They can see the current wording, its origin and the immediately previous wording. Deleting one reflection remains distinct from deleting all local data.

### Scope

#### 1. Saved-map correction

- Replace the inactive/read-only assumption with an explicit **Correct map** action.
- Allow one node to be edited at a time.
- Show the current text, node category and provenance before editing.
- Require **Save correction** or **Cancel**; navigating away must not silently apply a draft.
- Run the same safety routing on corrected text before saving.
- Update the reflection timestamp after a correction.
- Preserve the prior wording in revision history.
- Keep deletion as a separate, confirmed action.

#### 2. Revision data contract

Add a versioned revision record rather than repeatedly overwriting `label`:

```ts
type NodeRevision = {
  id: string
  text: string
  source: 'user' | 'system' | 'local_model'
  createdAt: string
  acceptedAt?: string
  supersedesRevisionId?: string
}
```

`MapNode.label` can remain the projected current value during migration, but the revision list becomes the source for provenance history. Existing records should migrate locally without changing their visible wording.

Rejected model wording should not be retained by default. Record only that a proposal was dismissed if research shows that this history is useful; do not store rejected sensitive text merely for auditability.

#### 3. Local-AI suggestion lifecycle

- Keep the original answer untouched while a proposal is loading or previewed.
- Support **Use this wording**, **Edit draft**, **Keep mine** and **Undo**.
- Distinguish a model draft from wording edited and confirmed by the user.
- Record the accepted wording, original wording, model identifier and acceptance time.
- Do not treat a timeout, invalid JSON or missing model as a rejected user decision.
- Prevent a proposal for one question from appearing in the next question.

#### 4. Provenance rendering

Use plain-language labels:

- **Written by you**
- **Local AI draft, edited and confirmed by you**
- **Local AI wording, confirmed by you**
- **Structured guide starter, edited by you**

Provenance must be text, not colour alone. “Confirmed” describes the user’s approval of wording; it does not mean the interpretation is objectively true.

#### 5. My Compass boundary

For this milestone, keep My Compass as one editable draft and clearly label it tentative. Add a visible warning when any section lacks enough source material. Per-section evidence linking belongs to Milestone 0.5 and should not be simulated.

### Architecture boundaries

- IndexedDB remains the only application data store.
- Schema migration must be additive and preserve version-1 and version-2 data.
- Encrypted export and restore must round-trip revision history.
- Ollama remains at `127.0.0.1` and is contacted only after an explicit click.
- No model output can write directly to a reflection or Compass profile.
- Safety checks remain deterministic and execute before corrected text is committed.
- No logs, analytics or remote error reporting may contain reflection text.

### Failure and recovery behaviour

| Failure | Required behaviour |
| --- | --- |
| IndexedDB migration fails | Keep the app readable where possible and explain that corrections cannot be saved; do not clear existing data. |
| Ollama is stopped or model is missing | Preserve the input and identify the actual failure. |
| Ollama returns invalid output | Discard the proposal, keep the original and offer a retry. |
| User leaves during an edit | Discard the unsaved correction after a clear warning if text changed. |
| Backup restore contains legacy nodes | Preserve their visible wording and create a neutral initial revision locally. |
| Safety routing activates during correction | Give the safety state priority without describing the correction as saved or resolved. |

### Test strategy and acceptance criteria

Automated checks:

- schema tests for new and migrated revision records;
- encrypted backup round-trip tests with revisions and My Compass;
- component tests for edit, cancel, save and Undo;
- provenance rendering tests for user, structured-guide and local-model paths;
- model timeout, missing-model, malformed-output and field-transition tests;
- safety transition tests during saved-map correction;
- full lint, typecheck, test and production build in CI.

Manual checks:

- complete Rapid Pause and Deep Map without Ollama;
- accept, edit, reject and undo fictional model wording;
- correct each map lane using keyboard only;
- verify focus placement and status announcements;
- test at 320 CSS pixels and 200% zoom;
- stop Ollama mid-request and confirm no text changes;
- export, delete all, restore and verify revision history;
- refresh every supported route on the GitHub Pages base path.

Definition of done:

- no visible correction or AI control silently does nothing;
- a saved node can be corrected without recreating the reflection;
- every displayed current wording has accurate provenance;
- original wording can be recovered after an accepted AI rewrite;
- rejected or failed drafts never replace user text;
- legacy local data and backups remain readable;
- all automated checks pass and the public deterministic flow is unchanged.

### Rollout and rollback

1. Ship the schema migration and read compatibility behind the existing UI first.
2. Add correction UI and provenance rendering in a review branch.
3. Test with fictional version-1 and version-2 backups.
4. Merge only after a manual browser-storage backup has been restored successfully.
5. After deployment, verify create, correct, export, delete and restore on the production origin.

Rollback must restore the previous static deployment without deleting or downgrading IndexedDB. A rollback build must ignore additive revision fields safely. Never roll back by clearing browser data.

## Technical gaps

- Saved maps are currently read-only.
- Provenance stores original wording but not a durable multi-revision history.
- My Compass records the source reflection set, not evidence for each individual statement.
- Model selection is hard-coded rather than chosen in Settings.
- Component coverage does not yet exercise the full My Compass create/edit/save/delete lifecycle.
- The 12-second model timeout may be too short for some supported local hardware and needs measured behaviour.
- Accessibility has automated and focused checks, but no independent audit.
- The safety phrase router remains a limited heuristic rather than a clinical assessment.

## Risk register

| Risk | Likelihood | Impact | Mitigation |
| --- | --- | --- | --- |
| Fluent local-model wording is mistaken for insight | High | High | Separate draft state, explicit provenance, evidence links and easy rejection. |
| Schema migration makes local records unreadable | Low | High | Additive migration, legacy fixtures, encrypted backup restore test and non-destructive rollback. |
| Correction history retains unwanted sensitive text | Medium | Medium | Keep only accepted/superseded wording; do not retain rejected drafts by default. |
| Compass infers a value the person did not state | High | High | Tentative labels, editable sections, strict schemas, source review and later per-section evidence. |
| Reflection becomes rumination | Medium | Medium | Keep flows finite and return attention to a chosen action or non-action. |
| Safety routing misses or misroutes language | Medium | High | Preserve clear limitations, priority interruption and adversarial test cases. |
| Ollama setup excludes lower-power devices | High | Medium | Preserve deterministic completion and document model/hardware trade-offs honestly. |

## Open decisions

- Approve an open-source licence before inviting code reuse or substantial outside contribution.
- Decide whether revision history should retain every accepted version or only the current and immediately previous wording.
- Decide whether model choice belongs in Settings or remains a documented developer configuration.
- Define the minimum evidence required before a Compass section can be drafted.
- Define the delayed-review data-retention and deletion behaviour before Milestone 0.4 begins.

## Go/no-go recommendation

**Go** for publishing Milestone 0.2 as an explicitly optional local-AI research feature after its current checks and manual smoke test pass.

**No-go** for automatic pattern detection, embeddings or delayed-decision reviews until saved-map correction and provenance history are complete. Adding more interpretation before users can correct existing interpretations would weaken the product’s central promise of authorship.
