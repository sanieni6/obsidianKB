import { execa } from "execa";

async function runGit(args: string[], cwd: string): Promise<string> {
  const { stdout } = await execa("git", args, { cwd });
  return stdout;
}

export async function gitPullRebase(cwd: string, remote: string, branch: string): Promise<void> {
  await runGit(["pull", "--rebase", remote, branch], cwd);
}

export async function gitAdd(cwd: string, target: string): Promise<void> {
  await runGit(["add", target], cwd);
}

export async function gitCommit(cwd: string, message: string): Promise<void> {
  try {
    await runGit(["commit", "-m", message], cwd);
  } catch (error) {
    const messageText = error instanceof Error ? error.message : String(error);
    if (!messageText.includes("nothing to commit")) {
      throw error;
    }
  }
}

export async function gitPush(cwd: string, remote: string, branch: string): Promise<void> {
  await runGit(["push", remote, branch], cwd);
}

export async function gitDelete(cwd: string, target: string): Promise<void> {
  await runGit(["rm", target], cwd);
}

export async function gitStatusShort(cwd: string): Promise<string> {
  return runGit(["status", "--short", "--branch"], cwd);
}
