// Keeps our own copy of every accepted version: the exact files, their source and a release that names the author.
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { download, fileName, readList, release } from "./lib.mjs";

const run = (...args) => execFileSync("gh", args, { encoding: "utf8" }).trim();
const have = new Set(run("release", "list", "--limit", "1000", "--json", "tagName,isDraft", "--jq", ".[]|select(.isDraft|not).tagName").split("\n"));
for (const extension of readList().extensions) {
  const tag = release(extension);
  if (have.has(tag)) continue;
  const folder = mkdtempSync(path.join(os.tmpdir(), "publish-")), files = [];
  const keep = (name, bytes) => { const file = path.join(folder, name); writeFileSync(file, bytes); files.push(file); };
  for (const [target, { url, sha256 }] of Object.entries(extension.files)) keep(fileName(extension, target), (await download(url, sha256)).bytes);
  if (extension.commit) keep(`${tag}-source.tar.gz`, (await download(`https://codeload.github.com/${extension.repository.replace("https://github.com/", "")}/tar.gz/${extension.commit}`)).bytes);
  const notes = [`**${extension.name}** ${extension.version} by ${extension.author}, license ${extension.license}.`,
    `Unchanged copy of the author's files. Project: ${extension.repository}`,
    extension.commit ? `Source: commit ${extension.commit}, attached as an archive.` : `The author has published no source tagged as this version. ${extension.note ?? ""}`].join("\n\n");
  run("release", "create", tag, ...files, "--title", `${extension.name} ${extension.version}`, "--notes", notes, "--latest=false");
  console.log(`Kept ${tag} (${files.length} files).`);
}
