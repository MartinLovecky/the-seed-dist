// build/watch.js
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const manifest = require("./manifest");

const ROOT = path.resolve(__dirname, "..");

// Collect every file in the manifest. Build order doesn't matter here;
// we just want the set of paths to watch.
const allFiles = new Set([
    ...manifest.core,
    ...manifest.adapters,
    ...manifest.features,
    ...manifest.modules,
    ...manifest.ui,
    ...manifest.main,
]);

// Recursive CSS walker for core/ui/styles.
function walkCss(dir, prefix = "") {
    if (!fs.existsSync(dir)) return [];
    const out = [];
    for (const name of fs.readdirSync(dir)) {
        const abs = path.join(dir, name);
        const rel = prefix ? `${prefix}/${name}` : name;
        if (fs.statSync(abs).isDirectory()) out.push(...walkCss(abs, rel));
        else if (name.endsWith(".css")) out.push(rel);
    }
    return out;
}

const CSS_DIR = path.join(ROOT, "core", "ui", "styles");
const cssFiles = walkCss(CSS_DIR).map((rel) => path.join("core", "ui", "styles", rel));
for (const rel of cssFiles) allFiles.add(rel);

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
            // build.js already prints the reason (invariant, missing file, etc.)
            console.error("❌ Build failed");
        }
    }, 150);
}

// Watch each file individually
let missing = 0;
for (const rel of allFiles) {
    const abs = path.join(ROOT, rel);
    if (!fs.existsSync(abs)) {
        console.warn(`⚠️  Missing: ${rel}`);
        missing++;
        continue;
    }
    fs.watch(abs, { persistent: true }, scheduleBuild);
}

// Also watch the build folder itself, so manifest/header edits
// trigger a rebuild. Note: this won't pick up *new* manifest entries
// until the watcher restarts — that's intentional, to keep the
// startup log honest about what's actually being watched.
fs.watch(path.join(ROOT, "build"), { persistent: true }, scheduleBuild);

if (missing > 0) {
    console.warn(
        `⚠️  ${missing} manifest entr${missing === 1 ? "y" : "ies"} missing on ` +
        `disk — the next build will fail until they're created.`
    );
}