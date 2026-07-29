# Optional local Ollama setup

Pause Map works fully without AI. Ollama is optional and is only contacted after you press **Polish with local AI** or **Create local draft** in My Compass.

1. Install Ollama from [ollama.com](https://ollama.com/download).
2. In a terminal, download the local model used by Pause Map:

   ```bash
   ollama pull llama3.2:3b
   ```

3. Allow this public site to reach your local Ollama server, then restart Ollama:

   ```bash
   OLLAMA_ORIGINS=https://carlamhs.github.io ollama serve
   ```

   If Ollama runs as an application or service, set `OLLAMA_ORIGINS` in that platform's environment settings instead. Do not expose Ollama to your network: Pause Map only uses `http://127.0.0.1:11434`.

4. Open Pause Map → Settings → Local AI → **Check connection**.

The selected field text, or the confirmed reflection text used for a Compass draft, is sent to the local Ollama process on your device. Pause Map does not use an API key or a hosted model. Choose a locally downloaded model; do not configure a cloud model if you want reflection content to remain on your device.

If Ollama cannot be reached, the app leaves your wording unchanged and all deterministic reflection features remain available.
