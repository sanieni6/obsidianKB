import { describe, expect, it } from "vitest";
import { buildSearchEngine, searchDocuments } from "../src/search/engine.js";

describe("search engine", () => {
  it("filters by section and tags", () => {
    const engine = buildSearchEngine(
      [
        {
          id: "a",
          path: "bugs/one.md",
          title: "MQTT failure",
          section: "bugs",
          tags: "mqtt security",
          status: "resolved",
          body: "mixed content issue"
        },
        {
          id: "b",
          path: "guides/two.md",
          title: "Setup guide",
          section: "guides",
          tags: "onboarding",
          status: "active",
          body: "how to setup"
        }
      ],
      { title: 3, tags: 2, body: 1 }
    );

    const results = searchDocuments(engine, "mqtt", {
      section: "bugs",
      tags: ["mqtt"],
      limit: 5
    });

    expect(results).toHaveLength(1);
    expect(results[0]?.path).toBe("bugs/one.md");
  });
});
