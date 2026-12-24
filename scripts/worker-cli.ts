import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../ops/aws-worker/cli/", import.meta.url));
const files = ["package.json", "package-lock.json"];
const executable = "node_modules/.bin/private-state-cli";

export function ensureWorkerCli(
  directory = source,
  root = path.join(os.homedir(), ".private-state-cli", "locked"),
) {
  const inputs = files.map(file => fs.readFileSync(path.join(directory, file)));
  const hash = createHash("sha256");
  for (const input of inputs) hash.update(input);
  const target = path.join(root, hash.digest("hex"));
  const command = path.join(target, executable);
  if (fs.existsSync(target)) {
    fs.accessSync(command, fs.constants.X_OK);
    return command;
  }

  // Publish only complete installations. A failed update leaves the previous version intact.
  fs.mkdirSync(root, { recursive: true });
  const stage = fs.mkdtempSync(path.join(root, ".install-"));
  try {
    files.forEach((file, index) => fs.writeFileSync(path.join(stage, file), inputs[index]));
    execFileSync("npm", ["ci", "--install-strategy=shallow", "--no-audit", "--no-fund"], {
      cwd: stage,
      stdio: "inherit",
    });
    fs.accessSync(path.join(stage, executable), fs.constants.X_OK);
    fs.renameSync(stage, target);
  } finally {
    fs.rmSync(stage, { recursive: true, force: true });
  }
  return command;
}
