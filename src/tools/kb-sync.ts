import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { gitPullRebase, gitPush, gitStatusShort } from "../git/operations.js";
import { getCurrentBranch } from "../git/utils.js";
import type { ToolContext } from "./shared.js";

const schema = {
  direction: z.enum(["pull", "push", "both"]).default("both")
};

export function registerKbSync(server: McpServer, context: ToolContext): void {
  server.tool("kb_sync", schema, async (input) => {
    const branch = await getCurrentBranch(context.config.vaultPath).catch(
      () => context.config.defaultBranch
    );

    if (input.direction === "pull" || input.direction === "both") {
      await gitPullRebase(context.config.vaultPath, context.config.remote, branch);
    }

    if (input.direction === "push" || input.direction === "both") {
      await gitPush(context.config.vaultPath, context.config.remote, branch);
    }

    const status = await gitStatusShort(context.config.vaultPath);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              direction: input.direction,
              status
            },
            null,
            2
          )
        }
      ]
    };
  });
}
