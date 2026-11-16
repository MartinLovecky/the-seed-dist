// core/ui/inject.ts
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

    function ensureEl(): HTMLStyleElement {
        let el = getEl();
        if (!el) {
            el = document.createElement("style");
            el.id = STYLE_ID;
            (document.head || document.documentElement).appendChild(el);
        }
        return el;
    }

    const CSS: CSSApi = {
        raw: getRaw,

        ensure(): void {
            const text = getRaw();
            if (!text) return;
            const el = ensureEl();
            if (el.textContent !== text) el.textContent = text;
        },

        remove(): void {
            getEl()?.remove();
        },

        reload(): void {
            this.remove();
            this.ensure();
        },

        /**
         * Override the stylesheet contents in place. Note: this bypasses
         * `__CSS_RAW__`; the next `reload()` restores the bundled value.
         */
        set(text: string): void {
            ensureEl().textContent = text;
        },

        isInjected(): boolean {
            return getEl() !== null;
        },
    };

    Core.CSS = CSS;
})();