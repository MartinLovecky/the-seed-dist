// core/router.ts
export { };

import type { ModulesApi } from "./src/modules";
import type { RouterApi } from "./src/types";
import { buildContext, type RouterContext } from "./src/context";

interface RouterInternal extends RouterApi {
    _debugLastKey(): string;
}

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

    function ctxKey(ctx: RouterContext): string {
        return `${ctx.s || ""}|${ctx.m || ""}|${ctx.inta || ""}|${ctx.id || ""}`;
    }

    function isOurOwnMutation(mutations: MutationRecord[]): boolean {
        for (const m of mutations) {
            const nodes: Node[] = [
                m.target,
                ...Array.from(m.addedNodes ?? []),
                ...Array.from(m.removedNodes ?? []),
            ];
            for (const node of nodes) {
                if (!node || node.nodeType !== 1) continue;
                const el = node as HTMLElement;
                const id = el.id || "";
                const cls = el.className || "";
                if (
                    id.startsWith("kes_") ||
                    id.startsWith("kes-") ||
                    id.startsWith("seed_") ||
                    id.startsWith("seed-") ||
                    String(cls).includes("kes-") ||
                    String(cls).includes("seed-")
                ) {
                    return true;
                }
                if (el.closest?.("#kes-root, #seed-root, .kes-ui, .seed-ui")) {
                    return true;
                }
            }
        }
        return false;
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

        const ctx = buildContext();
        const key = ctxKey(ctx);
        if (key !== lastKey) {
            lastKey = key;
            scheduleRun();
        }
    }

    const Router: RouterInternal = {
        start(): void {
            if (observer) return;
            lastKey = ctxKey(buildContext());

            const target =
                document.getElementById("content_value") || document.body;
            observer = new MutationObserver((mutations) => handleChange(mutations));
            observer.observe(target, { childList: true, subtree: true });
        },

        stop(): void {
            if (observer) {
                observer.disconnect();
                observer = null;
            }
        },

        _debugLastKey(): string {
            return lastKey;
        },
    };

    Core.Router = Router;
})();