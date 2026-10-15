// build/css-bundle.js
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CORE_DIR = path.join(ROOT, "core", "ui", "styles");
const PACKAGES_DIR = path.join(ROOT, "packages");

// ── Core order (loaded first) ────────────────────────────────────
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

// ── Package CSS order (loaded after core) ────────────────────────
// Each entry: "<package-folder>/<css-filename>"
// Packages WITHOUT CSS are simply omitted.
const PACKAGE_ORDER = [
    // Panels (fixed-position draggable toolboxes)
    "silent-spy-sender/silent-spy.css",
    "attack-planner/attack-planner.css",
    "battle-mode/battle-mode.css",
    "auto-rename-attacks/auto-rename-attacks.css",
    "full-army-calc/full-army-calc.css",
    "attack-spam/attack-spam.css",
    "copy-coordinates/copy-coordinates.css",
    "local-aliases/local-aliases.css",

    // In-page widgets (injected into game tables)
    "attacks-flag-banner/attacks-flag-banner.css",
    "market-presets/market-presets.css",
    "resource-warning/resource-warning.css",
    "troop-points/troop-points.css",
    "settlement-navigator/settlement-navigator.css",
    "message-center-pro/message-center-pro.css",
    "bob-the-builder/bob-the-builder.css",
    "barracks-research/barracks-research.css",
    "alliance-coordinates/alliance-coordinates.css",

    // Notes
    "quick-notes/quick-notes-village.css",
    "quick-notes/quick-notes-map.css",
    "intel-system/intel-system.css",

    // Stub (no styles, kept for future)
    "arrival-time/arrival-time.css",
];

// ── Orphan detection ─────────────────────────────────────────────
function findOrphans(dir, knownSet) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir)
        .filter((f) => f.endsWith(".css"))
        .filter((f) => !knownSet.has(f));
}

// Core orphans
const coreOrphans = findOrphans(CORE_DIR, new Set(CORE_ORDER));
if (coreOrphans.length) {
    console.warn(
        `[css-bundle] ⚠️  Orphan core CSS in core/ui/styles:\n` +
        `             ${coreOrphans.join(", ")}\n` +
        `             → Add to CORE_ORDER or they will NOT be bundled.`
    );
}

// Package orphans — walk every packages/*/ folder for .css files
const knownPackagePaths = new Set(PACKAGE_ORDER);
const packageOrphans = [];
if (fs.existsSync(PACKAGES_DIR)) {
    for (const pkg of fs.readdirSync(PACKAGES_DIR)) {
        const pkgDir = path.join(PACKAGES_DIR, pkg);
        if (!fs.statSync(pkgDir).isDirectory()) continue;
        for (const f of fs.readdirSync(pkgDir)) {
            if (!f.endsWith(".css")) continue;
            const rel = `${pkg}/${f}`;
            if (!knownPackagePaths.has(rel)) packageOrphans.push(rel);
        }
    }
}
if (packageOrphans.length) {
    console.warn(
        `[css-bundle] ⚠️  Orphan package CSS:\n` +
        `             ${packageOrphans.join(", ")}\n` +
        `             → Add them to PACKAGE_ORDER or they will NOT be bundled.`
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

    // 1) Core
    for (const file of CORE_ORDER) {
        const abs = path.join(CORE_DIR, file);
        const content = readIfExists(abs);
        if (content === null) { missing.push(`core:${file}`); continue; }
        parts.push(
            `/* ── core/${file} ${"─".repeat(Math.max(4, 46 - file.length))} */\n` +
            resolveImports(stripBom(content), CORE_DIR),
        );
    }

    // 2) Packages
    for (const rel of PACKAGE_ORDER) {
        const abs = path.join(PACKAGES_DIR, rel);
        const content = readIfExists(abs);
        if (content === null) {
            // Stub or missing — skip silently
            continue;
        }
        const baseDir = path.dirname(abs);
        parts.push(
            `/* ── packages/${rel} ${"─".repeat(Math.max(4, 40 - rel.length))} */\n` +
            resolveImports(stripBom(content), baseDir),
        );
    }

    if (missing.length) {
        console.warn(
            `[css-bundle] ${missing.length} core file(s) not yet present:\n` +
            `             ${missing.join(", ")}`
        );
    }

    return { raw: parts.join("\n\n") };
}

/**
 * Emit the CSS bootstrap. Gets injected into the outer IIFE
 * right after manifest.bootstrap, before any inlined file runs.
 */
function emitCSSBootstrap() {
    const { raw } = bundleCSS();
    return (
        `\n    // ── CSS bundle (auto-generated) ──\n` +
        `    window.__SEED_CSS_RAW__ = ${JSON.stringify(raw)};\n\n`
    );
}

module.exports = { bundleCSS, emitCSSBootstrap };