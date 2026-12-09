# Lofi DAW MCP server in a container: for MCP directories that inspect the server, and for clients that run
# servers in Docker. It lists every tool offline; tool calls reach Lofi DAW on the Mac through LOFIDAW_MCP_URL
# (from Docker Desktop: http://host.docker.internal:47863/mcp).
FROM node:22-alpine
LABEL io.modelcontextprotocol.server.name="io.github.vovaflame/lofidaw" \
      org.opencontainers.image.source="https://github.com/vovaflame/lofidaw-mcp" \
      org.opencontainers.image.description="MCP server for Lofi DAW, a free beat-making app for Mac" \
      org.opencontainers.image.licenses="MIT"
WORKDIR /app
COPY package.json ./
COPY server ./server
USER node
ENTRYPOINT ["node", "server/index.js"]
