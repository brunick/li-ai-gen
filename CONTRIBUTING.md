# Contributing

Thanks for your interest in the LinkedIn Text Optimizer!

## How to contribute

- Report bugs or suggest improvements
- Improve the documentation
- Submit code contributions

## Before you start

1. The project targets a fully local, privacy-first setup. New features should not undermine this principle.
2. Pull requests should branch from an up-to-date `main` and include a clear description of the goal.
3. For larger changes, a short issue or a draft PR is sensible to avoid duplicated work.

## Conventional Commits

Commits follow the format `type(scope): subject`, plus a matching Gitmoji, for example:

- `✨ feat(backend): add tone endpoint`
- `🐛 fix(frontend): disable submit while loading`
- `📝 docs(readme): update configuration section`

## Build & Test

The Docker Compose stack must build successfully before a commit:

```sh
docker compose up --build
```

## Code Style

- **Go**: idiomatic, formatted with `gofmt`.
- **Frontend**: vanilla JS and static HTML, no additional build tools.
- No external client libraries for Ollama — the API is accessed directly via `net/http`.