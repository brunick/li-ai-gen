# LinkedIn Text Optimizer

Kleines lokales Tool, das aus einfachem Rohtext eine professionellere, buzzword-bewusste
Fassung für den Info- bzw. Highlights-Bereich eines LinkedIn-Profils macht. Die Generierung
erfolgt vollständig lokal über [Ollama](https://ollama.com) — es verlassen keine Daten deinen Rechner.

## Aufbau

- **backend/** — Go-REST-API (`POST /api/improve`, `GET /healthz`). Spricht Ollama per schlichtem HTTP (`net/http`), ohne Ollama-Client/SDK.
- **frontend/** — statisches HTML + minimales Vanilla-JS, ausgeliefert über nginx. nginx reverse-proxyt `/api/*` an das Backend (gleicher Origin → kein CORS nötig).
- **docker-compose.yml** — Stack mit `backend` + `frontend`. Ollama läuft **nicht** im Stack, sondern lokal auf deinem Host.

## Voraussetzungen

1. Docker + Docker Compose v2
2. Lokal laufendes Ollama auf dem Host (`http://localhost:11434`), z. B.:
   ```sh
   ollama serve
   ollama pull llama3
   ```

## Konfiguration

Per ENV-Variablen (Defaults in Klammern):

| Variable            | Default                                  | Bedeutung |
|---------------------|------------------------------------------|-----------|
| `OLLAMA_BASE_URL`   | `http://host.docker.internal:11434`      | Adresse deiner lokalen Ollama-Instanz |
| `OLLAMA_MODEL`      | `llama3`                                 | Modellname, das Ollama nutzen soll |
| `PORT`              | `8080`                                   | Backend-Port (intern) |

`host.docker.internal` wird im Compose-File über `extra_hosts: host-gateway` aufgelöst (Linux-tauglich).

## Start

```sh
# Default (lokal Ollama, Modell llama3)
docker compose up --build

# eigenes Modell / andere Ollama-Adresse
OLLAMA_MODEL=llama3.1 OLLAMA_BASE_URL=http://host.docker.internal:11434 docker compose up --build
```

UI: http://localhost:8081
Direkte API: http://localhost:8080

## API-Beispiel

```sh
curl -s http://localhost:8080/api/improve \
  -H 'Content-Type: application/json' \
  -d '{"text":"Hab CI/CD Pipeline gebaut, Deployments schneller gemacht.","tone":"info"}'
```

Antwort:
```json
{"improved":"<polierter Text>","model":"llama3"}
```

`tone` ist optional: `"info"` (Default) oder `"highlight"`.

## Hinweise

- Die Ausgabe hält die Sprache des Input-Texts bei (deutsch → deutsch, englisch → englisch).
- Ist Ollama nicht erreichbar, antwortet das Backend mit `502 Bad Gateway` und einer Klartext-Meldung.