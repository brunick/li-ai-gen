# Security

## Privacy

The LinkedIn Text Optimizer is intentionally designed as a local tool:

- All text is processed via Ollama on your own machine.
- There is no external API key, no cloud service, and no telemetry backend.
- Use only local GGUF models (e.g. `gemma3`, `llama3.2`, `qwen3.5:9b`).
- Models with the `:cloud` suffix (e.g. `glm-5.2:cloud`) forward requests to external infrastructure and run counter to the original privacy intent.

## Reporting a vulnerability

If you find a security issue, please open an issue with the `[Security]` prefix. For especially sensitive matters, contact me directly via my GitHub profile.

Please do not post a public exploit or proof of concept before the issue is fixed.

## Responsible disclosure

- Give the maintainer reasonable time to fix the issue.
- Withhold details until a corrected version is available.
- Confirm the fix after a corrected release is published.