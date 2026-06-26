# LinkedIn Text Optimizer

A small local tool that turns simple raw text into a more professional, buzzword-aware
version for the Info or Highlights section of a LinkedIn profile. Generation happens
entirely locally via [Ollama](https://ollama.com) — no data ever leaves your machine.

![Screenshot of the LinkedIn Text Optimizer UI](screenshot.png)

Further documentation: [Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

## Structure

- **backend/** — Go REST API (`POST /api/improve`, `GET /healthz`). Talks to Ollama via plain HTTP (`net/http`), without any Ollama client/SDK.
- **frontend/** — static HTML + minimal vanilla-JS, served through nginx. nginx reverse-proxies `/api/*` to the backend (same origin → no CORS needed).
- **docker-compose.yml** — stack with `backend` + `frontend`. Ollama runs **not** in the stack, but locally on your host.

## Prerequisites

1. Docker + Docker Compose v2
2. A locally running Ollama on the host (`http://localhost:11434`), e.g.:
   ```sh
   ollama serve
   ollama pull gemma3
   ```

## Configuration

Via environment variables (defaults in parentheses):

| Variable            | Default                                  | Meaning |
|---------------------|------------------------------------------|---------|
| `OLLAMA_BASE_URL`   | `http://host.docker.internal:11434`      | Address of your local Ollama instance |
| `OLLAMA_MODEL`      | `gemma3`                                 | Model name Ollama should use (must be available locally in Ollama) |
| `PORT`              | `8080`                                   | Backend port (internal) |

> **Local vs. cloud:** Use only locally installed GGUF models (e.g. `gemma3`, `llama3.2`,
> `qwen3.5:9b`) so no text is sent to external services. Models with the `:cloud`
> suffix (e.g. `glm-5.2:cloud`) forward requests to ollama.com — not intended for the
> privacy focus of this tool. List available local models:
> ```sh
> curl -s http://localhost:11434/api/tags
> ```

`host.docker.internal` is resolved in the Compose file via `extra_hosts: host-gateway` (works on Linux).

## Start

```sh
# Default (local Ollama, model llama3)
docker compose up --build

# custom model / different Ollama address
OLLAMA_MODEL=qwen3.5:9b OLLAMA_BASE_URL=http://host.docker.internal:11434 docker compose up --build
```

UI: http://localhost:8090
API (through the same frontend gateway): http://localhost:8090/api/improve

> The backend only listens on the internal Docker network (`backend:8080`) and is
> proxied through by nginx. For direct access to the raw port, add a mapping like
> `"8082:8080"` to the backend service in `docker-compose.yml`.

## Internationalization

The frontend UI ships with **German** and **English** and a language switcher in the
header. The chosen language is persisted in `localStorage`; the default is derived from
the browser locale (falls back to English). Adding another language only requires
extending the `translations` object in `frontend/app.js` and registering a new
`<option>` in `frontend/index.html`.

## API example

```sh
curl -s http://localhost:8090/api/improve \
  -H 'Content-Type: application/json' \
  -d '{"text":"Built CI/CD pipeline, made deployments faster.","tone":"info"}'
```

Response:
```json
{"improved":"<polished text>","model":"gemma3"}
```

`tone` is optional: `"info"` (default) or `"highlight"`.

## Notes

- The output keeps the language of the input text (German → German, English → English).
- If Ollama is unreachable, the backend responds with `502 Bad Gateway` and a plain-text message.

## License & Build

This project is licensed under the [MIT License](LICENSE).

Built with [Claude Code](https://claude.ai/code) and the Ollama cloud model `glm-5.2:cloud`.