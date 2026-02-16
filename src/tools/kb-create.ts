import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { buildEntryPath } from "../vault/paths.js";
import { writeEntry } from "../vault/writer.js";
import { skills } from "../skills/index.js";
import { skillNames } from "../types/tools.js";
import {
  buildBaseFrontmatter,
  commitAndMaybePush,
  ensureSectionDirectories,
  loadSkillTemplate,
  syncPullIfNeeded,
  type ToolContext
} from "./shared.js";

const schema = {
  skill: z.enum(skillNames),
  title: z.string().min(1),
  content: z.string(),
  tags: z.array(z.string()).default([]),
  author: z.string().optional(),
  extra_frontmatter: z.record(z.unknown()).optional(),
  auto_push: z.boolean().optional()
};

export function registerKbCreate(server: McpServer, context: ToolContext): void {
  server.tool("kb_create", schema, async (input) => {
    await syncPullIfNeeded(context);
    await ensureSectionDirectories(context.config.vaultPath);

    const skill = skills[input.skill];
    const relativePath = buildEntryPath(skill.sectionDir, input.title);
    const frontmatter = buildBaseFrontmatter({
      title: input.title,
      section: skill.defaultFrontmatter.section as string,
      tags: input.tags,
      author: input.author ?? context.config.defaultAuthor,
      status: skill.defaultFrontmatter.status as string,
      extra: {
        ...skill.defaultFrontmatter,
        ...input.extra_frontmatter
      }
    });

    const template = await loadSkillTemplate(input.skill);
    const body = input.content.trim().length > 0 ? input.content : template;

    await writeEntry(context.config.vaultPath, relativePath, frontmatter, body);
    await commitAndMaybePush(context, relativePath, "create", input.auto_push);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              path: relativePath,
              message: `Created knowledge base entry ${relativePath}`
            },
            null,
            2
          )
        }
      ]
    };
  });
}
