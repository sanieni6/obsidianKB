import type { SkillName } from "../types/tools.js";

export interface SkillDefinition {
  id: SkillName;
  sectionDir: string;
  templateFile: string;
  defaultFrontmatter: Record<string, unknown>;
}

export const skills: Record<SkillName, SkillDefinition> = {
  bug_report: {
    id: "bug_report",
    sectionDir: "bugs",
    templateFile: "bug-report.md",
    defaultFrontmatter: {
      section: "bugs",
      status: "active"
    }
  },
  api_doc: {
    id: "api_doc",
    sectionDir: "docs/api",
    templateFile: "api-doc.md",
    defaultFrontmatter: {
      section: "docs/api",
      status: "active",
      api_version: "v1"
    }
  },
  component_doc: {
    id: "component_doc",
    sectionDir: "docs/components",
    templateFile: "component-doc.md",
    defaultFrontmatter: {
      section: "docs/components",
      status: "active"
    }
  },
  changelog: {
    id: "changelog",
    sectionDir: "changelog",
    templateFile: "changelog-entry.md",
    defaultFrontmatter: {
      section: "changelog",
      status: "active"
    }
  },
  adr: {
    id: "adr",
    sectionDir: "decisions",
    templateFile: "adr.md",
    defaultFrontmatter: {
      section: "decisions",
      status: "proposed"
    }
  },
  guide: {
    id: "guide",
    sectionDir: "guides",
    templateFile: "guide.md",
    defaultFrontmatter: {
      section: "guides",
      status: "active"
    }
  },
  runbook: {
    id: "runbook",
    sectionDir: "runbooks",
    templateFile: "runbook.md",
    defaultFrontmatter: {
      section: "runbooks",
      status: "active"
    }
  }
};
