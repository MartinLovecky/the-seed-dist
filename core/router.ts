// core/router.ts
export { };

import type { RouterApi, ModulesApi } from "./src/types";
import { buildContext, ctxKey, type RouterContext } from "./src/context";

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const Modules: ModulesApi | undefined = Core.Modules;

    if (!Modules) {
        console.error("[Router] Modules not loaded — aborting");
        return;
    }

    let observer: MutationObserver | null = null;
    let lastKey = "";
    let _scheduledRun = false;

    const OWN_SELECTOR = "#kes-root, #seed-root, .kes-ui, .seed-ui";

    function isOurNode(node: Node | null): boolean {
        if (!node) return false;
        const el = node.nodeType === 1 ? (node as Element) : node.parentElement;
        if (!el) return false;

        const id = el.id || "";
        const cls = el.getAttribute("class") || "";   // works for SVG too
        if (
            id.startsWith("kes_") || id.startsWith("kes-") ||
            id.startsWith("seed_") || id.startsWith("seed-") ||
            cls.includes("kes-") || cls.includes("seed-")
        ) return true;

        return !!el.closest(OWN_SELECTOR);
    }

    /** True only if EVERY record in the batch came from our own UI. */
    function isOurOwnMutation(mutations: MutationRecord[]): boolean {
        return mutations.every((m) => {
            if (isOurNode(m.target)) return true;   // change happened inside our UI
            const changed = [...m.addedNodes, ...m.removedNodes];
            return changed.length > 0 && changed.every(isOurNode);
        });
    }

    function scheduleRun(): void {
        if (!_scheduledRun) {
            _scheduledRun = true;
            requestAnimationFrame(() => {
                _scheduledRun = false;
                Modules!.runAll(buildContext());
            });
        }
    }

    function handleChange(mutations: MutationRecord[]): void {
        if (mutations && isOurOwnMutation(mutations)) return;

        const ctx: RouterContext = buildContext();
        const key = ctxKey(ctx);
        if (key !== lastKey) {
            lastKey = key;
            scheduleRun();
        }
    }

    const Router: RouterApi = {
        start(): void {
            if (observer) return;
            lastKey = ctxKey(buildContext());

            observer = new MutationObserver((mutations) => handleChange(mutations));
            observer.observe(document.body, { childList: true, subtree: true });
        },

        stop(): void {
            if (observer) {
                observer.disconnect();
                observer = null;
            }
        },
    };

    Core.Router = Router;
})();