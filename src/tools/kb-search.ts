import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildSearchEngine, searchDocuments } from "../search/engine.js";
import { buildSearchDocuments } from "../search/indexer.js";
import { syncPullIfNeeded, type ToolContext } from "./shared.js";

const schema = {
  query: z.string().min(1),
  section: z.string().optional(),
  tags: z.array(z.string()).optional(),
  status: z.string().optional(),
  limit: z.number().int().positive().max(200).default(10)
};

export function registerKbSearch(server: McpServer, context: ToolContext): void {
  server.tool("kb_search", schema, async (input) => {
    await syncPullIfNeeded(context);
    const docs = await buildSearchDocuments(context.config.vaultPath);
    const engine = buildSearchEngine(docs, context.config.search.boost);
    const results = searchDocuments(engine, input.query, {
      section: input.section,
      tags: input.tags,
      status: input.status,
      limit: input.limit
    });

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(results, null, 2)
        }
      ]
    };
  });
}
