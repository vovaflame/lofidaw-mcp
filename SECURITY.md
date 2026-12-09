# Security policy

## Supported versions

Only the latest release of lofidaw-mcp gets fixes. `npx -y github:vovaflame/lofidaw-mcp` and the Docker image `ghcr.io/vovaflame/lofidaw-mcp:latest` always run the latest one.

## Reporting a vulnerability

Please do not open a public issue. Write to **support@lofidaw.com** with the subject "Security", or use GitHub's [private vulnerability reporting](https://github.com/vovaflame/lofidaw-mcp/security/advisories/new). You get an answer within 3 days, and a fix for a confirmed issue is released as soon as it is ready.

## Scope

This repository is a small stdio relay with no dependencies. It forwards MCP requests only to the Lofi DAW app's endpoint on `127.0.0.1` (or the address in `LOFIDAW_MCP_URL`). Issues in the Lofi DAW app itself are welcome at the same address.
