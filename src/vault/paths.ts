import { resolve, sep } from "node:path";
import dayjs from "dayjs";

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function todayIsoDate(): string {
  return dayjs().format("YYYY-MM-DD");
}

export function buildEntryPath(sectionDir: string, title: string): string {
  return `${sectionDir}/${todayIsoDate()}_${slugify(title)}.md`;
}

export function resolveVaultPath(vaultPath: string, relativePath: string): string {
  const normalized = relativePath.replace(/^\/+/, "");
  const absolutePath = resolve(vaultPath, normalized);
  const root = `${resolve(vaultPath)}${sep}`;

  if (!absolutePath.startsWith(root) && absolutePath !== resolve(vaultPath)) {
    throw new Error(`Path escapes vault root: ${relativePath}`);
  }

  return absolutePath;
}
