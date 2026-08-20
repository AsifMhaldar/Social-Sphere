---
tags:
  - guide
  - obsidian
  - mcp
---

# Obsidian MCP Setup

This vault is connected to opencode through the **Local REST API** plugin, which ships its own built-in MCP server — no third-party MCP package needed.

## How it works

```
opencode (MCP client)
   │  Streamable HTTP + Authorization: Bearer <key>
   ▼
Local REST API plugin  ──  https://127.0.0.1:27124/mcp/
   │
   ▼
Obsidian vault (this Docs/ folder)
```

## One-time setup (Obsidian)

1. Install [Obsidian](https://obsidian.md) (free for personal use).
2. Open this folder (`Docs/`) as a vault: **Open another vault → Open folder as vault**.
3. Install the **Local REST API** plugin: Settings → Community plugins → Browse → search "Local REST API" (author: coddingtonbear) → Install → Enable.
4. Open **Settings → Local REST API** and copy the **API key**.
5. Optional: under the same settings, enable **"Enable HTTP server"** (port `27123`) as the plain-HTTP fallback.

## One-time setup (opencode / Windows)

The key is read from an environment variable named `OBSIDIAN_API_KEY`. Set it persistently, then **restart opencode**:

```powershell
setx OBSIDIAN_API_KEY "paste-your-key-here"
```

(Change is for new processes — open a fresh terminal / restart opencode after `setx`.)

Config lives in `opencode.json` at the repo root:

```json
{
  "mcp": {
    "obsidian": {
      "type": "remote",
      "url": "https://127.0.0.1:27124/mcp/",
      "headers": { "Authorization": "Bearer {env:OBSIDIAN_API_KEY}" },
      "enabled": true
    }
  }
}
```

> **TLS note:** the plugin uses a self-signed certificate. If opencode can't verify it, either trust the cert (`https://127.0.0.1:27124/obsidian-local-rest-api.crt`) or use the HTTP fallback URL `http://127.0.0.1:27123/mcp/` in the config above.

## Verify

1. Plugin is up:
   ```powershell
   curl -k https://127.0.0.1:27124/
   # -> {"status":"OK",...}
   ```
2. After restarting opencode, the `obsidian` MCP server should be connected; I will then have tools like `vault_list`, `vault_read`, `vault_write`, `search_simple`, `tag_list`.

## MCP tools available (from the plugin)

| Tool | Purpose |
| --- | --- |
| `vault_list` | List files/dirs in the vault |
| `vault_read` | Read a file's content/frontmatter/tags |
| `vault_write` | Create or overwrite a note |
| `vault_append` | Append content to a note |
| `vault_patch` | Patch a heading/block/frontmatter |
| `vault_delete` / `vault_move` / `vault_copy` | Manage notes |
| `search_simple` | Full-text search |
| `tag_list` | List all tags |
| `open_file` | Open a note in the Obsidian UI |
