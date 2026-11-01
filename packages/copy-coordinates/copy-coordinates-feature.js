// packages/copy-coordinates/copy-coordinates-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "coordCopy";
    const FLUSH_DEBOUNCE_MS = 250;
    const ENABLE_CHECK_MS = 2000;

    /**
     * Copy Coordinates — single-adapter feature.
     *
     * Watches the DOM for text nodes containing coordinates, injects a
     * small copy icon after each, and handles clicks via delegation.
     */
    function createCoordCopyFeature({ adapter, modules }) {
        let started = false;
        let observer = null;
        let flushTimer = null;
        let enableCheckTimer = null;
        let detachClick = null;

        const done = new WeakSet();
        const pending = new Set();

        const ctx = {
            done,
            isSkipped: adapter.isSkipped,
        };

        // ── Click handler ──────────────────────────────────────────
        async function onIconClick(coord) {
            return adapter.copyToClipboard(coord);
        }

        // ── Pending flush ──────────────────────────────────────────
        function flush() {
            flushTimer = null;

            if (!modules.isEnabled(MOD_ID)) {
                stop();
                return;
            }

            for (const node of pending) {
                if (!node.isConnected) continue;
                if (node.nodeType === 3) {
                    adapter.handleTextNode(node, ctx);
                } else if (node.nodeType === 1) {
                    adapter.scanSubtree(node, ctx);
                }
            }
            pending.clear();
        }

        function scheduleFlush() {
            if (flushTimer) clearTimeout(flushTimer);
            flushTimer = setTimeout(flush, FLUSH_DEBOUNCE_MS);
        }

        // ── Mutation observer ──────────────────────────────────────
        function handleMutations(mutations) {
            for (const m of mutations) {
                for (const n of m.addedNodes) {
                    if (n.nodeType === 3) {
                        if (!done.has(n)) pending.add(n);
                    } else if (n.nodeType === 1) {
                        if (!n.classList?.contains(adapter.CLS)) {
                            pending.add(n);
                        }
                    }
                }
            }
            if (pending.size) scheduleFlush();
        }

        // ── Start ──────────────────────────────────────────────────
        function start() {
            if (started) return;
            started = true;

            adapter.ensureStyles();
            detachClick = adapter.attachClickHandler(onIconClick);

            // Initial scan
            adapter.scanSubtree(document.body, ctx);

            // Watch for new content
            observer = new MutationObserver(handleMutations);
            observer.observe(document.body, { childList: true, subtree: true });

            // The Seed stops calling run() once the module is off, so
            // we poll the registry to know when to tear down.
            enableCheckTimer = setInterval(() => {
                if (!modules.isEnabled(MOD_ID)) stop();
            }, ENABLE_CHECK_MS);
        }

        // ── Stop ───────────────────────────────────────────────────
        function stop() {
            observer?.disconnect();
            observer = null;

            if (flushTimer) {
                clearTimeout(flushTimer);
                flushTimer = null;
            }
            if (enableCheckTimer) {
                clearInterval(enableCheckTimer);
                enableCheckTimer = null;
            }

            if (detachClick) {
                try { detachClick(); } catch { }
                detachClick = null;
            }

            pending.clear();
            adapter.removeAllIcons();
            started = false;
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctxPage) {
            // The module skips the map page entirely
            if (started || ctxPage.s === "map") return;
            start();
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            stop();
            adapter.cleanup();
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createCoordCopyFeature = createCoordCopyFeature;
})();