import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { readEntry } from "../vault/reader.js";
import { syncPullIfNeeded, type ToolContext } from "./shared.js";

const schema = {
  path: z.string().min(1)
};

export function registerKbGet(server: McpServer, context: ToolContext): void {
  server.tool("kb_get", schema, async (input) => {
    await syncPullIfNeeded(context);
    const entry = await readEntry(context.config.vaultPath, input.path);

    return {
      content: [
        {
          type: "text",
          text: entry.raw
        }
      ]
    };
  });
}
