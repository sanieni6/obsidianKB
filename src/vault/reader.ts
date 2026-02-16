import { readFile } from "node:fs/promises";
import { dirname, relative } from "node:path";
import matter from "gray-matter";
import { glob } from "tinyglobby";
import type { BaseFrontmatter, MarkdownEntry } from "../types/frontmatter.js";
import { resolveVaultPath } from "./paths.js";

export async function readEntry(vaultPath: string, entryPath: string): Promise<MarkdownEntry> {
  const absolutePath = resolveVaultPath(vaultPath, entryPath);
  const raw = await readFile(absolutePath, "utf8");
  const parsed = matter(raw);

  return {
    path: entryPath,
    frontmatter: parsed.data as BaseFrontmatter,
    body: parsed.content.trim(),
    raw
  };
}

export async function listEntryPaths(vaultPath: string, section?: string): Promise<string[]> {
  const pattern = section ? `${section}/**/*.md` : "**/*.md";
  const files = await glob(pattern, {
    cwd: vaultPath,
    onlyFiles: true,
    ignore: ["node_modules/**", ".git/**", "dist/**", "templates/**"]
  });

  return files.sort();
}

export async function readAllEntries(vaultPath: string, section?: string): Promise<MarkdownEntry[]> {
  const entryPaths = await listEntryPaths(vaultPath, section);

  const entries = await Promise.all(
    entryPaths.map(async (entryPath) => {
      try {
        return await readEntry(vaultPath, entryPath);
      } catch {
        return null;
      }
    })
  );

  return entries.filter((entry): entry is MarkdownEntry => entry !== null);
}

export function normalizeSection(entryPath: string): string {
  return dirname(entryPath) === "." ? "" : dirname(entryPath);
}

export function toRelativePath(vaultPath: string, absolutePath: string): string {
  return relative(vaultPath, absolutePath).replace(/\\/g, "/");
}
