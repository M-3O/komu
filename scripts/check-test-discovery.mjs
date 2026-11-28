import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { globSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const manifest = require.resolve("vitest/package.json");
const cli = resolve(dirname(manifest), require(manifest).bin.vitest);

// --filesOnly asks Vitest for its actual selection without importing any tests.
function list(config) {
  const args = [cli, "list", "--filesOnly", "--json"];
  if (config) args.push("--config", config);
  const rows = JSON.parse(execFileSync(process.execPath, args, { encoding: "utf8" }));
  return rows.map(({ file }) => resolve(file)).sort();
}

const unit = list();
const general = list("vitest.integration.config.ts");
const tiktok = list("vitest.tiktok-postgres.config.ts");
const payout = list("vitest.payout.config.ts");
assert.ok(unit.length && unit.every(file => !file.endsWith(".integration.test.ts")), "Unit selection is incorrect");
assert.deepEqual(tiktok, [resolve("src/lib/tiktok/database.postgres.integration.test.ts")]);
assert.deepEqual(payout, [resolve("src/lib/challenges/grant-completion.integration.test.ts")]);
const expected = globSync("src/**/*.integration.test.ts").map(file => resolve(file)).sort();
assert.deepEqual([...general, ...tiktok, ...payout].sort(), expected, "Each integration file must have exactly one runner");
console.log(`Discovery passed: ${unit.length} unit, ${general.length} general, ${tiktok.length} TikTok, ${payout.length} payout files.`);
