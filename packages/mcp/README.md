# Socion MCP

Local stdio MCP server for the classical Model A catalog. Cursor (or any MCP client) can list TIMs, read a type, and look up an intertype relation without calling the live app.

```bash
pnpm --filter @socion/domain build
pnpm --filter @socion/mcp build
```

Add to an MCP client:

```json
{
  "mcpServers": {
    "socion": {
      "command": "node",
      "args": ["packages/mcp/dist/index.js"]
    }
  }
}
```

Run from the repository root so `@socion/domain` resolves.
