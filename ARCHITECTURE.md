# Architecture

## Overview

The LinkedIn Text Optimizer is a small, containerized stack of three layers:

- **Frontend**: static HTML + vanilla-JS, served by nginx.
- **Backend**: Go REST API, talks directly to Ollama.
- **LLM**: Ollama runs on the host, outside the Docker stack.

```
┌──────────────┐
│   Browser    │
└──────┬───────┘
       │ http://localhost:8090
┌──────▼───────┐      ┌──────────────┐      ┌──────────────┐
│   nginx      │──────▶│   backend    │──────▶│    Ollama    │
│   :8090      │ /api/*│   :8080      │ HTTP  │  :11434      │
└──────────────┘      └──────────────┘      └──────────────┘
```

## Frontend

- Path: `frontend/`
- A single static page (`index.html`) with embedded CSS and JavaScript.
- Communicates with the backend exclusively through nginx — no CORS required.
- Supports two tones: `info` and `highlight`.
- Buttons to copy and clear the output.
- Lightweight i18n with a language switcher; currently German and English, extensible
  to additional languages (see `frontend/app.js`).

## Backend

- Path: `backend/`
- Go program with two endpoints:
  - `GET /healthz` — liveness check.
  - `POST /api/improve` — accepts JSON `{ "text": "...", "tone": "info" }` and returns `{ "improved": "...", "model": "..." }`.
- Talks to Ollama via a simple `net/http` request to `/api/generate`.
- Builds the prompt server-side and instructs the model to phrase the raw text more professionally.
- No Ollama SDK, no external framework.

## Docker Stack

- `docker-compose.yml` starts two services:
  - `backend` — builds the Go program.
  - `frontend` — builds an nginx image with the static files.
- `extra_hosts: ["host-gateway:host-gateway"]` enables access to `host.docker.internal` on Linux.
- Ollama must be running locally before startup; otherwise the backend responds with `502 Bad Gateway`.

## Data flow

1. The user enters raw text and selects the desired tone.
2. JavaScript sends a POST request to `/api/improve`.
3. nginx forwards the request to the backend.
4. The backend builds the prompt and calls Ollama on the host.
5. The improved version is returned to the frontend and displayed.