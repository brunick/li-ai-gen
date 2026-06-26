# Security

## Datenschutz

LinkedIn Text Optimizer ist bewusst als lokales Tool konzipiert:

- Alle Texte werden über Ollama auf deinem eigenen Rechner verarbeitet.
- Es gibt keinen externen API-Key, keinen Cloud-Dienst und kein Telemetrie-Backend.
- Verwende ausschließlich lokale GGUF-Modelle (z. B. `gemma3`, `llama3.2`, `qwen3.5:9b`).
- Modelle mit Suffix `:cloud` (z. B. `glm-5.2:cloud`) leiten Anfragen an externe Infrastruktur weiter und stehen dem ursprünglichen Datenschutzgedanken entgegen.

## Sicherheitslücken melden

Wenn du ein Sicherheitsproblem findest, öffne bitte ein Issue mit dem Präfix `[Security]`. Für besonders sensible Themen kannst du mich direkt über das GitHub-Profil kontaktieren.

Bitte keinen öffentlichen Exploit oder Proof-of-Concept posten, bevor das Problem behoben ist.

## Verantwortungsvolle Offenlegung

- Gib dem Betreuer angemessen Zeit zur Behebung.
- Halte Details zurück, bis eine korrigierte Version verfügbar ist.
- Bestätige nach der Veröffentlichung eines Fixes die Lösung.
