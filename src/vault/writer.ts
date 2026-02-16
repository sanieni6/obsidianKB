import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import matter from "gray-matter";
import type { BaseFrontmatter } from "../types/frontmatter.js";
import { resolveVaultPath } from "./paths.js";

export function stringifyEntry(frontmatter: BaseFrontmatter, body: string): string {
  return matter.stringify(`${body.trim()}\n`, frontmatter);
}

export async function writeEntry(
  vaultPath: string,
  relativePath: string,
  frontmatter: BaseFrontmatter,
  body: string
): Promise<void> {
  const absolutePath = resolveVaultPath(vaultPath, relativePath);
  await mkdir(dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, stringifyEntry(frontmatter, body), "utf8");
}
