// build/watch.js
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const manifest = require("./manifest");

const ROOT = path.resolve(__dirname, "..");

// Collect every file in the manifest
const allFiles = new Set([
    ...manifest.core,
    ...manifest.adapters,
    ...manifest.features,
    ...manifest.modules,
    ...manifest.main,
]);

console.log(`👀 Watching ${allFiles.size} files...`);

// Debounce rebuilds
let pending = null;
function scheduleBuild() {
    if (pending) clearTimeout(pending);
    pending = setTimeout(() => {
        pending = null;
        try {
            execFileSync("node", ["build/build.js"], { stdio: "inherit" });
        } catch (e) {
            console.error("❌ Build failed");
        }
    }, 150);
}

// Watch each file individually
for (const rel of allFiles) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
        console.warn(`⚠️  Missing: ${rel}`);
        continue;
    }
    fs.watch(abs, { persistent: true }, scheduleBuild);
}

// Also watch the build folder itself
fs.watch(path.join(ROOT, "build"), { persistent: true }, scheduleBuild);