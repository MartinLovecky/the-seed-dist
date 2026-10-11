// build/build.js
"use strict";

const fs = require("fs");
const path = require("path");
const header = require("./header");
const manifest = require("./manifest");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "dist", "the-seed.user.js");

// ── File helpers ─────────────────────────────────────────────────
function read(relPath) {
    const abs = path.join(ROOT, relPath);
    if (!fs.existsSync(abs)) {
        throw new Error(`Manifest references missing file: ${relPath}`);
    }
    return fs.readFileSync(abs, "utf8");
}

function banner(relPath) {
    return `\n// ═══════════════════════════════════════════════════════════\n` +
        `// ${relPath}\n` +
        `// ═══════════════════════════════════════════════════════════\n\n`;
}

// ── Compose ──────────────────────────────────────────────────────
function build() {
    const sections = [];

    // Opening wrapper — everything the userscript file does lives inside
    // a single IIFE so we don't leak more globals than necessary.
    sections.push(header(manifest.version));
    sections.push("\n(function () {\n");
    sections.push('    "use strict";\n');

    // 1. Core
    sections.push("\n    // ════════════════════════════════════════════════════════════\n");
    sections.push("    // §Core — inlined from packages/core/src/*\n");
    sections.push("    // ════════════════════════════════════════════════════════════\n");
    for (const f of manifest.core) {
        sections.push(banner(f));
        sections.push(indent(read(f), 4));
    }

    // Core bindings — same as main.js today
    sections.push(`
    // ════════════════════════════════════════════════════════════
    // Core bindings — now available as locals throughout this IIFE
    // ════════════════════════════════════════════════════════════
    const Core = window.__SEED_CORE__;
    const {
        SEED,
        Semaphore,
        Identity,
        Storage,
        SyncService,
        SyncScheduler,
        EntitySync,
    } = Core;

    // ════════════════════════════════════════════════════════════
    // Modules binding — must be declared here (before module files
    // are concatenated) to avoid "can't access lexical declaration
    // 'Modules' before initialization" errors.
    // ════════════════════════════════════════════════════════════
    const Modules = Core.Modules;
`);

    // 2. Adapters
    sections.push("\n    // ════════════════════════════════════════════════════════════\n");
    sections.push("    // §Adapter — KingAge\n");
    sections.push("    // ════════════════════════════════════════════════════════════\n");
    for (const f of manifest.adapters) {
        sections.push(banner(f));
        sections.push(indent(read(f), 4));
    }

    // 3. Features
    sections.push("\n    // ════════════════════════════════════════════════════════════\n");
    sections.push("    // §Features\n");
    sections.push("    // ════════════════════════════════════════════════════════════\n");
    for (const f of manifest.features) {
        sections.push(banner(f));
        sections.push(indent(read(f), 4));
    }

    // 4. Modules
    sections.push("\n    // ════════════════════════════════════════════════════════════\n");
    sections.push("    // §Modules\n");
    sections.push("    // ════════════════════════════════════════════════════════════\n");
    for (const f of manifest.modules) {
        sections.push(banner(f));
        sections.push(indent(read(f), 4));
    }

    // 5. Main body — CSS, Tower, UI, Router, Boot
    for (const f of manifest.main) {
        sections.push(banner(f));
        sections.push(indent(read(f), 4));
    }

    // Closing wrapper
    sections.push("\n})();\n");

    // ── Write ───────────────────────────────────────────────────
    const out = sections.join("");
    const outDir = path.dirname(OUT);
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(OUT, out, "utf8");

    const sizeKB = (out.length / 1024).toFixed(1);
    console.log(`✅ Built ${path.relative(ROOT, OUT)} (${sizeKB} KB)`);
    console.log(`   Core:     ${manifest.core.length} files`);
    console.log(`   Adapters: ${manifest.adapters.length} files`);
    console.log(`   Features: ${manifest.features.length} files`);
    console.log(`   Modules:  ${manifest.modules.length} files`);
    console.log(`   Main:     ${manifest.main.length} files`);
}

// ── Indentation helper ───────────────────────────────────────────
// Files in packages/ are written as top-level IIFEs with 4-space
// indent for their own body. Wrapping them inside the userscript's
// outer IIFE means they need 4 more spaces.
function indent(src, spaces) {
    const pad = " ".repeat(spaces);
    return src
        .split("\n")
        .map((line) => (line.length ? pad + line : line))
        .join("\n");
}

build();