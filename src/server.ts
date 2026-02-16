import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { loadConfig } from "./config.js";
import { registerTools } from "./tools/index.js";

export async function createServer(): Promise<McpServer> {
  const config = await loadConfig();

  const server = new McpServer({
    name: "obsidian-kb-mcp",
    version: "0.1.0"
  });

  registerTools(server, { config });
  return server;
}
