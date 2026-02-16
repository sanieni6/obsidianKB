export const skillNames = [
  "bug_report",
  "api_doc",
  "component_doc",
  "changelog",
  "adr",
  "guide",
  "runbook"
] as const;

export type SkillName = (typeof skillNames)[number];

export interface KbCreateInput {
  skill: SkillName;
  title: string;
  content: string;
  tags: string[];
  author?: string;
  extra_frontmatter?: Record<string, unknown>;
  auto_push?: boolean;
}

export interface KbSearchInput {
  query: string;
  section?: string;
  tags?: string[];
  status?: string;
  limit?: number;
}

export interface KbGetInput {
  path: string;
}

export interface KbUpdateInput {
  path: string;
  content?: string;
  frontmatter?: Record<string, unknown>;
  append?: string;
  auto_push?: boolean;
}

export interface KbListInput {
  section?: string;
  tags?: string[];
  status?: string;
  sort_by?: "created" | "updated" | "title";
  limit?: number;
}

export interface KbDeleteInput {
  path: string;
  auto_push?: boolean;
}

export interface KbSyncInput {
  direction?: "pull" | "push" | "both";
}
