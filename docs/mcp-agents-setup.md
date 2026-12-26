# Conectar Agentes de IA al Servidor MCP de `joshtin.tech`

Este portafolio expone un servidor **Model Context Protocol (MCP)** oficial en `/api/mcp` mediante **`@payloadcms/plugin-mcp`** (Streamable HTTP + autenticación por API Key Bearer).

Con él puedes pedirle a **Claude Code**, **Claude Desktop**, **Codex**, **Gemini CLI** o **Antigravity** que agreguen proyectos, actualicen el copy de secciones o modifiquen metadatos SEO sin entrar manualmente al panel de Payload CMS.

---

## 1. Crear una API Key en Payload Admin

1. Inicia tu servidor (`pnpm dev` o despliegue en producción).
2. Ve a `/admin` → **MCP → API Keys**.
3. Haz clic en **Create New**.
4. Asigna un nombre descriptivo (por ejemplo: `Claude Local`, `Codex Portfolio`, `Gemini Assistant`).
5. Marca únicamente los permisos que necesita ese cliente:
   - **Colecciones**: `projects`, `pages`, `experiences`, `education`, `skills`, `posts`, `media` (`delete` desactivado en `media`).
   - **Globals**: `site-settings` (`find`, `update`).
   - **Custom Tools** recomendadas:
     - `upsertPortfolioProject`
     - `upsertBlogPost`
     - `updateHeroAndIdentity`
     - `updatePageBlockCopy`
     - `updateSeoMetadata`
   - **Resources**: `portfolio://cms-guide`.
6. Guarda y **copia la API Key** generada (guárdala en un gestor seguro; no la subas a Git).

---

## 2. Conectar clientes MCP

> Reemplaza `TU_MCP_API_KEY` por la llave generada en `/admin`.
> En producción, sustituye `http://127.0.0.1:3000` por `https://joshtin.tech`.

### Claude Code

```bash
claude mcp add --transport http joshtin-portfolio http://127.0.0.1:3000/api/mcp \
  --header "Authorization: Bearer TU_MCP_API_KEY"
```

### Claude Desktop / Cursor / Windsurf (`mcp-remote`)

```json
{
  "mcpServers": {
    "joshtin-portfolio": {
      "command": "npx",
      "args": [
        "-y",
        "mcp-remote",
        "http://127.0.0.1:3000/api/mcp",
        "--header",
        "Authorization: Bearer TU_MCP_API_KEY"
      ]
    }
  }
}
```

### Antigravity (`~/.gemini/config/mcp_config.json`)

```json
{
  "mcpServers": {
    "joshtin-portfolio": {
      "serverUrl": "http://127.0.0.1:3000/api/mcp",
      "headers": {
        "Authorization": "Bearer TU_MCP_API_KEY"
      }
    }
  }
}
```

### Codex CLI (`~/.codex/config.toml`) — Recomendado con variable de entorno

```toml
[mcp_servers.joshtin-portfolio]
url = "http://127.0.0.1:3000/api/mcp"
bearer_token_env_var = "JOSHTIN_CODEX_MCP_TOKEN"
```

Define la variable `JOSHTIN_CODEX_MCP_TOKEN` en tu entorno de usuario (en Windows, PowerShell: `[Environment]::SetEnvironmentVariable('JOSHTIN_CODEX_MCP_TOKEN', 'TU_MCP_API_KEY', 'User')`) y reinicia Codex.

### Gemini CLI (`~/.gemini/settings.json`)

```json
{
  "mcpServers": {
    "joshtin-portfolio": {
      "httpUrl": "http://127.0.0.1:3000/api/mcp",
      "headers": {
        "Authorization": "Bearer TU_MCP_API_KEY"
      }
    }
  }
}
```

---

## 3. Herramientas personalizadas incluidas

| Tool | Qué hace |
|---|---|
| `upsertPortfolioProject` | Crea o actualiza un proyecto por `slug` (`es`/`en`), resuelve `techStackNames` contra `skills`, convierte `caseStudyMarkdown` a Lexical JSON válido, publica y revalida rutas. |
| `upsertBlogPost` | Crea o actualiza una entrada de blog por `slug` (`es`/`en`), convierte `contentMarkdown` a Lexical JSON válido, asigna categoría, tags, serie y SEO, publica o deja en borrador y revalida rutas. |
| `updateHeroAndIdentity` | Actualiza saludo, nombre, rol, pitch, disponibilidad, ubicación, título "Sobre Mí", bio extendida en Markdown y métricas en `site-settings`. |
| `updatePageBlockCopy` | Edita `title`, `subtitle`, `eyebrow`, `greeting`, `subheadline` o visibilidad de un bloque puntual de `pages` (`slug: "home"` por defecto) sin sobrescribir el resto del layout. |
| `updateSeoMetadata` | Actualiza `metaTitle`, `metaDescription` y `keywords` en `site-settings` y revalida los metadatos públicos. |

Además, el recurso `portfolio://cms-guide` entrega a cualquier agente la estructura exacta del CMS.

---

## 4. Pruebas rápidas con `curl`

### Verificar rechazo sin token (esperado `401`)

```bash
curl -i "http://127.0.0.1:3000/api/mcp" \
  -X POST \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":"1","method":"tools/list","params":{}}'
```

### Listar herramientas con token

```bash
curl -i "http://127.0.0.1:3000/api/mcp" \
  -X POST \
  -H "Authorization: Bearer TU_MCP_API_KEY" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":"1","method":"tools/list","params":{}}'
```

---

## 5. Ejemplos de prompts para tus agentes

- *"Usa `upsertPortfolioProject` para agregar un proyecto llamado `PulseAPI` (`slug: pulse-api`) con stack Next.js, TypeScript y PostgreSQL, en español y publicado como destacado."*
- *"Actualiza el `metaTitle` y `metaDescription` de mi portafolio en español usando `updateSeoMetadata` enfocado en vacantes Fullstack / Frontend Senior."*
- *"Con `updatePageBlockCopy`, mejora el subtítulo del bloque `projects` en `home` para que suene más directo y orientado a impacto."*
