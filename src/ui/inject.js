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
    injectCSS('seed-all', CSS.raw);
}