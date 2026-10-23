// core/boot.js
"use strict";

async function boot() {
    injectAllCSS();
    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i);
            if (!k) continue;
            if (k.endsWith(":marketPresets.data") || k === "SEED:marketPresets.data") {
                localStorage.removeItem(k);
            }
        }
    } catch { }

    UI.mount();
    Tower.mount();
    Modules.initAll();
    Modules.runAll(buildContext());
    Router.start();

    if (SyncService.isConfigured()) {
        SyncScheduler.start();
        SyncService.pullNow().catch(err => SEED.warn('Auto-pull failed:', err.message));
    }

    SEED.log("Booted successfully");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
} else {
    boot();
}