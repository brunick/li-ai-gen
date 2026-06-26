# Contributing

Danke, dass du dich für das LinkedIn Text Optimizer interessierst!

## Wie du mitwirken kannst

- Fehler melden oder Verbesserungsvorschläge machen
- Dokumentation verbessern
- Code-Beiträge einreichen

## Bevor du loslegst

1. Das Projekt richtet sich an ein vollständig lokales Datenschutz-Setup. Neue Funktionen sollten diesen Grundsatz nicht untergraben.
2. Pull Requests sollten von einem aktuellen `main`-Branch ausgehen und eine klare Beschreibung des Ziels enthalten.
3. Für größere Änderungen ist ein kurzes Issue oder ein Draft-PR sinnvoll, um Abstimmung zu vermeiden.

## Conventional Commits

Commits folgen dem Format `type(scope): subject`, ergänzt um ein passendes Gitmoji, zum Beispiel:

- `✨ feat(backend): add tone endpoint`
- `🐛 fix(frontend): disable submit while loading`
- `📝 docs(readme): update configuration section`

## Build & Test

Der Docker-Compose-Stack muss vor einem Commit erfolgreich bauen:

```sh
docker compose up --build
```

## Code Style

- **Go**: Idiomatisch, mit `gofmt` formatiert.
- **Frontend**: Vanilla JS und statisches HTML, keine zusätzlichen Build-Tools.
- Keine externen Client-Bibliotheken für Ollama — die API wird über `net/http` direkt angesprochen.
