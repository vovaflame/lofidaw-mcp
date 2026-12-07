# For MCP directories that inspect the server in a container. It lists the tools; tool calls need Lofi DAW on a Mac.
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY server ./server
ENTRYPOINT ["node", "server/index.js"]
