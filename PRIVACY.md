# Privacy

Pause Map is designed to work without an account or a Pause Map server.

## What is stored

Completed reflections and an approved My Compass profile are stored in IndexedDB in the browser profile currently being used. This includes reflection text, map structure, timestamps, decision metadata, provenance metadata, and any original wording retained for Undo. The application does not send this information to a Pause Map server because the application has no server component.

## What is not collected

The public demo has no account system, cloud database, hosted model, remote analytics, advertising SDK, session recording, or reflection-content telemetry. It does not transmit reflection text to Pause Map or another remote service.

Optional Ollama features run only after the visitor chooses **Polish with local AI** or **Create local draft**. The selected field text, or the user-confirmed reflection text used to make a Compass draft, is sent to an Ollama service at `127.0.0.1` on the same machine. Pause Map does not provide a hosted model endpoint or an API key. Users who want this boundary must select a locally downloaded model rather than an Ollama cloud model.

## Browser-storage limits

Browser storage is not the same as a secure vault or a backup. Clearing site data, using private browsing, browser cleanup, device loss, or browser failure can remove reflections. Anyone who can access the same unlocked browser profile may be able to read local reflection data. Requesting persistent storage may reduce automatic cleanup, but the browser decides whether to grant the request.

## Encrypted backups

Exported backups are encrypted in the browser with AES-256-GCM. The encryption key is derived from the passphrase using PBKDF2-SHA256 with 310,000 iterations. The passphrase is not stored by Pause Map. A backup can only be restored with its correct passphrase; a lost passphrase cannot be recovered.

## Safety text

Safety-related phrase checks run in the browser. Their input is not logged or transmitted by Pause Map. These checks are limited automated matching, not a clinical assessment, and may miss important situations.

## Your choices

You can delete an individual reflection, delete My Compass, delete all local Pause Map data, and create or restore encrypted backups from Settings. Encrypted exports include My Compass when one has been saved. Deleting browser data through browser settings may also delete reflections.

## Changes to this document

If the project adds networked features, hosted inference, analytics, sync, or accounts, this document must be updated before those features are released.
