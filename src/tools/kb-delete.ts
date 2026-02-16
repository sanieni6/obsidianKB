import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { commitAndMaybePush, syncPullIfNeeded, type ToolContext } from "./shared.js";
import { gitDelete } from "../git/operations.js";

const schema = {
  path: z.string().min(1),
  auto_push: z.boolean().optional()
};

export function registerKbDelete(server: McpServer, context: ToolContext): void {
  server.tool("kb_delete", schema, async (input) => {
    await syncPullIfNeeded(context);
    await gitDelete(context.config.vaultPath, input.path);
    await commitAndMaybePush(context, input.path, "delete", input.auto_push);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              path: input.path,
              message: `Deleted knowledge base entry ${input.path}`
            },
            null,
            2
          )
        }
      ]
    };
  });
}
