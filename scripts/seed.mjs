// Made the first extensions.json and reports/. Kept to show where they come from.
import { mkdirSync, writeFileSync } from "node:fs";
import { describe, look, published, sourceCommit, writeList } from "./lib.mjs";
const START = [
  ["pioarduino.pioarduino-ide", "1.4.14", "pioarduino (PlatformIO)", "pioarduino", "pioarduino/pioarduino-vscode-ide", "Apache-2.0"],
  ["llvm-vs-code-extensions.vscode-clangd", "0.6.0", "clangd", "LLVM", "clangd/vscode-clangd", "MIT"],
  ["eclipse-cdt.serial-monitor", "2.0.0", "Serial Monitor", "Eclipse CDT Cloud", "eclipse-cdt-cloud/vscode-serial-monitor", "EPL-2.0"],
  ["espressif.esp-idf-extension", "2.3.0", "ESP-IDF", "Espressif Systems", "espressif/vscode-esp-idf-extension", "Apache-2.0"],
  ["ms-vscode.cmake-tools", "1.25.10", "CMake Tools", "Microsoft", "microsoft/vscode-cmake-tools", "MIT"],
  ["mcu-debug.debug-tracker-vscode", "0.0.15", "Debug Tracker", "mcu-debug", "mcu-debug/debug-tracker-vscode", "MIT"],
  ["mcu-debug.peripheral-viewer", "1.6.5", "Peripheral Viewer", "mcu-debug", "mcu-debug/peripheral-viewer", "MIT"],
  ["mcu-debug.memory-view", "0.0.29", "Memory View", "mcu-debug", "mcu-debug/memview", "MIT"],
  ["mcu-debug.rtos-views", "0.0.18", "RTOS Views", "mcu-debug", "mcu-debug/rtos-views", "MIT"],
  ["marus25.cortex-debug", "1.13.0-pre6", "Cortex-Debug", "marus25", "Marus/cortex-debug", "MIT"],
  ["BakeSheep.emberprobe", "0.9.6", "EmberProbe", "BakeSheep", "BakeSheep/EmberProbe-MCU-Flash-Debug", "MIT"],
  ["ZixuanWang.linkerscript", "1.0.4", "Linker script support", "Zixuan Wang", "TheNetAdmin/vscode-linkerscript", "MIT"],
  ["oaslananka.kicadstudiokit", "2.7.25", "KiCad Studio Kit", "oaslananka", "oaslananka/kicad-studio-kit", "GPL-3.0-only"]
];
mkdirSync("reports", { recursive: true });
const extensions = await Promise.all(START.map(async ([id, version, name, author, repo, license]) => {
  const repository = `https://github.com/${repo}`, found = await published(id, version);
  if (!found) throw new Error(`${id} ${version} is not on Open VSX`);
  const source = await sourceCommit(repository, version), target = Object.keys(found.files)[0], seen = await look(found.files[target]);
  writeFileSync(`reports/${id}.md`, `# ${name} ${version}\n\nWhat the first accepted ${target} file contains: ${seen.files.size} files, ${(seen.size / 1e6).toFixed(1)} MB packed. Read from the file, not run.\n\n${describe(seen)}\n`);
  console.log(id, version, Object.keys(found.files).join(","), (seen.size / 1e6).toFixed(1) + " MB", source.tag ?? "NO TAG", "programs", seen.programs.length, "hosts", seen.hosts.length);
  return { id, name, author, license, repository, fork: `https://github.com/buildshit/${repo.split("/")[1]}`, version, published: found.date, tag: source.tag ?? null, commit: source.commit ?? null, files: found.files };
}));
writeList({ extensions });
