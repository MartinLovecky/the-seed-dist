// build/build.js
"use strict";

const fs = require("fs");
const path = require("path");
const header = require("./header");
const manifest = require("./manifest");
const cssBundle = require("./css-bundle")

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

// ── Manifest validation ──────────────────────────────────────────
// Fails the build loudly if the manifest violates any structural
// invariant. This is the whole point: order bugs become build errors
// instead of subtly-broken userscripts in someone's browser.
function assertManifest() {
    const inv = manifest.invariants || {};

    // 0. Group order — build.js must inline groups in this order.
    //    We can't check build.js's own code, but we can at least
    //    require that the manifest declares the intended order and
    //    that every group exists.
    if (Array.isArray(inv.groupOrder)) {
        for (const g of inv.groupOrder) {
            if (!Array.isArray(manifest[g])) {
                throw new Error(
                    `Manifest invariant violated: groupOrder references ` +
                    `missing group "${g}"`
                );
            }
        }
    }

    const groups = [
        ["core", manifest.core],
        ["adapters", manifest.adapters],
        ["features", manifest.features],
        ["modules", manifest.modules],
        ["ui", manifest.ui],
        ["main", manifest.main],
    ];

    // 1. Relative-order helpers.
    function assertRelativeOrder(groupName, list, orderList) {
        if (!Array.isArray(orderList)) return;
        let cursor = -1;
        for (const anchor of orderList) {
            const idx = list.indexOf(anchor);
            if (idx < 0) {
                throw new Error(
                    `Manifest invariant violated: ${groupName}[] missing ` +
                    `required anchor ${anchor}`
                );
            }
            if (idx < cursor) {
                throw new Error(
                    `Manifest invariant violated: ${anchor} appears before ` +
                    `${list[cursor]} in ${groupName}[] but must come after`
                );
            }
            cursor = idx;
        }
    }

    assertRelativeOrder("core", manifest.core, inv.coreOrder);
    assertRelativeOrder("ui", manifest.ui, inv.uiOrder);

    // 2. main last.
    if (inv.mainLast &&
        manifest.main[manifest.main.length - 1] !== inv.mainLast) {
        throw new Error(
            `Manifest invariant violated: main[last] must be ${inv.mainLast}, ` +
            `got ${manifest.main[manifest.main.length - 1]}`
        );
    }

    // 3. Existence.
    if (inv.checkExistence) {
        for (const [name, list] of groups) {
            for (const rel of list) {
                if (!fs.existsSync(path.join(ROOT, rel))) {
                    throw new Error(
                        `Manifest ${name}[] references missing file: ${rel}`
                    );
                }
            }
        }
    }

    // 4. No duplicates across groups.
    if (inv.checkNoDuplicates) {
        const seen = new Map();
        for (const [name, list] of groups) {
            for (const rel of list) {
                if (seen.has(rel)) {
                    throw new Error(
                        `Manifest duplicate: ${rel} appears in both ` +
                        `${seen.get(rel)}[] and ${name}[]`
                    );
                }
                seen.set(rel, name);
            }
        }
    }

    // 5. Top-level declaration lint (warn only).
    if (inv.lintTopLevelDeclarations) {
        const re = /^(?:const|let|class|var)\s+([A-Za-z_$][\w$]*)/;
        const seen = new Map();
        const warnings = [];
        for (const [name, list] of groups) {
            for (const rel of list) {
                const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
                for (const line of src.split("\n")) {
                    const m = re.exec(line);
                    if (!m) continue;
                    const ident = m[1];
                    if (seen.has(ident)) {
                        const [prevGroup, prevFile] = seen.get(ident);
                        warnings.push(
                            `top-level "${ident}" in ${rel} (${name}) ` +
                            `collides with ${prevFile} (${prevGroup})`
                        );
                    } else {
                        seen.set(ident, [name, rel]);
                    }
                }
            }
        }
        if (warnings.length) {
            console.warn("⚠️  Declaration lint:");
            for (const w of warnings) console.warn("   " + w);
        }
    }

    // 6. Bootstrap sanity.
    if (!manifest.bootstrap ||
        !manifest.bootstrap.includes("window.__SEED_CORE__")) {
        throw new Error(
            "Manifest.bootstrap must initialize window.__SEED_CORE__"
        );
    }
}

function assertCSSIntegrity() {
    const stylesDir = path.join(ROOT, "src", "ui", "styles");
    if (!fs.existsSync(stylesDir)) return;

    const files = fs.readdirSync(stylesDir)
        .filter(f => f.endsWith(".css"));

    for (const f of files) {
        const content = fs.readFileSync(path.join(stylesDir, f), "utf8");

        // 1. Balanced braces (very cheap lint that catches 90% of typos)
        const open = (content.match(/\{/g) || []).length;
        const close = (content.match(/\}/g) || []).length;
        if (open !== close) {
            throw new Error(
                `CSS brace mismatch in ${f}: ${open} open, ${close} close`
            );
        }

        // 2. No leftover JS wrappers — if someone copy-pastes from the old
        //    css.js files and forgets to strip the wrapper.
        if (/Object\.assign\(CSS/.test(content)) {
            throw new Error(
                `CSS file ${f} contains JS wrapper — did you forget to strip it?`
            );
        }
        if (/^\s*"use strict"/m.test(content)) {
            throw new Error(
                `CSS file ${f} contains "use strict" — did you forget to strip it?`
            );
        }
    }
}

// ── Compose ──────────────────────────────────────────────────────
function build() {
    assertManifest();
    assertCSSIntegrity();

    // The compose step below MUST inline groups in exactly this order.
    // If you change the order here, update manifest.invariants.groupOrder.
    const GROUPS = [
        ["core", manifest.core],
        ["adapters", manifest.adapters],
        ["features", manifest.features],
        ["modules", manifest.modules],
        ["ui", manifest.ui],
        ["main", manifest.main],
    ];

    // Sanity: the manifest's declared groupOrder must match GROUPS.
    const declared = (manifest.invariants?.groupOrder || []).join(",");
    const actual = GROUPS.map(([n]) => n).join(",");
    if (declared && declared !== actual) {
        throw new Error(
            `Build group order (${actual}) does not match ` +
            `manifest.invariants.groupOrder (${declared})`
        );
    }

    const sections = [];
    sections.push(header(manifest.version));
    sections.push("\n(function () {\n");
    sections.push('    "use strict";\n');
    sections.push(manifest.bootstrap);
    sections.push(cssBundle.emitCSSBootstrap());

    for (const [name, list] of GROUPS) {
        sections.push(`\n    // ════════════════════════════════════════════════════════════\n`);
        sections.push(`    // §${name}\n`);
        sections.push(`    // ════════════════════════════════════════════════════════════\n`);
        for (const f of list) {
            sections.push(banner(f));
            sections.push(indent(read(f), 4));
        }
        // Core bindings appear right after core, before adapters.
        if (name === "core") {
            sections.push(`
    const Core = __SEED_NS__;
    const {
        SEED,
        Semaphore,
        Identity,
        Storage,
        SyncService,
        SyncScheduler,
        EntitySync,
    } = Core;
    const Modules = Core.Modules;
`);
        }
    }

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
    console.log(`   UI:       ${manifest.ui.length} files`);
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