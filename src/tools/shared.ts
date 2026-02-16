import { mkdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { ObsidianKbConfig } from "../types/config.js";
import type { BaseFrontmatter } from "../types/frontmatter.js";
import type { SkillName } from "../types/tools.js";
import { formatCommitMessage, getCurrentBranch } from "../git/utils.js";
import { gitAdd, gitCommit, gitPullRebase, gitPush } from "../git/operations.js";
import { skills } from "../skills/index.js";
import { todayIsoDate } from "../vault/paths.js";

export interface ToolContext {
  config: ObsidianKbConfig;
}

export async function syncPullIfNeeded(context: ToolContext): Promise<void> {
  if (!context.config.autoPullBeforeRead) {
    return;
  }

  const branch = await getCurrentBranch(context.config.vaultPath).catch(
    () => context.config.defaultBranch
  );
  await gitPullRebase(context.config.vaultPath, context.config.remote, branch);
}

export async function commitAndMaybePush(
  context: ToolContext,
  changedPath: string,
  action: string,
  autoPushOverride?: boolean
): Promise<void> {
  await gitAdd(context.config.vaultPath, changedPath);
  await gitCommit(
    context.config.vaultPath,
    formatCommitMessage(context.config.commitPrefix, action, changedPath)
  );

  const shouldPush = autoPushOverride ?? context.config.autoPushAfterWrite;
  if (!shouldPush) {
    return;
  }

  const branch = await getCurrentBranch(context.config.vaultPath).catch(
    () => context.config.defaultBranch
  );
  await gitPush(context.config.vaultPath, context.config.remote, branch);
}

export async function loadSkillTemplate(skillName: SkillName): Promise<string> {
  const skill = skills[skillName];
  const templatePath = resolve(process.cwd(), "templates", skill.templateFile);

  try {
    return await readFile(templatePath, "utf8");
  } catch {
    return "";
  }
}

export async function ensureSectionDirectories(vaultPath: string): Promise<void> {
  const sectionDirs = new Set(Object.values(skills).map((skill) => skill.sectionDir));
  for (const sectionDir of sectionDirs) {
    await mkdir(resolve(vaultPath, sectionDir), { recursive: true });
  }
}

export function buildBaseFrontmatter(options: {
  title: string;
  section: string;
  tags: string[];
  author: string;
  status?: string;
  extra?: Record<string, unknown>;
}): BaseFrontmatter {
  const date = todayIsoDate();

  return {
    title: options.title,
    section: options.section,
    tags: options.tags,
    author: options.author,
    created: date,
    updated: date,
    status: options.status ?? "active",
    ...options.extra
  };
}
