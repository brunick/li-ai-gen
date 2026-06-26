# Architecture

## Überblick

Das LinkedIn Text Optimizer ist ein kleiner, containerisierter Stack aus drei Schichten:

- **Frontend**: statisches HTML + Vanilla-JS, ausgeliefert durch nginx.
- **Backend**: Go-REST-API, spricht direkt mit Ollama.
- **LLM**: Ollama läuft auf dem Host außerhalb des Docker-Stacks.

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

- Pfad: `frontend/`
- Eine einzige statische Seite (`index.html`) mit eingebettetem CSS und JavaScript.
- Kommuniziert ausschließlich über nginx mit dem Backend — kein CORS erforderlich.
- Unterstützt zwei Töne: `info` und `highlight`.
- Buttons zum Kopieren und Leeren der Ausgabe.

## Backend

- Pfad: `backend/`
- Go-Programm mit zwei Endpunkten:
  - `GET /healthz` — Liveness-Check.
  - `POST /api/improve` — Nimmt JSON `{ "text": "...", "tone": "info" }` entgegen und gibt `{ "improved": "...", "model": "..." }` zurück.
- Spricht Ollama über einfachen `net/http`-Request an `/api/generate`.
- Baut den Prompt serverseitig zusammen und gibt das Modell an, den Rohtext professioneller zu formulieren.
- Kein Ollama-SDK, kein externes Framework.

## Docker Stack

- `docker-compose.yml` startet zwei Services:
  - `backend` — baut das Go-Programm.
  - `frontend` — baut ein nginx-Image mit den statischen Dateien.
- `extra_hosts: ["host-gateway:host-gateway"]` ermöglicht den Zugriff auf `host.docker.internal` unter Linux.
- Ollama muss vor dem Start lokal laufen, ansonsten antwortet das Backend mit `502 Bad Gateway`.

## Datenfluss

1. Nutzer gibt Rohtext ein und wählt den gewünschten Ton.
2. JavaScript sendet einen POST-Request an `/api/improve`.
3. nginx leitet den Request an das Backend weiter.
4. Backend baut den Prompt und ruft Ollama auf dem Host auf.
5. Die verbesserte Fassung wird zurück an das Frontend gereicht und angezeigt.
