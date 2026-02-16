import { describe, expect, it } from "vitest";
import { buildEntryPath, resolveVaultPath, slugify } from "../src/vault/paths.js";

describe("vault paths", () => {
  it("slugifies titles", () => {
    expect(slugify("MQTT Mixed Content SSE Migration")).toBe("mqtt-mixed-content-sse-migration");
  });

  it("builds date-prefixed paths", () => {
    const path = buildEntryPath("bugs", "Hello World");
    expect(path).toMatch(/^bugs\/\d{4}-\d{2}-\d{2}_hello-world\.md$/);
  });

  it("prevents vault path escaping", () => {
    expect(() => resolveVaultPath("/vault", "../etc/passwd")).toThrow();
  });
});
