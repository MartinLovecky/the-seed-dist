/* core/ui/inject.js */
"use strict";

/** Inject a CSS block exactly once. */
function injectCSS(id, text) {
    if (document.getElementById(id)) return;
    const s = document.createElement('style');
    s.id = id;
    s.textContent = text;
    document.head.appendChild(s);
}

function injectAllCSS() {
    // The CSS blob is written by build/css-bundle.js into
    // window.__SEED_CSS_RAW__ before any group runs. Read it
    // directly here — the old `CSS.raw` shim has been removed.
    const raw = (typeof window !== "undefined" && window.__SEED_CSS_RAW__) || "";

    // One-shot transport: drop the globals once we've consumed them.
    try {
        delete window.__SEED_CSS_RAW__;
        delete window.__SEED_CSS_ADAPTERS__;
    } catch { /* ignore */ }

    injectCSS('seed-all', raw);
}