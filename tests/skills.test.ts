import { describe, expect, it } from "vitest";
import { skills } from "../src/skills/index.js";

describe("skills registry", () => {
  it("contains required seven skills", () => {
    expect(Object.keys(skills)).toHaveLength(7);
    expect(skills.bug_report.sectionDir).toBe("bugs");
    expect(skills.runbook.sectionDir).toBe("runbooks");
  });
});
