# Changelog

## 1.3.0 — 2026-12-09

- Every tool now starts with what it does, says when to use it instead of a similar tool, what it changes and how to undo it, and every field has a description.
- Docker image `ghcr.io/vovaflame/lofidaw-mcp`, also listed in the MCP Registry. It runs as a non-root user.
- Plain MIT license text, so GitHub and directories recognize it. The Lofi DAW app keeps its own EULA.
- `npm test` runs on Node 22 and checks that every tool and field is described.
- README: configuration, security and privacy, Docker setup.

## 1.2.0 — 2026-12-07

- 42 tools instead of 77: related actions share one tool with an `action` field. Old names still work.

## 1.1.0 — 2026-12-07

- Open-source stdio server in Node, no dependencies: relays to the app's local API and lists all tools even when the app is closed. Runs with `npx -y github:vovaflame/lofidaw-mcp`.

## 1.0.0 — 2026-12-07

- First release: Claude Desktop extension for Lofi DAW.
