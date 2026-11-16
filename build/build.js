// build/build.js
"use strict";

const fs = require("fs");
const path = require("path");
const { buildSync } = require("esbuild");
const { minify } = require("terser");
const header = require("./header");
const cssBundle = require("./css-bundle");
const pkg = require("../package.json");

const ROOT = path.resolve(__dirname, "..");
const ENTRY = path.join(ROOT, "build", "entry.ts");
const OUT = path.join(ROOT, "dist", "the-seed.user.js");
const DEBUG_OUT = path.join(ROOT, "dist", "_the-seed.debug.js");

const DEBUG = process.env.SEED_DEBUG === "1";

function assertCSSIntegrity() {
    const dirs = [
        path.join(ROOT, "core", "ui"),
        path.join(ROOT, "packages"),
    ];
    for (const dir of dirs) {
        if (!fs.existsSync(dir)) continue;
        for (const rel of walkCSS(dir)) {
            const content = fs.readFileSync(path.join(dir, rel), "utf8");
            const open = (content.match(/\{/g) || []).length;
            const close = (content.match(/\}/g) || []).length;
            if (open !== close) {
                throw new Error(`CSS brace mismatch in ${path.join(dir, rel)}: ${open} open, ${close} close`);
            }
        }
    }
}

function walkCSS(dir, prefix = "") {
    const out = [];
    for (const name of fs.readdirSync(dir)) {
        const abs = path.join(dir, name);
        const rel = prefix ? `${prefix}/${name}` : name;
        if (fs.statSync(abs).isDirectory()) out.push(...walkCSS(abs, rel));
        else if (name.endsWith(".css")) out.push(rel);
    }
    return out;
}

async function build() {
    assertCSSIntegrity();

    console.log("   Running esbuild…");
    const result = buildSync({
        entryPoints: [ENTRY],
        bundle: true,
        format: "iife",
        target: "es2020",
        platform: "browser",
        write: false,
        // Inline sourcemap only in debug builds — keeps the release clean.
        sourcemap: DEBUG ? "inline" : false,
        logLevel: "warning",
        loader: { ".ts": "ts" },
    });

    let body = result.outputFiles[0].text;

    // ── Syntax check on the esbuild output ONLY, before we prepend
    //    the bootstrap. Errors point to where esbuild produced them.
    try {
        new Function(body);
    } catch (err) {
        fs.mkdirSync(path.dirname(DEBUG_OUT), { recursive: true });
        fs.writeFileSync(DEBUG_OUT, body, "utf8");
        console.error(`❌ Bundle has a syntax error: ${err.message}`);
        console.error(`   Wrote ${path.relative(ROOT, DEBUG_OUT)}`);
        throw err;
    }

    // ── Bootstrap: version + CSS string + debug flag ─────────────
    const { raw: cssRaw } = cssBundle.bundleCSS();
    const bootstrap =
        `window.__SEED_CORE__ = window.__SEED_CORE__ || {};\n` +
        `window.__SEED_CORE__.VERSION = ${JSON.stringify(pkg.version)};\n` +
        `window.__SEED_CORE__.__CSS_RAW = ${JSON.stringify(cssRaw)};\n` +
        (DEBUG ? `window.__SEED_DEBUG__ = true;\n` : "");
    body = bootstrap + body;

    // ── Minify ──────────────────────────────────────────────────
    console.log(`   Running terser${DEBUG ? " (debug)" : ""}…`);
    const minResult = await minify(body, {
        compress: { passes: 2, drop_debugger: true, ecma: 2020 },
        mangle: { toplevel: false, eval: false },
        format: { comments: false, beautify: DEBUG, ecma: 2020 },
        ecma: 2020,
        // Preserve the inline map through terser so debug builds map back.
        sourceMap: DEBUG ? { content: "inline", url: "inline" } : false,
    });
    if (minResult.error) throw minResult.error;
    body = minResult.code;
    if (!body.endsWith("\n")) body += "\n";

    // ── Prepend userscript header ───────────────────────────────
    const finalOutput = header(pkg.version) + "\n" + body;

    fs.mkdirSync(path.dirname(OUT), { recursive: true });
    fs.writeFileSync(OUT, finalOutput, "utf8");

    const sizeKB = (finalOutput.length / 1024).toFixed(1);
    console.log(`✅ Built ${path.relative(ROOT, OUT)} (${sizeKB} KB)`);
}

build().catch((err) => {
    console.error("❌ Build failed:", err);
    process.exit(1);
});