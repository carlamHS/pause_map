# Privacy

Pause Map is designed to work without an account or a Pause Map server.

## What is stored

Completed reflections are stored in IndexedDB in the browser profile currently being used. This includes the reflection text, its map structure, timestamps, mode, decision metadata, and provenance metadata. The application does not send this information to a Pause Map server because the application has no server component.

## What is not collected

The public demo has no account system, cloud database, hosted model, remote analytics, advertising SDK, session recording, or reflection-content telemetry. It does not intentionally transmit reflection text, emotions, beliefs, screenshots, or safety-related text.

The included Ollama adapter is not connected in the public demo. If a future local setup enables it, its intended endpoint is a service running on the same machine; this repository does not provide a hosted model endpoint.

## Browser-storage limits

Browser storage is not the same as a secure vault or a backup. Clearing site data, using private browsing, browser cleanup, device loss, or browser failure can remove reflections. Anyone who can access the same unlocked browser profile may be able to read local reflection data. Requesting persistent storage may reduce automatic cleanup, but the browser decides whether to grant the request.

## Encrypted backups

Exported backups are encrypted in the browser with AES-256-GCM. The encryption key is derived from the passphrase using PBKDF2-SHA256 with 310,000 iterations. The passphrase is not stored by Pause Map. A backup can only be restored with its correct passphrase; a lost passphrase cannot be recovered.

## Safety text

Safety-related phrase checks run in the browser. Their input is not logged or transmitted by Pause Map. These checks are limited automated matching, not a clinical assessment, and may miss important situations.

## Your choices

You can delete an individual reflection, delete all local Pause Map data, and create or restore encrypted backups from Settings. Deleting browser data through browser settings may also delete reflections.

## Changes to this document

If the project adds networked features, hosted inference, analytics, sync, or accounts, this document must be updated before those features are released.
