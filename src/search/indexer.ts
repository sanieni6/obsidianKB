import type { MarkdownEntry } from "../types/frontmatter.js";
import { readAllEntries } from "../vault/reader.js";

export interface SearchDocument {
  id: string;
  path: string;
  title: string;
  section: string;
  tags: string;
  status: string;
  body: string;
}

export async function buildSearchDocuments(vaultPath: string): Promise<SearchDocument[]> {
  const entries: MarkdownEntry[] = await readAllEntries(vaultPath);

  return entries.map((entry) => {
    const tags = Array.isArray(entry.frontmatter.tags)
      ? entry.frontmatter.tags.join(" ")
      : "";

    return {
      id: entry.path,
      path: entry.path,
      title: String(entry.frontmatter.title ?? ""),
      section: String(entry.frontmatter.section ?? ""),
      tags,
      status: String(entry.frontmatter.status ?? ""),
      body: entry.body
    };
  });
}
