// core/src/seed.ts
export { };

import type { SeedLogger } from "./types";

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const SEED: SeedLogger = {
        version: Core.VERSION ?? "",
        name: "The Seed",
        killSwitchKey: "SEED_DISABLE",
        prefix: "SEED:",
        log() { /* no-op */ },
        warn(...args: unknown[]): void {
            console.warn("[SEED]", ...args);
        },
        error(...args: unknown[]): void {
            console.error("[SEED]", ...args);
        },
        async fetchWithTimeout(
            url: string,
            opts: RequestInit = {},
            timeoutMs = 5000,
        ): Promise<Response> {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), timeoutMs);
            try {
                return await fetch(url, { ...opts, signal: controller.signal });
            } finally {
                clearTimeout(timer);
            }
        },
    };

    window.KES = window.KES || {};
    if (typeof window.KES.log !== "function") {
        window.KES.log = (...args: unknown[]) => console.log("[SEED]", ...args);
    }

    Core.SEED = SEED;
})();