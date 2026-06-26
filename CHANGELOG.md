# Changelog

Alle wesentlichen Änderungen dieses Projekts werden hier dokumentiert.

Das Format lehnt sich an [Keep a Changelog](https://keepachangelog.com/de/1.0.0/) an und folgt [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

### Added
- Screenshot der UI in die README aufgenommen.
- MIT-Lizenz hinzugefügt.
- Hinweis auf Entwicklung mit Claude Code und `glm-5.2:cloud` ergänzt.
- Neue Dokumentationsdateien: `CONTRIBUTING.md`, `ARCHITECTURE.md`, `SECURITY.md`, `CHANGELOG.md`.

## [1.0.0] - 2026-06-26

### Added
- Go-Backend mit Endpunkten `/healthz` und `/api/improve`.
- Frontend als statische HTML-Seite mit nginx als Reverse-Proxy.
- Docker-Compose-Stack für Backend + Frontend.
- Unterstützung für die Töne `info` und `highlight`.
- Lokale Verarbeitung über Ollama ohne externe Cloud-API.
