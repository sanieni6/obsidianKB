import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { initVault } from "./cli/init.js";
import { createServer } from "./server.js";

async function main(): Promise<void> {
  const command = process.argv[2];

  if (command === "init") {
    const targetDir = process.argv[3] ?? ".";
    const root = await initVault(targetDir);
    // biome-ignore lint/suspicious/noConsole: CLI output
    console.log(`Initialized Obsidian KB vault at ${root}`);
    return;
  }

  const server = await createServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  // biome-ignore lint/suspicious/noConsole: runtime startup errors should be visible
  console.error("Failed to start obsidian-kb-mcp:", error);
  process.exitCode = 1;
});
