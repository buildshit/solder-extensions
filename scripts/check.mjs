// Looks for newer versions of the pinned extensions. For each one it opens a pull request with what changed.
// It never merges.   node scripts/check.mjs [--dry]
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { compare, look, published, readList, release, sourceCommit, writeList } from "./lib.mjs";

const dry = process.argv.includes("--dry");
const run = (file, ...args) => execFileSync(file, args, { encoding: "utf8" }).trim();
const temporary = mkdtempSync(path.join(os.tmpdir(), "check-"));
let failed = 0;
for (const { id } of readList().extensions) {
  try {
    const list = readList(), pinned = list.extensions.find(extension => extension.id === id);
    const pinnedNow = await published(id, pinned.version);
    if (!pinnedNow) console.log(`::warning::${id} ${pinned.version} is gone from Open VSX. Our own copy is not affected.`);
    else for (const [target, file] of Object.entries(pinned.files)) if (pinnedNow.files[target] && pinnedNow.files[target].sha256 !== file.sha256) { failed++; console.log(`::error::${id} ${pinned.version} ${target} was replaced on Open VSX with another file.`); }
    const next = await published(id);
    if (!next || next.version === pinned.version) { console.log(`${id} ${pinned.version} is current.`); continue; }
    if (next.date && pinned.published && next.date < pinned.published) { console.log(`${id}: ${next.version} is older than our ${pinned.version}.`); continue; }
    const branch = `update/${id}`, title = `Update ${id} from ${pinned.version} to ${next.version}`;
    if (!dry && run("gh", "pr", "list", "--state", "all", "--head", branch, "--json", "title", "--jq", ".[].title").split("\n").includes(title)) { console.log(`${id} ${next.version} was proposed before.`); continue; }
    const missing = Object.keys(pinned.files).filter(target => !next.files[target]);
    const source = await sourceCommit(pinned.repository, next.version);
    const target = Object.keys(next.files)[0];
    const report = compare(await look(pinned.files[target] ?? Object.values(pinned.files)[0]), await look(next.files[target]));
    const { commit: oldCommit } = pinned;
    Object.assign(pinned, { version: next.version, published: next.date, tag: source.tag ?? null, commit: source.commit ?? null, files: next.files });
    const body = [
      source.commit ? oldCommit ? `[Source changes](${pinned.repository}/compare/${oldCommit}...${source.commit})` : `[Source](${pinned.repository}/tree/${source.commit})` : "**This version has no matching tag in the public source.** Find out what changed before accepting it.",
      ...(missing.length ? [`**No longer published for:** ${missing.join(", ")}`] : []),
      `Compared: the ${target} files. Everything below was read from the files, none of it was run.`, report,
      "---", "Merge to accept this version for the next Solder release. Close to skip it. Read the source changes first: this summary cannot show that code is harmless."
    ].join("\n\n").slice(0, 60_000);
    if (dry) { console.log(`\n# ${title}\n\n${body}\n`); continue; }
    writeList(list);
    const message = path.join(temporary, `${id}.md`);
    writeFileSync(message, body);
    run("git", "switch", "-C", branch);
    run("git", "commit", "-am", title);
    run("git", "push", "--force", "origin", branch);
    const open = run("gh", "pr", "list", "--head", branch, "--json", "number", "--jq", ".[0].number // empty");
    if (open) run("gh", "pr", "edit", open, "--title", title, "--body-file", message);
    else run("gh", "pr", "create", "--base", "main", "--head", branch, "--title", title, "--body-file", message);
    run("git", "switch", "main");
    console.log(`Proposed ${release(pinned)}.`);
  } catch (error) {
    failed++;
    console.log(`::error::${id}: ${String(error.message).split("\n")[0]}`);
    if (!dry) { try { run("git", "switch", "-f", "main"); } catch { /* It was there already. */ } }
  }
}
process.exitCode = failed ? 1 : 0;
