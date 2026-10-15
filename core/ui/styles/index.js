// src/ui/styles/index.js
"use strict";

/**
 * CSS bundle shim.
 * ────────────────
 * Consumes the CSS payload emitted by build/css-bundle.js
 * (injected into the outer IIFE right after manifest.bootstrap as
 * window.__SEED_CSS_RAW__ and window.__SEED_CSS_ADAPTERS__).
 *
 * Declares the single `const CSS` for the whole bundle. Every other
 * file (css/index.js, tower.css.js, bob.css.js, presets.css.js,
 * adapters) mutates this object — none of them re-declare it.
 */

const CSS = {};

CSS.raw = (typeof window !== "undefined" && window.__SEED_CSS_RAW__) || "";

CSS.adapters =
    (typeof window !== "undefined" && window.__SEED_CSS_ADAPTERS__) || {};

// Convenience aliases for adapters that still inject their own styles.
CSS.attackPlanner = CSS.adapters.attackPlanner || "";
CSS.silentSpy = CSS.adapters.silentSpy || "";
CSS.battleMode = CSS.adapters.battleMode || "";
CSS.fullArmyCalc = CSS.adapters.fullArmyCalc || "";
CSS.autoRename = CSS.adapters.autoRename || "";

// Clean up the window globals — they were just a transport.
try {
    delete window.__SEED_CSS_RAW__;
    delete window.__SEED_CSS_ADAPTERS__;
} catch { /* ignore */ }