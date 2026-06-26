# LinkedIn Text Optimizer

Kleines lokales Tool, das aus einfachem Rohtext eine professionellere, buzzword-bewusste
Fassung für den Info- bzw. Highlights-Bereich eines LinkedIn-Profils macht. Die Generierung
erfolgt vollständig lokal über [Ollama](https://ollama.com) — es verlassen keine Daten deinen Rechner.

![Screenshot der LinkedIn Text Optimizer UI](screenshot.png)

Weitere Dokumentation: [Architecture](ARCHITECTURE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Changelog](CHANGELOG.md)

## Aufbau

- **backend/** — Go-REST-API (`POST /api/improve`, `GET /healthz`). Spricht Ollama per schlichtem HTTP (`net/http`), ohne Ollama-Client/SDK.
- **frontend/** — statisches HTML + minimales Vanilla-JS, ausgeliefert über nginx. nginx reverse-proxyt `/api/*` an das Backend (gleicher Origin → kein CORS nötig).
- **docker-compose.yml** — Stack mit `backend` + `frontend`. Ollama läuft **nicht** im Stack, sondern lokal auf deinem Host.

## Voraussetzungen

1. Docker + Docker Compose v2
2. Lokal laufendes Ollama auf dem Host (`http://localhost:11434`), z. B.:
   ```sh
   ollama serve
   ollama pull gemma3
   ```

## Konfiguration

Per ENV-Variablen (Defaults in Klammern):

| Variable            | Default                                  | Bedeutung |
|---------------------|------------------------------------------|-----------|
| `OLLAMA_BASE_URL`   | `http://host.docker.internal:11434`      | Adresse deiner lokalen Ollama-Instanz |
| `OLLAMA_MODEL`      | `gemma3`                                 | Modellname, das Ollama nutzen soll (muss lokal in Ollama vorhanden sein) |
| `PORT`              | `8080`                                   | Backend-Port (intern) |

> **Lokal vs. Cloud:** Nutze nur lokal installierte GGUF-Modelle (z. B. `gemma3`, `llama3.2`,
> `qwen3.5:9b`), damit keine Texte an externe Dienste gehen. Modelle mit Suffix `:cloud`
> (z. B. `glm-5.2:cloud`) leiten Anfragen an ollama.com weiter — für den Datenschutzgedanken
> dieses Tools nicht vorgesehen. Verfügbare lokale Modelle anzeigen:
> ```sh
> curl -s http://localhost:11434/api/tags
> ```

`host.docker.internal` wird im Compose-File über `extra_hosts: host-gateway` aufgelöst (Linux-tauglich).

## Start

```sh
# Default (lokal Ollama, Modell llama3)
docker compose up --build

# eigenes Modell / andere Ollama-Adresse
OLLAMA_MODEL=qwen3.5:9b OLLAMA_BASE_URL=http://host.docker.internal:11434 docker compose up --build
```

UI: http://localhost:8090
API (über das gleiche Frontend-Gateway): http://localhost:8090/api/improve

> Das Backend lauscht nur im internen Docker-Netzwerk (`backend:8080`) und wird
> von nginx durchgereicht. Für direkten Zugriff auf den Roh-Port füge in
> `docker-compose.yml` ein Mapping wie `"8082:8080"` beim Backend-Service hinzu.

## API-Beispiel

```sh
curl -s http://localhost:8090/api/improve \
  -H 'Content-Type: application/json' \
  -d '{"text":"Hab CI/CD Pipeline gebaut, Deployments schneller gemacht.","tone":"info"}'
```

Antwort:
```json
{"improved":"<polierter Text>","model":"gemma3"}
```

`tone` ist optional: `"info"` (Default) oder `"highlight"`.

## Hinweise

- Die Ausgabe hält die Sprache des Input-Texts bei (deutsch → deutsch, englisch → englisch).
- Ist Ollama nicht erreichbar, antwortet das Backend mit `502 Bad Gateway` und einer Klartext-Meldung.

## Lizenz & Build

Dieses Projekt steht unter der [MIT License](LICENSE).

Entwickelt mit [Claude Code](https://claude.ai/code) und dem Ollama-Cloud-Modell `glm-5.2:cloud`.