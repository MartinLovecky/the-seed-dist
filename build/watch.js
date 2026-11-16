// build/watch.js
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const NPX = process.platform === "win32" ? "npx.cmd" : "npx";

function walk(dir, exts) {
    if (!fs.existsSync(dir)) return [];
    const out = [];
    for (const name of fs.readdirSync(dir)) {
        const abs = path.join(dir, name);
        if (fs.statSync(abs).isDirectory()) out.push(...walk(abs, exts));
        else if (exts.some(e => name.endsWith(e))) out.push(abs);
    }
    return out;
}

const files = [
    // core/ — includes core/router.ts, core/boot.ts, core/src/*, core/ui/*
    ...walk(path.join(ROOT, "core"), [".ts", ".js", ".css"]),
    // packages/ — adapters, features, modules
    ...walk(path.join(ROOT, "packages"), [".ts", ".css"]),
    // build/
    path.join(ROOT, "build", "entry.ts"),
    path.join(ROOT, "build", "build.js"),
    path.join(ROOT, "build", "css-bundle.js"),
    path.join(ROOT, "build", "header.js"),
];

console.log(`👀 Watching ${files.length} files...`);

let pending = null;
function schedule() {
    if (pending) clearTimeout(pending);
    pending = setTimeout(() => {
        pending = null;
        try {
            execFileSync(NPX, ["tsc", "-p", "tsconfig.json"], { stdio: "inherit" });
            execFileSync("node", ["build/build.js"], { stdio: "inherit" });
        } catch { console.error("❌ Build failed"); }
    }, 150);
}

for (const abs of files) {
    if (!fs.existsSync(abs)) { console.warn(`⚠️  Missing: ${abs}`); continue; }
    fs.watch(abs, { persistent: true }, schedule);
}