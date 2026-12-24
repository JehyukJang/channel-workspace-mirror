import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { ensureWorkerCli } from "../scripts/worker-cli";

test("worker installs once per lockfile and retains the previous CLI after a failed update", t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "worker-cli-"));
  const root = path.join(tmp, "locked");
  const original = process.env.PATH;
  t.after(() => {
    process.env.PATH = original;
    fs.rmSync(tmp, { recursive: true, force: true });
  });
  const npm = path.join(tmp, "npm");
  const lock = path.join(tmp, "package-lock.json");
  fs.writeFileSync(path.join(tmp, "package.json"), "{}");
  fs.writeFileSync(lock, "{}");
  fs.writeFileSync(npm, `#!/bin/sh
set -eu
test "$1" = ci
test -f package-lock.json
mkdir -p node_modules/.bin
touch node_modules/.bin/private-state-cli
chmod +x node_modules/.bin/private-state-cli
`, { mode: 0o755 });
  process.env.PATH = tmp + path.delimiter + original;
  const first = ensureWorkerCli(tmp, root);
  fs.writeFileSync(npm, "#!/bin/sh\nexit 1\n");
  assert.equal(ensureWorkerCli(tmp, root), first);
  fs.writeFileSync(lock, '{"lockfileVersion":3}');
  assert.throws(() => ensureWorkerCli(tmp, root));
  assert.ok(fs.existsSync(first));
  assert.equal(fs.readdirSync(root).length, 1);
});
