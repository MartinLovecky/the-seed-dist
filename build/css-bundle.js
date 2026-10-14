// build/css-bundle.js
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const STYLES_DIR = path.join(ROOT, "src", "ui", "styles");
const ADAPTERS_DIR = path.join(STYLES_DIR, "adapters");

// ── Manifest: THE ONLY PLACE ORDER MATTERS ───────────────────────
const GLOBAL_ORDER = [
    "tokens.css",
    "base.css",
    "book-shell.css",
    "sc-dashboard.css",
    "modules.css",
    "data-mgmt.css",
    "bob.css",
    "presets.css",
    "tower.css",
];

const ADAPTERS = {
    attackPlanner: "attack-planner.css",
    silentSpy: "silent-spy.css",
    battleMode: "battle-mode.css",
    fullArmyCalc: "full-army-calc.css",
    autoRename: "auto-rename.css",
};

// Guard: any .css in the styles dir that isn't in GLOBAL_ORDER
const known = new Set([
    ...GLOBAL_ORDER,
    ...Object.values(ADAPTERS),
]);

const found = fs.readdirSync(STYLES_DIR)
    .filter(f => f.endsWith(".css"));

const stray = found.filter(f => !known.has(f));

if (stray.length) {
    console.warn(
        `[css-bundle] ⚠️  Orphan .css file(s) not in GLOBAL_ORDER: ${stray.join(", ")}\n` +
        `           → They will NOT be bundled. Add them to build/css-bundle.js.`
    );
}

// ── Helpers ──────────────────────────────────────────────────────
function readIfExists(abs) {
    try { return fs.readFileSync(abs, "utf8"); }
    catch (e) { if (e.code === "ENOENT") return null; throw e; }
}

function stripBom(s) {
    return s && s.charCodeAt(0) === 0xFEFF ? s.slice(1) : s;
}

function resolveImports(css, baseDir, seen = new Set()) {
    return css.replace(
        /@import\s+["']([^"']+\.css)["']\s*;/g,
        (_, rel) => {
            const abs = path.resolve(baseDir, rel);
            if (seen.has(abs)) return `/* circular @import skipped: ${rel} */`;
            const content = readIfExists(abs);
            if (content === null) return `/* missing @import: ${rel} */`;
            seen.add(abs);
            return resolveImports(stripBom(content), path.dirname(abs), seen);
        },
    );
}

// ── Bundle ───────────────────────────────────────────────────────
function bundleCSS() {
    const missing = [];
    const parts = [];

    for (const file of GLOBAL_ORDER) {
        const abs = path.join(STYLES_DIR, file);
        const content = readIfExists(abs);
        if (content === null) { missing.push(file); continue; }
        parts.push(
            `/* ── ${file} ${"─".repeat(Math.max(4, 50 - file.length))} */\n` +
            resolveImports(stripBom(content), STYLES_DIR),
        );
    }

    if (missing.length) {
        console.warn(
            `[css-bundle] ${missing.length} file(s) not yet present: ${missing.join(", ")}`
        );
    }

    const adapters = {};
    for (const [key, file] of Object.entries(ADAPTERS)) {
        const abs = path.join(ADAPTERS_DIR, file);
        const content = readIfExists(abs);
        adapters[key] = content
            ? resolveImports(stripBom(content), ADAPTERS_DIR)
            : "";
    }

    return { raw: parts.join("\n\n"), adapters };
}

/**
 * Emit two bootstrap assignments. Gets injected into the outer IIFE
 * right after manifest.bootstrap, before any inlined file runs.
 */
function emitCSSBootstrap() {
    const { raw, adapters } = bundleCSS();
    return (
        `\n    // ── CSS bundle (auto-generated) ──\n` +
        `    window.__SEED_CSS_RAW__ = ${JSON.stringify(raw)};\n` +
        `    window.__SEED_CSS_ADAPTERS__ = ${JSON.stringify(adapters)};\n\n`
    );
}

module.exports = { bundleCSS, emitCSSBootstrap };