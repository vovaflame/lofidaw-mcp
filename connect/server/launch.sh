#!/bin/sh
# Starts the Lofi DAW MCP bridge (stdio). The app window does not open; the bridge talks to the running app.
start() { [ -x "$1/Contents/MacOS/LofiDAW" ] && exec "$1/Contents/MacOS/LofiDAW" --mcp; }
start "/Applications/Lofi DAW.app"
start "/Applications/LofiDAW.app"
start "$HOME/Applications/Lofi DAW.app"
start "$HOME/Applications/LofiDAW.app"
start "$(mdfind "kMDItemCFBundleIdentifier == 'com.lofidaw.app'" | head -1)"
start "$(mdfind "kMDItemCFBundleIdentifier == 'LofiDAW'" | head -1)"
echo "Lofi DAW is not installed on this Mac. Get it free at https://lofidaw.com/download" >&2
exit 1
