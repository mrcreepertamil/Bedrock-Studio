import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, sep, resolve } from "node:path";

const repository = "https://github.com/mrcreepertamil/blockbench.git";
const commit = "a9603c8f144de07ef2fad03102fe0ef648ff014e";
const work = mkdtempSync(join(tmpdir(), "bedrock-studio-blockbench-"));
const source = join(work, "source");
const output = resolve("blockbench");

function run(command, args, cwd, extraEnv = {}) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv }
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Command failed (${result.status}): ${command} ${args.join(" ")}`);
  }
}

try {
  mkdirSync(source, { recursive: true });
  run("git", ["init", source], work);
  run("git", ["-C", source, "remote", "add", "origin", repository], work);
  run("git", ["-C", source, "fetch", "--depth", "1", "origin", commit], work);
  run("git", ["-C", source, "checkout", "--detach", "FETCH_HEAD"], work);

  run("npm", ["ci", "--no-audit", "--no-fund"], source, {
    ELECTRON_SKIP_BINARY_DOWNLOAD: "1"
  });
  run("npm", ["run", "build-web"], source);

  if (!existsSync(join(source, "dist", "bundle.js"))) {
    throw new Error("Blockbench build completed without producing dist/bundle.js.");
  }

  rmSync(output, { recursive: true, force: true });
  cpSync(source, output, {
    recursive: true,
    filter: (path) => {
      const rel = relative(source, path);
      if (!rel) return true;
      const normalized = rel.split(sep).join("/");
      return !normalized.startsWith(".git/") &&
        normalized !== ".git" &&
        !normalized.startsWith("node_modules/") &&
        normalized !== "node_modules" &&
        !normalized.startsWith("dist-electron/") &&
        normalized !== "dist-electron";
    }
  });

  console.log("Blockbench web app built into /blockbench from commit " + commit);
} finally {
  rmSync(work, { recursive: true, force: true });
}
