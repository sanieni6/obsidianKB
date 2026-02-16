export type EntryStatus =
  | "draft"
  | "active"
  | "resolved"
  | "deprecated"
  | "superseded"
  | "proposed"
  | "accepted";

export interface BaseFrontmatter {
  title: string;
  section: string;
  tags: string[];
  author: string;
  created: string;
  updated: string;
  status: EntryStatus | string;
  related?: string[];
  [key: string]: unknown;
}

export interface MarkdownEntry {
  path: string;
  frontmatter: BaseFrontmatter;
  body: string;
  raw: string;
}
