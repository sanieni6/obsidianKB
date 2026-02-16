import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { afterEach, describe, expect, it } from "vitest";
import { readEntry } from "../src/vault/reader.js";
import { writeEntry } from "../src/vault/writer.js";

const tempDirs: string[] = [];

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map(async (path) => {
      await rm(path, { recursive: true, force: true });
    })
  );
});

describe("vault read/write", () => {
  it("writes markdown with frontmatter and reads it back", async () => {
    const dir = await mkdtemp(join(tmpdir(), "obsidian-kb-test-"));
    tempDirs.push(dir);

    await writeEntry(
      dir,
      "bugs/2026-02-13_example.md",
      {
        title: "Example",
        section: "bugs",
        tags: ["mqtt"],
        author: "alice",
        created: "2026-02-13",
        updated: "2026-02-13",
        status: "active"
      },
      "## Problem\n\nSomething broke"
    );

    const entry = await readEntry(dir, "bugs/2026-02-13_example.md");
    expect(entry.frontmatter.title).toBe("Example");
    expect(entry.body).toContain("Something broke");
  });
});
