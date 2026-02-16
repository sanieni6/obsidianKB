# ObsidianKB MCP Server — Project Plan

> A collaborative, Git-backed Obsidian knowledge base toolkit accessible from any AI-powered tool (Cursor, Claude Code, Gemini CLI, or any MCP-compatible client).

---

## 1. Vision

Enable development teams to **create, search, and maintain a shared knowledge base** directly from their AI-powered development tools — without ever leaving their IDE or terminal.

The knowledge base lives as an **Obsidian vault** (plain markdown files) backed by **Git**, making it portable, version-controlled, and human-readable even without any tooling.

### Core Principles

- **No vendor lock-in** — It's just markdown + Git. Obsidian is optional for viewing.
- **AI-native** — Every tool is designed to be called by an LLM, not just a human.
- **Skill-driven writing** — Each documentation type has a dedicated skill (template + guidelines) so the AI produces consistently structured, high-quality entries.
- **Pull before read, push after write** — The sync model is simple and predictable.
- **Zero config for teammates** — Clone the repo, point the MCP config at it, done.

---

## 2. Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   MCP Clients                       │
│  Cursor  │  Claude Code  │  Gemini CLI  │  Claude AI │
└─────────────────┬───────────────────────────────────┘
                  │ MCP Protocol (stdio)
                  ▼
┌─────────────────────────────────────────────────────┐
│              ObsidianKB MCP Server                  │
│                                                     │
│  ┌───────────┐  ┌───────────┐  ┌────────────────┐  │
│  │   Tools   │  │  Skills   │  │   Git Layer    │  │
│  │           │  │           │  │                │  │
│  │ kb_create │  │ bug_report│  │ pull / commit  │  │
│  │ kb_search │  │ api_doc   │  │ push / status  │  │
│  │ kb_update │  │ component │  │                │  │
│  │ kb_list   │  │ changelog │  │ (shell exec)   │  │
│  │ kb_get    │  │ adr       │  │                │  │
│  │ kb_delete │  │ guide     │  └────────────────┘  │
│  │ kb_sync   │  │ runbook   │                       │
│  └───────────┘  └───────────┘                       │
│                                                     │
│  ┌──────────────────────────────────────────────┐   │
│  │              Search Engine                   │   │
│  │  Frontmatter indexing + full-text search     │   │
│  │  (MiniSearch / Fuse.js)                      │   │
│  └──────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────┐
│              Local Obsidian Vault                   │
│                                                     │
│  /bugs  /docs  /decisions  /changelog  /guides ...  │
│                                                     │
│  ← Git pull/push →  GitHub Remote Repository        │
└─────────────────────────────────────────────────────┘
```

---

## 3. Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Runtime** | Node.js 20+ (LTS) | Universal, fast startup, great for MCP servers |
| **Language** | TypeScript 5.x (strict mode) | Type safety, better DX, aligns with MCP SDK |
| **MCP SDK** | `@modelcontextprotocol/sdk` | Official SDK for building MCP servers |
| **Build** | `tsup` | Zero-config, fast bundler for TypeScript libraries |
| **Git operations** | `execa` | Modern, typed shell execution (replaces `child_process`) — runs system `git` commands |
| **Frontmatter parsing** | `gray-matter` | Parse/stringify YAML frontmatter in markdown files |
| **Search** | `minisearch` | Lightweight, fast full-text search with field boosting |
| **File system** | `node:fs/promises` + `glob` (via `tinyglobby`) | Async file ops + pattern matching |
| **Date handling** | `dayjs` | Lightweight date formatting for entry timestamps |
| **Validation** | `zod` | Runtime validation for tool inputs and config |
| **Testing** | `vitest` | Fast, TypeScript-native testing |
| **Linting** | `biome` | All-in-one linter + formatter, faster than ESLint + Prettier |
| **Package manager** | `pnpm` | Fast, disk-efficient |

### Why NOT these alternatives

| Avoided | Reason |
|---------|--------|
| `simple-git` | Unnecessary dependency — we already require Git installed. `execa` calling `git` directly is leaner, more transparent, and easier to debug. |
| `sqlite` / vector DB | Overkill for markdown search. MiniSearch handles full-text + frontmatter indexing in-memory with zero setup. |
| `eslint` + `prettier` | Biome does both in one tool, faster. |
| Obsidian REST API plugin | Requires Obsidian running. Our server works headlessly — just markdown + Git. |

---

## 4. Vault Structure Convention

```
obsidian-kb/
├── .obsidian/                  # Shared Obsidian config (themes, plugins, hotkeys)
├── .github/
│   └── workflows/
│       └── validate.yml        # CI: lint markdown, check frontmatter
├── bugs/                       # Bug reports and solutions
├── docs/
│   ├── api/                    # REST API documentation
│   ├── components/             # UI component documentation
│   ├── architecture/           # System architecture docs
│   └── infrastructure/         # DevOps, deployment, infra docs
├── decisions/                  # Architecture Decision Records (ADRs)
├── changelog/                  # Release changelogs
├── guides/                     # How-to guides, tutorials, onboarding
├── runbooks/                   # Operational runbooks (incident response, deploy steps)
├── templates/                  # Markdown templates (used by skills)
│   ├── bug-report.md
│   ├── api-doc.md
│   ├── component-doc.md
│   ├── changelog-entry.md
│   ├── adr.md
│   ├── guide.md
│   └── runbook.md
├── _index.md                   # Vault home / table of contents
├── .gitignore
└── README.md
```

### Frontmatter Standard

Every entry MUST include this frontmatter:

```yaml
---
title: "Brief descriptive title"
section: bugs | docs | decisions | changelog | guides | runbooks
tags: [next.js, mqtt, sse, proxy]
author: github-username
created: 2026-02-13
updated: 2026-02-13
status: draft | active | resolved | deprecated | superseded
related: ["bugs/2026-01-10_websocket-timeout.md"]  # optional
---
```

### File Naming Convention

```
{section}/{YYYY-MM-DD}_{slug}.md
```

Examples:
- `bugs/2026-02-13_mqtt-mixed-content-sse-migration.md`
- `decisions/2026-02-01_adopt-sse-over-websockets.md`
- `changelog/2026-02-13_v2.4.0.md`

---

## 5. Skills (Documentation Types)

Each skill defines a **template** + **writing guidelines** that the MCP server injects as context when the AI creates an entry. This ensures consistent, high-quality documentation regardless of which AI client is calling the tool.

### 5.1 Bug Report Skill

**Purpose:** Document bugs, root causes, and solutions so teammates can find them.

**Template (`templates/bug-report.md`):**

```markdown
---
title: ""
section: bugs
tags: []
author: ""
created: {{date}}
updated: {{date}}
status: active | resolved
severity: critical | high | medium | low
environment: production | staging | development
---

## Problem

<!-- What went wrong? Include error messages, screenshots, or logs. -->

## Reproduction Steps

<!-- Numbered steps to reproduce the bug. -->

1.
2.
3.

## Expected Behavior

<!-- What should have happened instead. -->

## Root Cause

<!-- Technical explanation of why this happened. -->

## Solution

<!-- What was done to fix it. Include code snippets, config changes, etc. -->

## Prevention

<!-- How to prevent this from happening again (tests, linting rules, etc.) -->

## References

<!-- Links to PRs, issues, Slack threads, related docs. -->
```

**Writing Guidelines:**
- Title should be scannable: `{what broke} — {root cause summary}`
- Always include actual error messages in code blocks
- Code snippets should show before/after when applicable
- Tag with technologies involved (framework, library, service)

---

### 5.2 REST API Documentation Skill

**Template (`templates/api-doc.md`):**

```markdown
---
title: ""
section: docs/api
tags: []
author: ""
created: {{date}}
updated: {{date}}
status: active
api_version: v1
base_url: ""
---

## Overview

<!-- Brief description of what this API does and who uses it. -->

## Authentication

<!-- Auth method: Bearer token, API key, OAuth, etc. -->

## Endpoints

### `METHOD /path`

**Description:** <!-- What this endpoint does -->

**Headers:**

| Header | Required | Description |
|--------|----------|-------------|
| `Authorization` | Yes | Bearer token |

**Request Body:**

```json
{}
```

**Response (200):**

```json
{}
```

**Error Responses:**

| Status | Description |
|--------|-------------|
| 400 | Bad request — invalid parameters |
| 401 | Unauthorized — missing or invalid token |

## Rate Limits

<!-- Describe rate limiting policy. -->

## Examples

<!-- cURL or fetch examples for common use cases. -->
```

---

### 5.3 Component Documentation Skill

**Template (`templates/component-doc.md`):**

```markdown
---
title: ""
section: docs/components
tags: []
author: ""
created: {{date}}
updated: {{date}}
status: active
framework: react | vue | svelte
---

## Overview

<!-- What this component does and when to use it. -->

## Props / Interface

| Prop | Type | Default | Required | Description |
|------|------|---------|----------|-------------|

## Usage

```tsx
// Basic usage example
```

## Variants

<!-- Different configurations or visual states. -->

## Accessibility

<!-- ARIA roles, keyboard navigation, screen reader behavior. -->

## Related Components

<!-- Links to related or composed components. -->
```

---

### 5.4 Changelog Skill

**Template (`templates/changelog-entry.md`):**

```markdown
---
title: ""
section: changelog
tags: []
author: ""
created: {{date}}
updated: {{date}}
status: active
version: ""
release_date: {{date}}
---

## What's New

### ✨ Features

-

### 🐛 Bug Fixes

-

### ⚡ Performance

-

### 🔧 Maintenance

-

### 💥 Breaking Changes

-

## Migration Guide

<!-- Steps to upgrade from the previous version, if applicable. -->
```

---

### 5.5 Architecture Decision Record (ADR) Skill

**Template (`templates/adr.md`):**

```markdown
---
title: ""
section: decisions
tags: []
author: ""
created: {{date}}
updated: {{date}}
status: proposed | accepted | deprecated | superseded
superseded_by: ""  # path to newer ADR if applicable
---

## Context

<!-- What is the issue that we're seeing that is motivating this decision? -->

## Decision

<!-- What is the change that we're proposing and/or doing? -->

## Alternatives Considered

<!-- What other options were evaluated and why were they rejected? -->

### Option A: {name}

**Pros:**
**Cons:**

### Option B: {name}

**Pros:**
**Cons:**

## Consequences

<!-- What becomes easier or more difficult to do because of this change? -->
```

---

### 5.6 Guide / Tutorial Skill

**Template (`templates/guide.md`):**

```markdown
---
title: ""
section: guides
tags: []
author: ""
created: {{date}}
updated: {{date}}
status: active
difficulty: beginner | intermediate | advanced
estimated_time: ""  # e.g., "30 minutes"
prerequisites: []
---

## Overview

<!-- What will the reader learn or accomplish? -->

## Prerequisites

<!-- What they need before starting. -->

## Steps

### Step 1: {title}

<!-- Detailed instructions with code examples. -->

### Step 2: {title}

<!-- Continue step by step. -->

## Verification

<!-- How to confirm everything worked correctly. -->

## Troubleshooting

<!-- Common issues and their solutions. -->

## Next Steps

<!-- What to learn or do next. -->
```

---

### 5.7 Runbook Skill

**Template (`templates/runbook.md`):**

```markdown
---
title: ""
section: runbooks
tags: []
author: ""
created: {{date}}
updated: {{date}}
status: active
priority: critical | high | medium | low
on_call_relevant: true | false
---

## Trigger / When to Use

<!-- What situation or alert triggers this runbook? -->

## Impact Assessment

<!-- What is affected? Users, services, data? -->

## Steps

### 1. Diagnosis

<!-- How to confirm the issue and gather context. -->

### 2. Mitigation

<!-- Immediate steps to reduce impact. -->

### 3. Resolution

<!-- Steps to fully resolve the issue. -->

### 4. Post-Incident

<!-- Cleanup, monitoring, follow-up tasks. -->

## Escalation

<!-- Who to contact if this doesn't resolve the issue. -->

## History

<!-- Past occurrences and outcomes. -->
```

---

## 6. MCP Tools Specification

### 6.1 `kb_create`

Creates a new entry in the knowledge base using the appropriate skill template.

**Parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `skill` | `enum` | ✅ | `bug_report` \| `api_doc` \| `component_doc` \| `changelog` \| `adr` \| `guide` \| `runbook` |
| `title` | `string` | ✅ | Entry title |
| `content` | `string` | ✅ | Markdown body content (without frontmatter) |
| `tags` | `string[]` | ✅ | Categorization tags |
| `author` | `string` | ✅ | GitHub username of the author |
| `extra_frontmatter` | `object` | ❌ | Additional frontmatter fields specific to the skill (e.g., `severity`, `version`) |
| `auto_push` | `boolean` | ❌ | Push to remote after commit (default: `true`) |

**Behavior:**
1. `git pull --rebase` to sync latest
2. Generate filename from date + slugified title
3. Merge skill template frontmatter with provided fields
4. Write markdown file to the correct section directory
5. `git add` + `git commit` with descriptive message
6. `git push` (if `auto_push` is true)
7. Return the file path and a confirmation message

---

### 6.2 `kb_search`

Search the knowledge base by keywords, tags, or full-text query.

**Parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `query` | `string` | ✅ | Search query (full-text) |
| `section` | `string` | ❌ | Filter by section (`bugs`, `docs`, `decisions`, etc.) |
| `tags` | `string[]` | ❌ | Filter by tags |
| `status` | `string` | ❌ | Filter by status (`active`, `resolved`, etc.) |
| `limit` | `number` | ❌ | Max results (default: `10`) |

**Behavior:**
1. `git pull --rebase` to sync latest
2. Index all markdown files (frontmatter + body)
3. Run search with field boosting (title > tags > body)
4. Return matching entries with: path, title, tags, status, relevance score, and a content preview (first 300 chars)

---

### 6.3 `kb_get`

Retrieve the full content of a specific entry.

**Parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `path` | `string` | ✅ | Relative path to the entry (e.g., `bugs/2026-02-13_mqtt-issue.md`) |

**Behavior:**
1. `git pull --rebase`
2. Read and return full file content (frontmatter + body)

---

### 6.4 `kb_update`

Update an existing entry's content or frontmatter.

**Parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `path` | `string` | ✅ | Relative path to the entry |
| `content` | `string` | ❌ | New markdown body (replaces existing) |
| `frontmatter` | `object` | ❌ | Frontmatter fields to merge/update |
| `append` | `string` | ❌ | Content to append at the end of the body |
| `auto_push` | `boolean` | ❌ | Push to remote after commit (default: `true`) |

**Behavior:**
1. `git pull --rebase`
2. Read existing file
3. Merge frontmatter updates (always update `updated` date)
4. Replace body content or append
5. Write, commit, push

---

### 6.5 `kb_list`

List entries in a section with optional filters.

**Parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `section` | `string` | ❌ | Section to list (default: all) |
| `tags` | `string[]` | ❌ | Filter by tags |
| `status` | `string` | ❌ | Filter by status |
| `sort_by` | `enum` | ❌ | `created` \| `updated` \| `title` (default: `updated`) |
| `limit` | `number` | ❌ | Max results (default: `20`) |

**Behavior:**
1. `git pull --rebase`
2. Scan section directory, parse frontmatter
3. Apply filters and sort
4. Return list with: path, title, tags, status, created, updated

---

### 6.6 `kb_delete`

Remove an entry from the knowledge base.

**Parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `path` | `string` | ✅ | Relative path to the entry |
| `auto_push` | `boolean` | ❌ | Push to remote after commit (default: `true`) |

**Behavior:**
1. `git pull --rebase`
2. Delete the file
3. `git add` + `git commit` + `git push`

---

### 6.7 `kb_sync`

Manually sync the local vault with the remote repository.

**Parameters:**

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `direction` | `enum` | ❌ | `pull` \| `push` \| `both` (default: `both`) |

**Behavior:**
1. If `pull` or `both`: `git pull --rebase`
2. If `push` or `both`: `git push`
3. Return sync status (ahead/behind counts, conflicts if any)

---

## 7. Configuration

The MCP server is configured via a `obsidian-kb.config.json` file in the vault root or via environment variables:

```json
{
  "vault_path": "/absolute/path/to/obsidian-kb",
  "remote": "origin",
  "default_branch": "main",
  "auto_pull_before_read": true,
  "auto_push_after_write": true,
  "default_author": "sanieni6",
  "commit_prefix": "[kb]",
  "search": {
    "boost": {
      "title": 3,
      "tags": 2,
      "body": 1
    },
    "fuzzy": 0.2
  }
}
```

**Environment variable overrides:**

| Variable | Description |
|----------|-------------|
| `OBSIDIAN_KB_VAULT_PATH` | Path to the vault (overrides config) |
| `OBSIDIAN_KB_AUTHOR` | Default author for commits |
| `OBSIDIAN_KB_AUTO_PUSH` | `true` / `false` |

---

## 8. Project Structure (Source Code)

```
obsidian-kb-mcp/
├── src/
│   ├── index.ts                 # MCP server entrypoint
│   ├── server.ts                # Server setup and tool registration
│   ├── config.ts                # Config loading and validation (zod)
│   ├── tools/
│   │   ├── kb-create.ts
│   │   ├── kb-search.ts
│   │   ├── kb-get.ts
│   │   ├── kb-update.ts
│   │   ├── kb-list.ts
│   │   ├── kb-delete.ts
│   │   └── kb-sync.ts
│   ├── skills/
│   │   ├── index.ts             # Skill registry
│   │   ├── bug-report.ts
│   │   ├── api-doc.ts
│   │   ├── component-doc.ts
│   │   ├── changelog.ts
│   │   ├── adr.ts
│   │   ├── guide.ts
│   │   └── runbook.ts
│   ├── git/
│   │   ├── operations.ts        # pull, commit, push, status
│   │   └── utils.ts             # branch detection, conflict handling
│   ├── search/
│   │   ├── indexer.ts           # Build search index from vault files
│   │   └── engine.ts            # MiniSearch wrapper with boosting
│   ├── vault/
│   │   ├── reader.ts            # Read and parse markdown + frontmatter
│   │   ├── writer.ts            # Generate and write markdown files
│   │   └── paths.ts             # Path resolution, slug generation
│   └── types/
│       ├── config.ts            # Config schema
│       ├── frontmatter.ts       # Frontmatter interfaces
│       └── tools.ts             # Tool input/output interfaces
├── templates/                    # Default markdown templates
│   ├── bug-report.md
│   ├── api-doc.md
│   ├── component-doc.md
│   ├── changelog-entry.md
│   ├── adr.md
│   ├── guide.md
│   └── runbook.md
├── tests/
│   ├── tools/
│   ├── skills/
│   ├── git/
│   └── search/
├── package.json
├── tsconfig.json
├── tsup.config.ts
├── biome.json
├── vitest.config.ts
├── LICENSE
└── README.md
```

---

## 9. Implementation Phases

### Phase 1: Foundation (MVP)

**Goal:** Working MCP server with core read/write tools.

- [ ] Project scaffolding (TypeScript, tsup, biome, vitest)
- [ ] Config loading with zod validation
- [ ] Git operations layer (pull, commit, push via `execa`)
- [ ] Vault reader/writer (gray-matter for frontmatter)
- [ ] `kb_create` tool with basic markdown generation
- [ ] `kb_get` tool
- [ ] `kb_list` tool
- [ ] `kb_sync` tool
- [ ] MCP server registration and stdio transport
- [ ] README with installation and usage instructions
- [ ] Test with Cursor and Claude Code

### Phase 2: Search & Skills

**Goal:** Smart search and template-driven documentation.

- [ ] MiniSearch integration with frontmatter indexing
- [ ] `kb_search` tool with field boosting and filters
- [ ] Implement all 7 skills with templates and guidelines
- [ ] `kb_update` tool (merge frontmatter, append content)
- [ ] `kb_delete` tool
- [ ] Slug generation and filename conventions
- [ ] Unit tests for all tools

### Phase 3: Polish & Distribution

**Goal:** Production-ready, team-friendly package.

- [ ] Conflict detection and resolution guidance
- [ ] `obsidian-kb init` CLI command to scaffold a new vault
- [ ] Publish to npm as `obsidian-kb-mcp`
- [ ] GitHub Actions workflow for vault validation (CI)
- [ ] Comprehensive README with team onboarding guide
- [ ] Example vault with sample entries
- [ ] MCP client config examples (Cursor, Claude Code, Claude Desktop)

### Phase 4: Advanced Features (Future)

- [ ] MCP Resources: Expose vault structure as browseable resources
- [ ] MCP Prompts: Pre-built prompts like "Document the bug I just fixed"
- [ ] Semantic search via embeddings (optional, for large vaults)
- [ ] Webhook / GitHub Actions integration for notifications
- [ ] Obsidian plugin companion (optional, for in-app search)
- [ ] Multi-vault support (e.g., team vault + personal vault)
- [ ] Entry linking and backlink resolution

---

## 10. MCP Client Configuration Examples

### Cursor (`~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "obsidian-kb": {
      "command": "npx",
      "args": ["-y", "obsidian-kb-mcp"],
      "env": {
        "OBSIDIAN_KB_VAULT_PATH": "/path/to/your/obsidian-kb",
        "OBSIDIAN_KB_AUTHOR": "your-github-username"
      }
    }
  }
}
```

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "obsidian-kb": {
      "command": "npx",
      "args": ["-y", "obsidian-kb-mcp"],
      "env": {
        "OBSIDIAN_KB_VAULT_PATH": "/path/to/your/obsidian-kb",
        "OBSIDIAN_KB_AUTHOR": "your-github-username"
      }
    }
  }
}
```

### Claude Code

```bash
claude mcp add obsidian-kb -- npx -y obsidian-kb-mcp
```

---

## 11. Usage Examples

### Scenario 1: Document a bug you just fixed

> *You're in Cursor, you just spent a week fixing a mixed-content MQTT issue...*

**You say to the AI:**
> "Use obsidian-kb to create a bug report. I fixed a mixed-content security issue where our Next.js app at borgdev.transpara.io was blocking MQTT WebSocket connections over HTTP when served via HTTPS. The root cause was browser security policy blocking mixed content. The fix was migrating MQTT from client-side to a server-side SSE proxy. Tags: mqtt, sse, next.js, security, mixed-content."

**The AI calls:** `kb_create` with skill `bug_report`, fills in the template, commits, and pushes.

### Scenario 2: Teammate hits the same issue

> *A teammate is debugging a similar WebSocket issue...*

**They say to the AI:**
> "Search the knowledge base for MQTT connection issues in Next.js"

**The AI calls:** `kb_search` with query `"MQTT connection Next.js"` → finds the entry → returns the solution.

### Scenario 3: Document a new API endpoint

> "Create API docs for our new `/api/v2/devices` endpoint. It accepts GET with query params `status` and `type`, returns a paginated list of IoT devices. Requires Bearer auth."

**The AI calls:** `kb_create` with skill `api_doc`, fills the template with endpoint details, commits, and pushes.

### Scenario 4: Record an architecture decision

> "Create an ADR: we decided to adopt SSE over WebSockets for real-time data because SSE works through HTTP/2, is simpler to scale behind load balancers, and handles our uni-directional data flow. We considered WebSockets and MQTT over WSS as alternatives."

**The AI calls:** `kb_create` with skill `adr`, structures the decision with context, alternatives, and consequences.

---

## 12. Appendix: Prerequisites for Users

1. **Git** installed and configured with SSH or HTTPS credentials
2. **Node.js 20+** installed
3. **Clone the vault repo** to a local directory
4. **Configure the MCP client** with the vault path (see Section 10)
5. (Optional) **Obsidian** installed for browsing the vault with a nice UI
