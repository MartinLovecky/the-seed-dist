// packages/forum-village-fix/forum-village-fix-features.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    /**
     * Forum Village Fix — single-adapter feature.
     *
     * On any forum page, rewrites `village=&…` links to embed the current
     * village ID. Remembers the last known village ID in Storage so it can
     * still work on forum pages where the game doesn't expose one directly.
     */
    function createForumVillageFixFeature({ adapter, storage }) {
        let currentVid = null;

        // ── Village ID resolution ──────────────────────────────────
        function resolveVillageId() {
            if (currentVid) return currentVid;

            const detected = adapter.detectCurrentVillageId();
            if (detected) {
                currentVid = detected;
                storage.set("lastVillageId", detected);
                return currentVid;
            }

            const stored = storage.get("lastVillageId", null);
            if (stored) {
                currentVid = stored;
                return currentVid;
            }

            return null;
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            const onForum = /(?:s=forum_|m=forum)/.test(ctx.search || location.search);

            if (!onForum) {
                // Left the forum: tear the observer down but keep currentVid
                // cached so we don't have to redetect when we come back.
                adapter.stopObserver();
                return;
            }

            const vid = resolveVillageId();
            if (!vid) return; // no village known yet — router will re-tick

            adapter.fixAll(vid);
            adapter.startObserver(resolveVillageId);
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            adapter.cleanup();
            currentVid = null;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createForumVillageFixFeature = createForumVillageFixFeature;
})();