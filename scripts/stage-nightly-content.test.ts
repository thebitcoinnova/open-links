import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import test from "node:test";
import { runCommand } from "./lib/command";

interface ContentRefreshPathConfig {
  directoryPrefixes: string[];
  exactPaths: string[];
}

const ROOT = process.cwd();
const STAGE_SCRIPT_PATH = path.join(ROOT, "scripts/stage-nightly-content.ts");

// Hooks in linked worktrees export GIT_DIR and GIT_INDEX_FILE. Keep fixture writes local.
const git = (cwd: string, args: string[]): string => runCommand("git", args, { cwd }).stdout;

const writeFixture = (rootDir: string, repoPath: string): void => {
  const targetPath = path.join(rootDir, repoPath);
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, `${repoPath}\n`, "utf8");
};

test("nightly staging discovers every refresh-owned output in a clean repository", (t) => {
  // Arrange
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "openlinks-nightly-stage-"));
  t.after(() => fs.rmSync(tempDir, { force: true, recursive: true }));

  const pathConfig = JSON.parse(
    fs.readFileSync(path.join(ROOT, "config/content-refresh-paths.json"), "utf8"),
  ) as ContentRefreshPathConfig;
  const expectedPaths = [
    ...pathConfig.exactPaths,
    ...pathConfig.directoryPrefixes.map((prefix) => `${prefix}fixture.bin`),
  ].sort();

  fs.copyFileSync(path.join(ROOT, ".gitignore"), path.join(tempDir, ".gitignore"));
  writeFixture(tempDir, "README.md");
  git(tempDir, ["init", "--quiet"]);
  git(tempDir, ["config", "user.name", "OpenLinks Test"]);
  git(tempDir, ["config", "user.email", "openlinks-test@example.invalid"]);
  git(tempDir, ["add", ".gitignore", "README.md"]);
  git(tempDir, ["commit", "--quiet", "-m", "test fixture"]);

  for (const repoPath of expectedPaths) {
    writeFixture(tempDir, repoPath);
  }

  // Act
  runCommand(process.execPath, [STAGE_SCRIPT_PATH], { cwd: tempDir });
  const stagedPaths = git(tempDir, ["diff", "--cached", "--name-only", "--diff-filter=ACMR"])
    .split("\n")
    .map((repoPath) => repoPath.trim())
    .filter(Boolean)
    .sort();

  // Assert
  assert.deepEqual(stagedPaths, expectedPaths);
});
