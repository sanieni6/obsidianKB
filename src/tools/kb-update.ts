import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { readEntry } from "../vault/reader.js";
import { todayIsoDate } from "../vault/paths.js";
import { writeEntry } from "../vault/writer.js";
import {
  commitAndMaybePush,
  syncPullIfNeeded,
  type ToolContext
} from "./shared.js";

const schema = {
  path: z.string().min(1),
  content: z.string().optional(),
  frontmatter: z.record(z.unknown()).optional(),
  append: z.string().optional(),
  auto_push: z.boolean().optional()
};

export function registerKbUpdate(server: McpServer, context: ToolContext): void {
  server.tool("kb_update", schema, async (input) => {
    await syncPullIfNeeded(context);
    const entry = await readEntry(context.config.vaultPath, input.path);

    const mergedFrontmatter = {
      ...entry.frontmatter,
      ...input.frontmatter,
      updated: todayIsoDate()
    };

    let nextBody = entry.body;
    if (typeof input.content === "string") {
      nextBody = input.content;
    }
    if (typeof input.append === "string" && input.append.length > 0) {
      nextBody = `${nextBody.trim()}\n\n${input.append.trim()}`;
    }

    await writeEntry(context.config.vaultPath, input.path, mergedFrontmatter, nextBody);
    await commitAndMaybePush(context, input.path, "update", input.auto_push);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              path: input.path,
              message: `Updated knowledge base entry ${input.path}`
            },
            null,
            2
          )
        }
      ]
    };
  });
}
