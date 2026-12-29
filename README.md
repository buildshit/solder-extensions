# Extensions that Solder installs

[Solder](https://github.com/buildshit) recommends a small set of editor extensions for hardware work. **None of them is our work.** All credit goes to the authors below. This repository records the exact version of each one that Solder installs, and keeps an unchanged copy in case it disappears elsewhere. We are not affiliated with the authors.

| Extension | Author | License | Our copy of the source |
| --- | --- | --- | --- |
| [pioarduino (PlatformIO)](https://github.com/pioarduino/pioarduino-vscode-ide) | pioarduino | Apache-2.0 | [fork](https://github.com/buildshit/pioarduino-vscode-ide) |
| [clangd](https://github.com/clangd/vscode-clangd) | LLVM | MIT | [fork](https://github.com/buildshit/vscode-clangd) |
| [Serial Monitor](https://github.com/eclipse-cdt-cloud/vscode-serial-monitor) | Eclipse CDT Cloud | EPL-2.0 | [fork](https://github.com/buildshit/vscode-serial-monitor) |
| [ESP-IDF](https://github.com/espressif/vscode-esp-idf-extension) | Espressif Systems | Apache-2.0 | [fork](https://github.com/buildshit/vscode-esp-idf-extension) |
| [CMake Tools](https://github.com/microsoft/vscode-cmake-tools) | Microsoft | MIT | [fork](https://github.com/buildshit/vscode-cmake-tools) |
| [Debug Tracker](https://github.com/mcu-debug/debug-tracker-vscode) | mcu-debug | MIT | [fork](https://github.com/buildshit/debug-tracker-vscode) |
| [Peripheral Viewer](https://github.com/mcu-debug/peripheral-viewer) | mcu-debug | MIT | [fork](https://github.com/buildshit/peripheral-viewer) |
| [Memory View](https://github.com/mcu-debug/memview) | mcu-debug | MIT | [fork](https://github.com/buildshit/memview) |
| [RTOS Views](https://github.com/mcu-debug/rtos-views) | mcu-debug | MIT | [fork](https://github.com/buildshit/rtos-views) |
| [Cortex-Debug](https://github.com/Marus/cortex-debug) | marus25 | MIT | [fork](https://github.com/buildshit/cortex-debug) |
| [EmberProbe](https://github.com/BakeSheep/EmberProbe-MCU-Flash-Debug) | BakeSheep | MIT | [fork](https://github.com/buildshit/EmberProbe-MCU-Flash-Debug) |
| [Linker script support](https://github.com/TheNetAdmin/vscode-linkerscript) | Zixuan Wang | MIT | [fork](https://github.com/buildshit/vscode-linkerscript) |
| [KiCad Studio Kit](https://github.com/oaslananka/kicad-studio-kit) | oaslananka | GPL-3.0-only | [fork](https://github.com/buildshit/kicad-studio-kit) |

Please report problems with an extension to its author, and support their work.

## What is here

- `extensions.json`: version, source commit, download address and SHA-256 of every accepted file.
- **Releases**: the author's files for each accepted version, unchanged, and the source archive of that commit.
- `reports/`: what the first accepted files contain, such as programs and web addresses named in the code.

## How a new version gets in

1. Once a week, `scripts/check.mjs` looks for new versions on Open VSX. It also reports when a pinned file was replaced or removed there.
2. For each new version it opens a pull request that shows what changed: files, programs, web addresses and permissions. It reads the files and never runs them.
3. A person reads the source changes and merges or closes it. Nothing is merged automatically.
4. After a merge, `scripts/publish.mjs` keeps a copy of the files here. The next Solder release can then use them.

## What this does not promise

A review lowers the risk. It does not prove that code is harmless. Some extensions also download compilers and other tools by themselves, and those are not pinned here. pioarduino 1.4.14 has no matching public source: the newest was 1.4.11 on 28 December 2026.

The scripts in this repository are under the MIT license. The extensions keep their own licenses.
