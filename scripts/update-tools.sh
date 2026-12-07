#!/bin/sh
# Refreshes server/tools.json and server/instructions.json from the installed Lofi DAW (its bridge answers without opening a window).
set -e
cd "$(dirname "$0")/.."
APP="/Applications/Lofi DAW.app"; [ -d "$APP" ] || APP="/Applications/LofiDAW.app"
printf '%s\n' '{"jsonrpc":"2.0","id":0,"method":"initialize","params":{"protocolVersion":"2025-06-18"}}' '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' \
  | "$APP/Contents/MacOS/LofiDAW" --mcp > /tmp/lofidaw-tools.out
node -e '
const fs=require("fs");const [i,t]=fs.readFileSync("/tmp/lofidaw-tools.out","utf8").trim().split("\n").map(JSON.parse);
fs.writeFileSync("server/tools.json",JSON.stringify(t.result.tools,null,1)+"\n");
fs.writeFileSync("server/instructions.json",JSON.stringify({instructions:i.result.instructions.replace(/LofiDAW/g,"Lofi DAW")},null,1)+"\n");
console.log(t.result.tools.length+" tools")'
