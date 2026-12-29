// Shared by check.mjs and publish.mjs. Nothing here runs code from an extension: files are only unpacked and read.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";

export const LIST = new URL("../extensions.json", import.meta.url);
export const readList = () => JSON.parse(readFileSync(LIST, "utf8"));
export const writeList = list => writeFileSync(LIST, JSON.stringify(list, null, 2) + "\n");
export const release = extension => `${extension.id}-${extension.version}`;
export const fileName = (extension, target) => `${release(extension)}${target === "universal" ? "" : `-${target}`}.vsix`;
export const TARGETS = ["universal", "win32-x64", "linux-x64", "darwin-arm64"];
const SHA = /^[0-9a-f]{64}$/u;

async function answer(url, headers = {}) {
  for (let attempt = 1; ; attempt++) {
    try {
      const reply = await fetch(url, { headers: { "User-Agent": "solder-extensions", ...headers }, signal: AbortSignal.timeout(120_000) });
      if (reply.status < 500 || attempt === 3) return reply;
    } catch (error) { if (attempt === 3) throw error; }
    await new Promise(resolve => setTimeout(resolve, attempt * 2000));
  }
}
export async function json(url, headers) {
  const reply = await answer(url, headers);
  if (reply.status === 404) return undefined;
  if (!reply.ok) throw new Error(`${url} answered ${reply.status}`);
  return reply.json();
}
const github = url => json(`https://api.github.com/${url}`, process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {});

export async function download(url, sha256) {
  const reply = await answer(url);
  if (!reply.ok) throw new Error(`${url} answered ${reply.status}`);
  const bytes = Buffer.from(await reply.arrayBuffer());
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (sha256 && actual !== sha256) throw new Error(`Checksum of ${url} is ${actual}, expected ${sha256}.`);
  return { bytes, sha256: actual };
}

/** What Open VSX has of one version, for the systems that Solder supports. */
export async function published(id, version) {
  const base = `https://open-vsx.org/api/${id.replace(".", "/")}`;
  // Ask for the newest version first: an old one can still be listed for all systems.
  version ??= (await json(base))?.version;
  if (!version) return undefined;
  const files = {};
  let info;
  for (const target of TARGETS) {
    const entry = await json(`${base}/${target}/${version}`);
    if (!entry?.files?.download || entry.version !== version) continue;
    info ??= entry;
    const text = await (await answer(entry.files.sha256)).text();
    const sha256 = text.trim().split(/\s+/u)[0].toLowerCase();
    if (!SHA.test(sha256)) throw new Error(`No checksum for ${id} ${entry.version} ${target}`);
    files[target] = { url: entry.files.download, sha256 };
    if (target === "universal") break;
  }
  return info && { version: info.version, date: info.timestamp?.slice(0, 10), files };
}

/** The commit behind a version: its tag, or nothing. */
export async function sourceCommit(repository, version) {
  const name = repository.replace("https://github.com/", "");
  const refs = await github(`repos/${name}/git/matching-refs/tags/`) ?? [];
  const found = refs.find(({ ref }) => { const tag = ref.slice("refs/tags/".length); return tag === version || tag === `v${version}` || tag.endsWith(`-v${version}`); });
  if (!found) return {};
  const commit = found.object.type === "tag" ? (await json(found.object.url, process.env.GH_TOKEN ? { Authorization: `Bearer ${process.env.GH_TOKEN}` } : {})).object.sha : found.object.sha;
  return { tag: found.ref.slice("refs/tags/".length), commit };
}

export function unpack(bytes) {
  const folder = mkdtempSync(path.join(os.tmpdir(), "vsix-"));
  const file = path.join(folder, "package.zip");
  writeFileSync(file, bytes);
  const out = path.join(folder, "files");
  if (process.platform === "win32") { execFileSync("powershell", ["-NoProfile", "-Command", "Expand-Archive -LiteralPath $env:FROM -DestinationPath $env:TO"], { env: { ...process.env, FROM: file, TO: out } }); }
  else execFileSync("unzip", ["-q", "-o", file, "-d", out]);
  return { root: path.join(out, "extension"), done: () => rmSync(folder, { recursive: true, force: true }) };
}

const PROGRAM = /\.(?:exe|dll|node|so|dylib|wasm|bat|cmd|ps1|sh|jar|com|msi|zip|tgz|gz|xz|7z|whl|asar|vsix)(?:\.\d+)*$/iu;
const TEXT = /\.(?:[cm]?js|json|html|py|ps1|sh|bat|cmd)$/iu;
/** What a reviewer wants to know about one unpacked extension. */
export function inspect(root) {
  const files = new Map(), hosts = new Set(), programs = [];
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const full = path.join(entry.parentPath, entry.name), name = path.relative(root, full).replaceAll("\\", "/");
    const bytes = readFileSync(full);
    files.set(name, createHash("sha256").update(bytes).digest("hex"));
    const magic = bytes.subarray(0, 4).toString("latin1");
    if (PROGRAM.test(name) || magic.startsWith("MZ") || magic === "\x7fELF" || ["\xcf\xfa\xed\xfe", "\xca\xfe\xba\xbe"].includes(magic)) programs.push(name);
    if (TEXT.test(name)) for (const [, host] of bytes.toString("latin1").matchAll(/\b(?:https?|wss?):\/\/([a-z0-9][a-z0-9.-]*\.[a-z]{2,})(?=[/:"'`?#\s)\\]|$)/giu)) hosts.add(host.toLowerCase());
  }
  const manifest = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8").replace(/^\ufeff/u, ""));
  return { files, hosts: [...hosts].sort(), programs: programs.sort(), manifest: {
    engine: manifest.engines?.vscode, license: manifest.license, starts: manifest.activationEvents ?? [], needs: manifest.extensionDependencies ?? [], brings: manifest.extensionPack ?? [],
    proposedApi: manifest.enabledApiProposals ?? [], installScript: manifest.scripts?.["vscode:uninstall"] ?? null
  } };
}

// Names and addresses come from other people's files, so they are shown as plain code only.
const code = values => values.length ? "```text\n" + values.slice(0, 80).map(value => String(value).replace(/[`\r\n]/gu, " ").slice(0, 200)).join("\n") + (values.length > 80 ? `\n... and ${values.length - 80} more` : "") + "\n```" : "None.";
export function describe(now) {
  return ["### Web addresses named in the code", "Many belong to libraries, schemas and help pages.", code(now.hosts), "### Programs and scripts", code(now.programs), "### Manifest", code(Object.entries(now.manifest).map(([key, value]) => `${key}: ${JSON.stringify(value)}`))].join("\n\n");
}
export function compare(before, now) {
  const added = [...now.files.keys()].filter(name => !before.files.has(name)), removed = [...before.files.keys()].filter(name => !now.files.has(name));
  const changed = [...now.files].filter(([name, sum]) => before.files.has(name) && before.files.get(name) !== sum).map(([name]) => name);
  const fresh = (a, b) => b.filter(value => !a.includes(value));
  const manifest = Object.keys(now.manifest).filter(key => JSON.stringify(before.manifest[key]) !== JSON.stringify(now.manifest[key])).map(key => `${key}: ${JSON.stringify(before.manifest[key])} -> ${JSON.stringify(now.manifest[key])}`);
  return [`${added.length} files added, ${changed.length} changed, ${removed.length} removed.`,
    "### New web addresses", code(fresh(before.hosts, now.hosts)), "### New programs and scripts", code(fresh(before.programs, now.programs)),
    "### Changed programs and scripts", code(changed.filter(name => now.programs.includes(name))), "### Changed manifest", code(manifest),
    "### Changed and added files", code([...changed.map(name => `M ${name}`), ...added.map(name => `A ${name}`)])].join("\n\n");
}
export async function look(file) {
  const { bytes } = await download(file.url, file.sha256);
  const { root, done } = unpack(bytes);
  try { return { size: bytes.length, ...inspect(root) }; } finally { done(); }
}
