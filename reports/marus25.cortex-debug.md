# Cortex-Debug 1.13.0-pre6

What the first accepted universal file contains: 534 files, 4.7 MB packed. Read from the file, not run.

### Web addresses named in the code

Many belong to libraries, schemas and help pages.

```text
bugs.chromium.org
developer.microsoft.com
developer.mozilla.org
developers.google.com
drafts.csswg.org
github.com
hipsterbrown.com
kevinmehall.net
libusbx.sourceforge.net
linux.die.net
msdn.microsoft.com
n8.io
nodejs.org
opencollective.com
openjsf.org
phabricator.services.mozilla.com
public.ccsds.org
registry.npmjs.org
serialport.io
stackoverflow.com
timryan.org
w3c.github.io
wicg.github.io
www.ecma-international.org
www.google-analytics.com
www.roborooter.com
www.segger.com
www.typescriptlang.org
www.w3.org
```

### Programs and scripts

```text
dist/node_modules/@serialport/bindings-cpp/prebuilds/android-arm/node.napi.armv7.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/android-arm64/node.napi.armv8.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/darwin-x64+arm64/node.napi.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/linux-arm/node.napi.armv6.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/linux-arm/node.napi.armv7.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/linux-arm64/node.napi.armv8.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/linux-x64/node.napi.glibc.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/linux-x64/node.napi.musl.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/win32-ia32/node.napi.node
dist/node_modules/@serialport/bindings-cpp/prebuilds/win32-x64/node.napi.node
dist/node_modules/usb/libusb/.private/appveyor_build.sh
dist/node_modules/usb/libusb/.private/bm.sh
dist/node_modules/usb/libusb/.private/ci-build.sh
dist/node_modules/usb/libusb/.private/ci-container-build.sh
dist/node_modules/usb/libusb/.private/post-rewrite.sh
dist/node_modules/usb/libusb/.private/pre-commit.sh
dist/node_modules/usb/libusb/autogen.sh
dist/node_modules/usb/libusb/bootstrap.sh
dist/node_modules/usb/libusb/msvc/build_all.ps1
dist/node_modules/usb/prebuilds/android-arm/node.napi.armv7.node
dist/node_modules/usb/prebuilds/android-arm64/node.napi.armv8.node
dist/node_modules/usb/prebuilds/darwin-x64+arm64/node.napi.node
dist/node_modules/usb/prebuilds/linux-arm/node.napi.armv6.node
dist/node_modules/usb/prebuilds/linux-arm/node.napi.armv7.node
dist/node_modules/usb/prebuilds/linux-arm64/node.napi.armv8.node
dist/node_modules/usb/prebuilds/linux-ia32/node.napi.node
dist/node_modules/usb/prebuilds/linux-x64/node.napi.glibc.node
dist/node_modules/usb/prebuilds/linux-x64/node.napi.musl.node
dist/node_modules/usb/prebuilds/win32-arm64/node.napi.node
dist/node_modules/usb/prebuilds/win32-ia32/node.napi.node
dist/node_modules/usb/prebuilds/win32-x64/node.napi.node
```

### Manifest

```text
engine: "^1.69.0"
license: "MIT"
starts: ["onDebugResolve:cortex-debug","onStartupFinished"]
needs: ["mcu-debug.debug-tracker-vscode","mcu-debug.memory-view","mcu-debug.rtos-views","mcu-debug.peripheral-viewer"]
brings: []
proposedApi: []
installScript: null
```
