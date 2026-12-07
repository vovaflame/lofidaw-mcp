#!/bin/sh
# Builds dist/lofidaw-mcp.mcpb for Claude Desktop (a zip: manifest.json, icon, the Node server and package.json)
# and writes its SHA-256 into server.json.
set -e
cd "$(dirname "$0")"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
cp connect/manifest.json connect/icon.png package.json "$TMP/"
cp -R server "$TMP/server"
mkdir -p dist; rm -f dist/lofidaw-mcp.mcpb
(cd "$TMP" && zip -qrX "$OLDPWD/dist/lofidaw-mcp.mcpb" manifest.json icon.png package.json server)
SHA=$(openssl dgst -sha256 dist/lofidaw-mcp.mcpb | awk '{print $2}')
node -e 'const f="server.json",s=require("./"+f);s.packages[0].fileSha256=process.argv[1];require("fs").writeFileSync(f,JSON.stringify(s,null,2)+"\n")' "$SHA"
echo "dist/lofidaw-mcp.mcpb $SHA"
