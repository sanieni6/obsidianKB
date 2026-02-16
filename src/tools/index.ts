import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerKbCreate } from "./kb-create.js";
import { registerKbDelete } from "./kb-delete.js";
import { registerKbGet } from "./kb-get.js";
import { registerKbList } from "./kb-list.js";
import { registerKbSearch } from "./kb-search.js";
import { registerKbSync } from "./kb-sync.js";
import { registerKbUpdate } from "./kb-update.js";
import type { ToolContext } from "./shared.js";

export function registerTools(server: McpServer, context: ToolContext): void {
  registerKbCreate(server, context);
  registerKbSearch(server, context);
  registerKbGet(server, context);
  registerKbUpdate(server, context);
  registerKbList(server, context);
  registerKbDelete(server, context);
  registerKbSync(server, context);
}
