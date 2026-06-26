# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and follows [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- UI screenshot added to the README.
- MIT license added.
- Note about development with Claude Code and `glm-5.2:cloud` added.
- New documentation files: `CONTRIBUTING.md`, `ARCHITECTURE.md`, `SECURITY.md`, `CHANGELOG.md`.
- Internationalization (i18n) for the frontend UI with a language switcher (German and English, extensible).

## [1.0.0] - 2026-06-26

### Added
- Go backend with `/healthz` and `/api/improve` endpoints.
- Frontend as a static HTML page with nginx as a reverse proxy.
- Docker Compose stack for backend + frontend.
- Support for the tones `info` and `highlight`.
- Local processing via Ollama without an external cloud API.