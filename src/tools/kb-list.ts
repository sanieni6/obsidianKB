import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { readAllEntries } from "../vault/reader.js";
import { syncPullIfNeeded, type ToolContext } from "./shared.js";

const schema = {
  section: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.string().optional(),
  sort_by: z.enum(["created", "updated", "title"]).default("updated"),
  limit: z.number().int().positive().max(200).default(20)
};

export function registerKbList(server: McpServer, context: ToolContext): void {
  server.tool("kb_list", schema, async (input) => {
    await syncPullIfNeeded(context);
    let entries = await readAllEntries(context.config.vaultPath, input.section);

    if (input.tags?.length) {
      entries = entries.filter((entry) => {
        const tags = Array.isArray(entry.frontmatter.tags) ? entry.frontmatter.tags : [];
        return input.tags?.every((tag) => tags.includes(tag));
      });
    }

    if (input.status) {
      entries = entries.filter((entry) => entry.frontmatter.status === input.status);
    }

    const sorted = [...entries].sort((a, b) => {
      const left = String(a.frontmatter[input.sort_by] ?? "");
      const right = String(b.frontmatter[input.sort_by] ?? "");
      return left.localeCompare(right);
    });

    const items = sorted.slice(0, input.limit).map((entry) => ({
      path: entry.path,
      title: entry.frontmatter.title,
      tags: entry.frontmatter.tags,
      status: entry.frontmatter.status,
      created: entry.frontmatter.created,
      updated: entry.frontmatter.updated
    }));

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(items, null, 2)
        }
      ]
    };
  });
}
