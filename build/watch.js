// build/watch.js
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const manifest = require("./manifest");

const ROOT = path.resolve(__dirname, "..");
const NPX = process.platform === "win32" ? "npx.cmd" : "npx";

// Recursive walker – returns absolute paths.
function walkDir(dir, exts) {
    if (!fs.existsSync(dir)) return [];
    const out = [];
    for (const name of fs.readdirSync(dir)) {
        const abs = path.join(dir, name);
        if (fs.statSync(abs).isDirectory()) out.push(...walkDir(abs, exts));
        else if (exts.some(e => name.endsWith(e))) out.push(abs);
    }
    return out;
}

// Collect every file in the manifest + core/src/*.ts + core/src/*.js + CSS.
const allFiles = new Set([
    ...manifest.adapters,
    ...manifest.features,
    ...manifest.modules,
    ...manifest.ui,
    ...manifest.main,
]);

// `manifest.core` is now a single bundled file; we also watch the
// TypeScript sources that produce it.
for (const abs of walkDir(path.join(ROOT, "core", "src"), [".ts", ".js"])) {
    allFiles.add(path.relative(ROOT, abs));
}

// Core CSS
for (const abs of walkDir(path.join(ROOT, "core", "ui", "styles"), [".css"])) {
    allFiles.add(path.relative(ROOT, abs));
}

console.log(`👀 Watching ${allFiles.size} files...`);

// Debounce rebuilds
let pending = null;
function scheduleBuild() {
    if (pending) clearTimeout(pending);
    pending = setTimeout(() => {
        pending = null;
        try {
            console.log("🔨 tsc…");
            execFileSync(NPX, ["tsc", "-p", "tsconfig.json"], { stdio: "inherit" });

            console.log("🔨 esbuild…");
            execFileSync(NPX, [
                "esbuild", "dist/core/index.js",
                "--bundle", "--format=iife", "--target=es2020",
                "--outfile=dist/core.bundle.js",
            ], { stdio: "inherit" });

            console.log("🔨 build.js…");
            execFileSync("node", ["build/build.js"], { stdio: "inherit" });
        } catch (e) {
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
// trigger a rebuild.
fs.watch(path.join(ROOT, "build"), { persistent: true }, scheduleBuild);

if (missing > 0) {
    console.warn(
        `⚠️  ${missing} manifest entr${missing === 1 ? "y" : "ies"} missing on ` +
        `disk — the next build will fail until they're created.`
    );
}