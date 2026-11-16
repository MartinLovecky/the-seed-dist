// core/src/seed.ts
export { };

import type { SeedLogger } from "./types";

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    // Debug is on when the build was made with SEED_DEBUG=1, or when
    // the user toggles it at runtime via `window.__SEED_DEBUG__ = true`.
    const DEBUG: boolean =
        (window as unknown as { __SEED_DEBUG__?: boolean }).__SEED_DEBUG__ === true;

    const SEED: SeedLogger = {
        get version(): string {
            return Core.VERSION ?? "";
        },
        name: "The Seed",
        killSwitchKey: "SEED_DISABLE",
        prefix: "SEED:",

        log(...args: unknown[]): void {
            if (DEBUG) console.log("[SEED]", ...args);
        },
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

    // Legacy alias for scripts that expect window.KES.log.
    window.KES = window.KES || {};
    if (typeof window.KES.log !== "function") {
        window.KES.log = (...args: unknown[]) => console.log("[SEED]", ...args);
    }

    Core.SEED = SEED;
})();