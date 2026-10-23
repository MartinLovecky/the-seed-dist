// core/router.js
"use strict";

const Router = (() => {
    let observer = null;
    let lastKey = "";
    let _scheduledRun = false;

    function ctxKey(ctx) {
        return `${ctx.s || ""}|${ctx.m || ""}|${ctx.inta || ""}|${ctx.id || ""}`;
    }

    function isOurOwnMutation(mutations) {
        for (const m of mutations) {
            const nodes = [
                m.target,
                ...(m.addedNodes || []),
                ...(m.removedNodes || []),
            ];
            for (const node of nodes) {
                if (!node || node.nodeType !== 1) continue;
                const el = /** @type {HTMLElement} */ (node);
                const id = el.id || "";
                const cls = el.className || "";
                if (
                    id.startsWith("kes_") ||
                    id.startsWith("kes-") ||
                    id.startsWith("seed_") ||
                    id.startsWith("seed-") ||
                    String(cls).includes("kes-") ||
                    String(cls).includes("seed-")
                )
                    return true;
                if (el.closest?.("#kes-root, #seed-root, .kes-ui, .seed-ui"))
                    return true;
            }
        }
        return false;
    }

    function scheduleRun() {
        if (!_scheduledRun) {
            _scheduledRun = true;
            requestAnimationFrame(() => {
                _scheduledRun = false;
                Modules.runAll(buildContext());
            });
        }
    }

    function handleChange(mutations) {
        if (mutations && isOurOwnMutation(mutations)) return;

        const ctx = buildContext();
        const key = ctxKey(ctx);
        if (key !== lastKey) {
            lastKey = key;
            scheduleRun();
        }
    }

    return {
        start() {
            if (observer) return;
            lastKey = ctxKey(buildContext());

            const target =
                document.getElementById("content_value") || document.body;
            observer = new MutationObserver((mutations) => handleChange(mutations));
            observer.observe(target, { childList: true, subtree: true });
        },

        stop() {
            if (observer) {
                observer.disconnect();
                observer = null;
            }
        }
    };
})();