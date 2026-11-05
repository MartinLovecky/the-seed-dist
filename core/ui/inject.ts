// core/ui/inject.ts — after this change
import type { CSSApi } from "../src/types";

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const STYLE_ID = "seed-all";

    function getRaw(): string {
        return Core.__CSS_RAW ?? "";
    }

    function getEl(): HTMLStyleElement | null {
        return document.getElementById(STYLE_ID) as HTMLStyleElement | null;
    }

    const CSS: CSSApi = {
        raw: getRaw,

        ensure(): void {
            const text = getRaw();
            if (!text) return;
            let el = getEl();
            if (!el) {
                el = document.createElement("style");
                el.id = STYLE_ID;
                (document.head || document.documentElement).appendChild(el);
            }
            if (el.textContent !== text) el.textContent = text;
        },

        remove(): void {
            getEl()?.remove();
        },

        reload(): void {
            this.remove();
            this.ensure();
        },

        set(text: string): void {
            let el = getEl();
            if (!el) {
                el = document.createElement("style");
                el.id = STYLE_ID;
                (document.head || document.documentElement).appendChild(el);
            }
            el.textContent = text;
        },

        isInjected(): boolean {
            return getEl() !== null;
        },
    };

    Core.CSS = CSS;
})();