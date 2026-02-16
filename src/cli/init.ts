import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const directories = [
  ".obsidian",
  ".github/workflows",
  "bugs",
  "docs/api",
  "docs/components",
  "docs/architecture",
  "docs/infrastructure",
  "decisions",
  "changelog",
  "guides",
  "runbooks",
  "templates"
];

const readme = `# Obsidian Knowledge Base\n\nThis vault is managed by obsidian-kb-mcp.\n`;

const indexDoc = `# Knowledge Base\n\n- bugs\n- docs\n- decisions\n- changelog\n- guides\n- runbooks\n`;

const defaultConfig = {
  vault_path: ".",
  remote: "origin",
  default_branch: "main",
  auto_pull_before_read: true,
  auto_push_after_write: true,
  default_author: "your-github-username",
  commit_prefix: "[kb]",
  search: {
    boost: {
      title: 3,
      tags: 2,
      body: 1
    },
    fuzzy: 0.2
  }
};

export async function initVault(targetDir: string): Promise<string> {
  const root = resolve(process.cwd(), targetDir || ".");

  await Promise.all(
    directories.map(async (directory) => {
      await mkdir(resolve(root, directory), { recursive: true });
    })
  );

  await writeFile(resolve(root, "README.md"), readme, "utf8");
  await writeFile(resolve(root, "_index.md"), indexDoc, "utf8");
  await writeFile(
    resolve(root, "obsidian-kb.config.json"),
    `${JSON.stringify(defaultConfig, null, 2)}\n`,
    "utf8"
  );

  return root;
}
