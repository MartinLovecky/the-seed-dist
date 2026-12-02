// build/css-bundle.js
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const CORE_DIR = path.join(ROOT, "core", "ui");
const PACKAGES_DIR = path.join(ROOT, "packages");

// ── Core order (loaded first) ────────────────────────────────────
const CORE_ORDER = [
    "tokens.css",
    "base.css",
    "tower.css",
    "book/book-shell.css",
    "book/chapters/Chapter-1-modules.css",
    "book/chapters/Chapter-2-preset.css",
    "book/chapters/Chapter-3-bob.css",
    "book/chapters/Chapter-4-language.css",
    "book/chapters/Chapter-5-data.css",
];

// ── Package CSS order (loaded after core) ────────────────────────
const PACKAGE_ORDER = [
    // Panels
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
    "blueprints/blueprint.css",
    "research-all/research-all.css",
    "alliance-coordinates/alliance-coordinates.css",

    // Notes
    "quick-notes/quick-notes-village.css",
    "quick-notes/quick-notes-map.css",
    "intel-system/intel-system.css",
    "intel-archive/intel-archive.css",
    "resource-transports/resource-transports.css"
];

// ── Recursive CSS walker ─────────────────────────────────────────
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

// ── Orphan detection ─────────────────────────────────────────────
const knownCore = new Set(CORE_ORDER);
const coreOrphans = walkCss(CORE_DIR).filter((f) => !knownCore.has(f));
if (coreOrphans.length) {
    console.warn(
        `[css-bundle] ⚠️  Orphan core CSS in core/ui/styles:\n` +
        `             ${coreOrphans.join(", ")}\n` +
        `             → Add to CORE_ORDER or they will NOT be bundled.`
    );
}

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

function normalizeNewlines(s) {
    return s.replace(/\r\n?/g, "\n");
}

/**
 * Minify CSS.
 *
 * Deliberately conservative. Protects quoted strings and `url(...)`
 * contents with placeholder tokens, so we can safely do whitespace
 * and structural minification.
 *
 * Steps:
 *   1. Extract & protect strings ("...", '...') and url(...)
 *   2. Strip comments (keep licenses)
 *   3. Strip safe zero units (0px -> 0) — before whitespace collapse
 *   4. Collapse whitespace
 *   5. Strip space around structural punctuation { } : ; , > + ~
 *   6. Collapse trailing/duplicate semicolons
 *   7. Strip leading zeros on decimals (0.5 -> .5)
 *   8. Shorten hex colors — 6->3 and 8->4, with lookahead
 *   9. Normalize !important spacing
 *  10. Restore protected strings
 */
function minifyCSS(css) {
    const protectedChunks = [];

    // Protect url(...) first — it can contain quotes, semicolons, etc.
    let out = css.replace(/url\(([^)]*)\)/g, (_, inner) => {
        const idx = protectedChunks.length;
        protectedChunks.push(`url(${inner})`);
        return `\u0000P${idx}\u0000`;
    });

    // Protect quoted strings.
    out = out.replace(/("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g, (m) => {
        const idx = protectedChunks.length;
        protectedChunks.push(m);
        return `\u0000P${idx}\u0000`;
    });

    // Preserve /*! ... */ licenses.
    const licenses = [];
    out = out.replace(/\/\*![\s\S]*?\*\//g, (m) => {
        const idx = licenses.length;
        licenses.push(m);
        return `\u0000L${idx}\u0000`;
    });

    // Strip regular comments.
    out = out.replace(/\/\*[\s\S]*?\*\//g, "");

    // ── Strip zero units (0px -> 0) ─────────────────────────────
    // Safe for lengths, but NOT for %, s, ms, deg, turn, rad, fr.
    // We exclude those units. Guard against property names ending
    // in "0" by requiring a non-word char (or start) before the 0.
    // Note: not safe inside calc(), but this codebase doesn't use it.
    out = out.replace(
        /(^|[^\w-])0(?:px|em|rem|ex|ch|vw|vh|vmin|vmax|cm|mm|in|pt|pc|q)(?![a-z%])/gi,
        "$10"
    );

    // Collapse whitespace.
    out = out.replace(/\s+/g, " ");

    // Strip space around structural punctuation.
    out = out.replace(/\s*([{}:;,>+~])\s*/g, "$1");

    // Kill trailing semicolons before }, and duplicate semicolons.
    out = out.replace(/;}/g, "}").replace(/;{2,}/g, ";");

    // Leading zeros on decimals (0.5 → .5) — outside protected chunks.
    out = out.replace(/(^|[^\d.])0\.(\d)/g, "$1.$2");

    // ── Shorten hex colors ──────────────────────────────────────
    // 6 → 3, with a lookahead so we never eat the prefix of an
    // 8-digit hex. Run 8 → 4 first so both passes are unambiguous.
    out = out.replace(
        /#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3([0-9a-f])\4(?![0-9a-f])/gi,
        "#$1$2$3$4"
    );
    out = out.replace(
        /#([0-9a-f])\1([0-9a-f])\2([0-9a-f])\3(?![0-9a-f])/gi,
        "#$1$2$3"
    );

    // Normalize !important spacing.
    out = out.replace(/\s*!\s*important/g, "!important");

    // Trim.
    out = out.trim();

    // Restore licenses.
    out = out.replace(/\u0000L(\d+)\u0000/g, (_, i) => licenses[+i]);

    // Restore protected chunks.
    out = out.replace(/\u0000P(\d+)\u0000/g, (_, i) => protectedChunks[+i]);

    return out;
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
            return resolveImports(
                normalizeNewlines(stripBom(content)),
                path.dirname(abs),
                seen,
            );
        },
    );
}

// ── Bundle ───────────────────────────────────────────────────────
function bundleCSS() {
    const missing = [];
    const parts = [];

    for (const file of CORE_ORDER) {
        const abs = path.join(CORE_DIR, file);
        const content = readIfExists(abs);
        if (content === null) { missing.push(`core:${file}`); continue; }
        parts.push(resolveImports(normalizeNewlines(stripBom(content)), CORE_DIR));
    }

    // Core CSS is explicit — every entry must exist. Package CSS is
    // tolerant because some packages are stubs.
    if (missing.length) {
        throw new Error(
            `[css-bundle] ${missing.length} core CSS file(s) missing:\n` +
            `             ${missing.join("\n             ")}`
        );
    }

    for (const rel of PACKAGE_ORDER) {
        const abs = path.join(PACKAGES_DIR, rel);
        const content = readIfExists(abs);
        if (content === null) continue;
        const baseDir = path.dirname(abs);
        parts.push(resolveImports(normalizeNewlines(stripBom(content)), baseDir));
    }

    // Join with newline (acts as a delimiter between files), then minify.
    // NOTE: `raw` is historical naming — this is already minified.
    const raw = parts.join("\n");
    return { raw: minifyCSS(raw) };
}

function emitCSSBootstrap() {
    const { raw } = bundleCSS();
    return (
        `\n    // CSS bundle (auto-generated)\n` +
        `    window.__SEED_CSS_RAW__ = ${JSON.stringify(raw)};\n\n`
    );
}

module.exports = { bundleCSS, emitCSSBootstrap };