// build/css-bundle.js
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const STYLES_DIR = path.join(ROOT, "src", "ui", "styles");
const ADAPTERS_DIR = path.join(STYLES_DIR, "adapters");

// ── Manifest: THE ONLY PLACE ORDER MATTERS ───────────────────────
const CORE_ORDER = [
    "tokens.css",
    "base.css",
    "book-shell.css",
    "sc-dashboard.css",
    "data-mgmt.css",
    "bob.css",
    "presets.css",
    "tower.css",
];

const ADAPTER_ORDER = [
    // Panels (fixed-position draggable toolboxes)
    "silent-spy.css",
    "attack-planner.css",
    "battle-mode.css",
    "auto-rename-attacks.css",
    "full-army-calc.css",
    "attack-spam.css",
    "copy-coordinates.css",
    "local-aliases.css",
    // In-page widgets (injected into game tables)
    "attacks-flag-banner.css",
    "market.css",
    "overview-production.css",
    "troop-points.css",
    "settlement-navigator.css",
    "message-center-pro.css",
    "bob-the-builder.css",
    "barracks-research.css",

    // Notes
    "quick-notes-village.css",
    "quick-notes-map.css",
    "intel-system.css",

    // No-op stub (kept so missing-file warnings stay quiet)
    "arrival-time.css",
];

const knownCore = new Set(CORE_ORDER);
const knownAdapters = new Set(ADAPTER_ORDER);
function findOrphans(dir, knownSet) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter((f) => f.endsWith(".css"))
        .filter((f) => !knownSet.has(f));
}

const orphanCore = findOrphans(STYLES_DIR, knownCore);
if (orphanCore.length) {
    console.warn(
        `[css-bundle] ⚠️  Orphan core .css file(s): ${orphanCore.join(", ")}\n` +
        `           → Add to CORE_ORDER in build/css-bundle.js or they will NOT be bundled.`
    );
}

const orphanAdapters = findOrphans(ADAPTERS_DIR, knownAdapters);
if (orphanAdapters.length) {
    console.warn(
        `[css-bundle] ⚠️  Orphan adapter .css file(s): ${orphanAdapters.join(", ")}\n` +
        `           → Add to ADAPTER_ORDER in build/css-bundle.js or they will NOT be bundled.`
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
    // 1) Core styles
    for (const file of CORE_ORDER) {
        const abs = path.join(STYLES_DIR, file);
        const content = readIfExists(abs);
        if (content === null) { missing.push(file); continue; }
        parts.push(
            `/* ── ${file} ${"─".repeat(Math.max(4, 50 - file.length))} */\n` +
            resolveImports(stripBom(content), STYLES_DIR),
        );
    }

    for (const file of ADAPTER_ORDER) {
        const abs = path.join(ADAPTERS_DIR, file);
        const content = readIfExists(abs);
        if (content === null) {
            // Adapters that haven't been migrated yet — skip silently.
            // (Delete this "continue" once all adapters are extracted.)
            continue;
        }
        parts.push(
            `/* ── adapters/${file} ${"─".repeat(Math.max(4, 46 - file.length))} */\n` +
            resolveImports(stripBom(content), ADAPTERS_DIR),
        );
    }

    if (missing.length) {
        console.warn(
            `[css-bundle] ${missing.length} file(s) not yet present: ${missing.join(", ")}`
        );
    }

    return { raw: parts.join("\n\n"), adapters: {} };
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