#!/bin/sh
# Builds dist/lofidaw-mcp.mcpb (a zip with manifest.json, icon and the launcher) and prints its SHA-256.
set -e
cd "$(dirname "$0")"
mkdir -p dist
rm -f dist/lofidaw-mcp.mcpb
(cd connect && zip -qrX ../dist/lofidaw-mcp.mcpb manifest.json icon.png server)
openssl dgst -sha256 dist/lofidaw-mcp.mcpb
