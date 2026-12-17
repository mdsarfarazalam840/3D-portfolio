/**
 * Prepares a local copy of the Nuclear ListenBrainz plugin with your token
 * baked in as the default setting, so it works on first install without
 * pasting anything into the UI.
 *
 *   TB_TOKEN=<token> node scripts/setup-nuclear-plugin.mjs
 *
 * Output: plugins/nuclear-listenbrainz-local/  (gitignored)
 * Point Nuclear's "Add Plugin" at that folder.
 *
 * Note: the folder must NOT start with a dot. Nuclear's folder picker skips
 * hidden directories, which is why an earlier `plugins/.local/` copy was
 * never seen and the registry entry pointed at a missing version folder.
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const source = path.join(root, "plugins", "nuclear-listenbrainz");
const target = path.join(root, "plugins", "nuclear-listenbrainz-local");

const token = (process.env.TB_TOKEN ?? "").trim();
if (!token) {
  console.error("TB_TOKEN is not set. Run: TB_TOKEN=<listenbrainz token> node scripts/setup-nuclear-plugin.mjs");
  process.exit(1);
}

rmSync(target, { recursive: true, force: true });
mkdirSync(path.dirname(target), { recursive: true });
cpSync(source, target, { recursive: true });

const entry = path.join(target, "index.ts");
const code = readFileSync(entry, "utf8").replace(
  'const DEFAULT_TOKEN = "";',
  `const DEFAULT_TOKEN = "${token}";`,
);
if (!code.includes(token)) {
  console.error("Could not find DEFAULT_TOKEN placeholder in the plugin entry.");
  process.exit(1);
}
writeFileSync(entry, code);

console.log(`Local plugin ready: ${path.relative(root, target)}`);
console.log("In Nuclear: Settings → Plugins → Add Plugin → select that folder, then enable it.");
