import { execa } from "execa";

export async function getCurrentBranch(cwd: string): Promise<string> {
  const { stdout } = await execa("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd });
  return stdout.trim();
}

export function formatCommitMessage(prefix: string, action: string, target: string): string {
  return `${prefix} ${action}: ${target}`;
}
