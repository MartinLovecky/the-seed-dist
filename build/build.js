// build/build.js
"use strict";

const fs = require("fs");
const path = require("path");
const { minify } = require("terser");
const header = require("./header");
const manifest = require("./manifest");
const cssBundle = require("./css-bundle");

const ROOT = path.resolve(__dirname, "..");
const DIST_CORE = path.join(ROOT, "dist", "core");
const OUT = path.join(ROOT, "dist", "the-seed.user.js");
const DEBUG_OUT = path.join(ROOT, "dist", "_the-seed.debug.js");

// ── File helpers ─────────────────────────────────────────────────
function resolveSource(rel) {
    if (rel.startsWith("dist/")) return path.join(ROOT, rel);
    if (rel.startsWith("core/src/")) {
        const distRel = path.join(DIST_CORE, rel.slice("core/src/".length));
        if (fs.existsSync(distRel)) return distRel;
    }
    return path.join(ROOT, rel);
}

function read(relPath) {
    const abs = resolveSource(relPath);
    if (!fs.existsSync(abs)) {
        throw new Error(`Manifest references missing file: ${relPath} (resolved to ${abs})`);
    }
    return fs.readFileSync(abs, "utf8");
}

function normalizeNewlines(s) {
    return s.replace(/\r\n?/g, "\n");
}

function banner(relPath) {
    return `\n/* ${relPath} */\n`;
}

function stripInnerBanner(src) {
    const lines = src.split("\n");
    let i = 0;
    if (i < lines.length && lines[i].trim() === "") i++;
    if (i < lines.length && /^\s*\/\/\s+\S.*\.(js|jsx|ts|tsx)\s*$/.test(lines[i])) {
        i++;
    }
    return lines.slice(i).join("\n");
}

function collapseBlankLines(src) {
    if (typeof src !== "string") {
        throw new TypeError(
            `collapseBlankLines expected string, got ${typeof src}`
        );
    }
    const out = [];
    let i = 0;
    const len = src.length;
    let pendingNewlines = 0;

    let inSingle = false;
    let inDouble = false;
    let inTemplate = false;
    let inLineComment = false;
    let inBlockComment = false;
    let inRegex = false;

    function prevNonWhitespace(n) {
        for (let k = n - 1; k >= 0; k--) {
            const ch = src[k];
            if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") continue;
            return ch;
        }
        return "";
    }

    function flushNewlines() {
        const cap = pendingNewlines > 2 ? 2 : pendingNewlines;
        for (let k = 0; k < cap; k++) out.push("\n");
        pendingNewlines = 0;
    }

    while (i < len) {
        const ch = src[i];
        const next = src[i + 1];

        if (ch === "\n") {
            if (inSingle || inDouble || inTemplate || inRegex) {
                out.push(ch);
            } else {
                pendingNewlines++;
            }
            inLineComment = false;
            i++;
            continue;
        }

        if (pendingNewlines > 0) flushNewlines();

        if (inLineComment) { out.push(ch); i++; continue; }
        if (ch === "/" && next === "/" && !inBlockComment && !inSingle && !inDouble && !inTemplate && !inRegex) {
            inLineComment = true;
            out.push(ch, next);
            i += 2;
            continue;
        }

        if (inBlockComment) {
            out.push(ch);
            if (ch === "*" && next === "/") { out.push(next); i += 2; inBlockComment = false; continue; }
            i++;
            continue;
        }
        if (ch === "/" && next === "*" && !inSingle && !inDouble && !inTemplate && !inRegex) {
            inBlockComment = true;
            out.push(ch, next);
            i += 2;
            continue;
        }

        if (ch === "/" && !inSingle && !inDouble && !inTemplate && !inRegex) {
            const prev = prevNonWhitespace(i);
            if (prev === "" || /[({[,;=:!&|?+\-*%<>~^]/.test(prev) ||
                /\b(return|typeof|instanceof|in|of|new|delete|void|throw|case|do|else|yield|await)\s*$/.test(src.slice(0, i))) {
                inRegex = true;
                out.push(ch);
                i++;
                continue;
            }
        }

        if ((inSingle || inDouble || inTemplate || inRegex) && ch === "\\") {
            out.push(ch);
            if (next !== undefined) out.push(next);
            i += 2;
            continue;
        }

        if (inRegex && ch === "/") {
            inRegex = false;
            out.push(ch);
            i++;
            while (i < len && /[a-z]/i.test(src[i])) { out.push(src[i]); i++; }
            continue;
        }

        if (!inDouble && !inTemplate && !inRegex && ch === "'") { inSingle = !inSingle; out.push(ch); i++; continue; }
        if (!inSingle && !inTemplate && !inRegex && ch === '"') { inDouble = !inDouble; out.push(ch); i++; continue; }
        if (!inSingle && !inDouble && !inRegex && ch === "`") { inTemplate = !inTemplate; out.push(ch); i++; continue; }

        out.push(ch);
        i++;
    }

    flushNewlines();
    return out.join("");
}

// ── Manifest validation ──────────────────────────────────────────
function assertManifest() {
    const inv = manifest.invariants || {};

    // groups MUSÍ být definováno první
    const groups = [
        ["core", manifest.core],
        ["adapters", manifest.adapters],
        ["features", manifest.features],
        ["modules", manifest.modules],
        ["ui", manifest.ui],
        ["main", manifest.main],
    ];

    if (Array.isArray(inv.groupOrder)) {
        for (const g of inv.groupOrder) {
            if (!Array.isArray(manifest[g])) {
                throw new Error(
                    `Manifest invariant violated: groupOrder references missing group "${g}"`
                );
            }
        }
    }

    function assertRelativeOrder(groupName, list, orderList) {
        if (!Array.isArray(orderList)) return;
        let cursor = -1;
        for (const anchor of orderList) {
            const idx = list.indexOf(anchor);
            if (idx < 0) {
                throw new Error(
                    `Manifest invariant violated: ${groupName}[] missing required anchor ${anchor}`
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

    if (inv.mainLast && manifest.main[manifest.main.length - 1] !== inv.mainLast) {
        throw new Error(
            `Manifest invariant violated: main[last] must be ${inv.mainLast}, ` +
            `got ${manifest.main[manifest.main.length - 1]}`
        );
    }

    if (inv.checkExistence) {
        for (const [name, list] of groups) {
            for (const rel of list) {
                if (!fs.existsSync(resolveSource(rel))) {
                    throw new Error(
                        `Manifest ${name}[] references missing file: ${rel} ` +
                        `(resolved to ${resolveSource(rel)})`
                    );
                }
            }
        }
    }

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

    if (inv.lintTopLevelDeclarations) {
        const re = /^(?:const|let|class|var)\s+([A-Za-z_$][\w$]*)/;
        const seen = new Map();
        const warnings = [];
        for (const [name, list] of groups) {
            for (const rel of list) {
                const src = fs.readFileSync(resolveSource(rel), "utf8");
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
            throw new Error(
                "Top-level declaration collision(s):\n  " +
                warnings.join("\n  ")
            );
        }
    }

    if (!manifest.bootstrap || !manifest.bootstrap.includes("window.__SEED_CORE__")) {
        throw new Error("Manifest.bootstrap must initialize window.__SEED_CORE__");
    }
}

// Recursive CSS file walker — returns relative paths with `/` separators.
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

function assertCSSIntegrity() {
    const stylesDir = path.join(ROOT, "core", "ui", "styles");
    if (!fs.existsSync(stylesDir)) return;

    for (const rel of walkCss(stylesDir)) {
        const content = fs.readFileSync(path.join(stylesDir, rel), "utf8");
        const open = (content.match(/\{/g) || []).length;
        const close = (content.match(/\}/g) || []).length;
        if (open !== close) {
            throw new Error(`CSS brace mismatch in ${rel}: ${open} open, ${close} close`);
        }
        if (/Object\.assign\(CSS/.test(content)) {
            throw new Error(`CSS file ${rel} contains JS wrapper — did you forget to strip it?`);
        }
        if (/^\s*"use strict"/m.test(content)) {
            throw new Error(`CSS file ${rel} contains "use strict" — did you forget to strip it?`);
        }
    }
}

// ── Compose ──────────────────────────────────────────────────────
async function build() {
    assertManifest();
    assertCSSIntegrity();

    const GROUPS = [
        ["core", manifest.core],
        ["adapters", manifest.adapters],
        ["features", manifest.features],
        ["modules", manifest.modules],
        ["ui", manifest.ui],
        ["main", manifest.main],
    ];

    const declared = (manifest.invariants?.groupOrder || []).join(",");
    const actual = GROUPS.map(([n]) => n).join(",");
    if (declared && declared !== actual) {
        throw new Error(
            `Build group order (${actual}) does not match ` +
            `manifest.invariants.groupOrder (${declared})`
        );
    }

    // ── Compose the JS body ONLY (no userscript header here) ─────
    const sections = [];
    sections.push("(function(){\n");
    sections.push(manifest.bootstrap);
    sections.push(cssBundle.emitCSSBootstrap());

    for (const [name, list] of GROUPS) {
        sections.push(`\n// §${name}\n`);
        for (const f of list) {
            sections.push(banner(f));
            let src = normalizeNewlines(read(f));
            src = stripInnerBanner(src);
            sections.push(src);
        }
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

    let out = sections.join("");
    out = collapseBlankLines(out);
    out = out.replace(/[ \t]+$/gm, "");
    out = out.replace(/\n*$/, "\n");

    // ── Syntax-check before minifying ────────────────────────────
    try {
        // eslint-disable-next-line no-new-func
        new Function(out);
    } catch (err) {
        console.error("❌ Bundle has a syntax error:", err.message);
        const dir = path.dirname(DEBUG_OUT);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(DEBUG_OUT, out, "utf8");
        console.error(`   Wrote ${path.relative(ROOT, DEBUG_OUT)}`);

        // Terser gives a more precise location.
        try {
            const probe = await minify(out, { compress: false, mangle: false });
            if (probe.error) console.error("   Terser:", probe.error.message);
        } catch { /* ignore */ }

        throw err;
    }

    // ── Minify the body ──────────────────────────────────────────
    const beautify = process.env.SEED_DEBUG === "1";
    console.log(`   Running terser${beautify ? " (debug)" : ""}…`);
    const minResult = await minify(out, {
        compress: { passes: 2, drop_debugger: true, ecma: 2020 },
        mangle: { toplevel: false, eval: false },
        format: { comments: false, beautify, ecma: 2020 },
        ecma: 2020,
    });

    if (minResult.error) throw minResult.error;
    out = minResult.code;
    if (!out.endsWith("\n")) out += "\n";

    // ── Post-minify sanity check ─────────────────────────────────
    try {
        // eslint-disable-next-line no-new-func
        new Function(out);
    } catch (err) {
        console.error("❌ Minified output failed to parse:", err.message);
        const dir = path.dirname(DEBUG_OUT);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(DEBUG_OUT, out, "utf8");
        console.error(`   Wrote ${path.relative(ROOT, DEBUG_OUT)}`);
        throw err;
    }

    // ── Prepend the userscript header AFTER minification ─────────
    // The header must be byte-for-byte intact for Tampermonkey to
    // accept the file, so it never touches Terser.
    const finalOutput = header(manifest.version) + "\n" + out;

    // ── Write ────────────────────────────────────────────────────
    const outDir = path.dirname(OUT);
    if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(OUT, finalOutput, "utf8");

    const sizeKB = (finalOutput.length / 1024).toFixed(1);
    console.log(`✅ Built ${path.relative(ROOT, OUT)} (${sizeKB} KB)`);
    console.log(`   Core:     ${manifest.core.length} files`);
    console.log(`   Adapters: ${manifest.adapters.length} files`);
    console.log(`   Features: ${manifest.features.length} files`);
    console.log(`   Modules:  ${manifest.modules.length} files`);
    console.log(`   UI:       ${manifest.ui.length} files`);
    console.log(`   Main:     ${manifest.main.length} files`);
}

build().catch(err => {
    console.error("❌ Build failed:", err);
    process.exit(1);
});