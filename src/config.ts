import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { z } from "zod";
import type { ObsidianKbConfig } from "./types/config.js";

const configSchema = z.object({
  vault_path: z.string(),
  remote: z.string().default("origin"),
  default_branch: z.string().default("main"),
  auto_pull_before_read: z.boolean().default(true),
  auto_push_after_write: z.boolean().default(true),
  default_author: z.string().default("unknown"),
  commit_prefix: z.string().default("[kb]"),
  search: z
    .object({
      boost: z
        .object({
          title: z.number().default(3),
          tags: z.number().default(2),
          body: z.number().default(1)
        })
        .default({ title: 3, tags: 2, body: 1 }),
      fuzzy: z.number().min(0).max(1).default(0.2)
    })
    .default({ boost: { title: 3, tags: 2, body: 1 }, fuzzy: 0.2 })
});

const defaults: ObsidianKbConfig = {
  vaultPath: process.cwd(),
  remote: "origin",
  defaultBranch: "main",
  autoPullBeforeRead: true,
  autoPushAfterWrite: true,
  defaultAuthor: "unknown",
  commitPrefix: "[kb]",
  search: {
    boost: {
      title: 3,
      tags: 2,
      body: 1
    },
    fuzzy: 0.2
  }
};

export async function loadConfig(): Promise<ObsidianKbConfig> {
  const configPath = resolve(process.cwd(), "obsidian-kb.config.json");
  let parsed = {
    vault_path: process.cwd()
  };

  try {
    const raw = await readFile(configPath, "utf8");
    parsed = JSON.parse(raw) as typeof parsed;
  } catch {
    // Config file is optional; defaults + env vars are applied.
  }

  const merged = configSchema.parse({
    ...parsed,
    vault_path: process.env.OBSIDIAN_KB_VAULT_PATH ?? parsed.vault_path,
    default_author: process.env.OBSIDIAN_KB_AUTHOR ?? parsed.default_author,
    auto_push_after_write:
      process.env.OBSIDIAN_KB_AUTO_PUSH !== undefined
        ? process.env.OBSIDIAN_KB_AUTO_PUSH === "true"
        : parsed.auto_push_after_write
  });

  return {
    ...defaults,
    vaultPath: resolve(merged.vault_path),
    remote: merged.remote,
    defaultBranch: merged.default_branch,
    autoPullBeforeRead: merged.auto_pull_before_read,
    autoPushAfterWrite: merged.auto_push_after_write,
    defaultAuthor: merged.default_author,
    commitPrefix: merged.commit_prefix,
    search: merged.search
  };
}
