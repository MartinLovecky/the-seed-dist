// packages/quick-notes/quick-notes-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    /**
     * Quick Notes — two-adapter feature.
     *
     * - info_village: villageAdapter renders the note box
     * - map:           mapAdapter renders note chips
     *
     * Storage keys:
     *   seed_note_village_<vid>  — per-village note
     *   seed_note_player_<pid>   — per-player note (shared across all their villages)
     */
    function createQuickNotesFeature({ villageAdapter, mapAdapter, storage }) {
        let unmountVillage = null;
        let unmountMap = null;

        // ── Storage helpers ────────────────────────────────────────
        const vKey = (vid) => `seed_note_village_${vid}`;
        const pKey = (pid) => `seed_note_player_${pid}`;

        const getVillageNote = (vid) => storage.get(vKey(vid), "") || "";
        const getPlayerNote = (pid) => storage.get(pKey(pid), "") || "";

        function saveVillageNote(vid, val) {
            if (val) storage.set(vKey(vid), val);
            else storage.del(vKey(vid));
        }

        function savePlayerNote(pid, val) {
            if (val) storage.set(pKey(pid), val);
            else storage.del(pKey(pid));
        }

        // ── Teardown helpers ───────────────────────────────────────
        function teardownVillage() {
            if (unmountVillage) {
                try { unmountVillage(); } catch { }
                unmountVillage = null;
            }
        }

        function teardownMap() {
            if (unmountMap) {
                try { unmountMap(); } catch { }
                unmountMap = null;
            }
        }

        // ── Page handlers ──────────────────────────────────────────
        function runVillage() {
            const ctx = villageAdapter.extractContext();
            if (!ctx) return; // DOM not ready — router will re-tick

            // Already mounted? skip
            if (unmountVillage) return;

            unmountVillage = villageAdapter.mount(ctx, {
                villageNote: getVillageNote(ctx.villageId),
                playerNote: ctx.playerId ? getPlayerNote(ctx.playerId) : "",
                onSaveVillage: saveVillageNote,
                onSavePlayer: savePlayerNote,
            });
        }

        function runMap() {
            // Map tiles are re-rendered by the game; safest to remount
            // on every tick.
            teardownMap();
            unmountMap = mapAdapter.mount(getVillageNote);
        }

        // ── Public API ─────────────────────────────────────────────
        function tick(ctx) {
            // Tear down whatever was mounted for a *different* page.
            if (ctx.s !== "info_village") teardownVillage();
            if (ctx.s !== "map") teardownMap();

            if (ctx.s === "info_village") return runVillage();
            if (ctx.s === "map") return runMap();
        }

        function destroy() {
            teardownVillage();
            teardownMap();
            villageAdapter.cleanup();
            mapAdapter.cleanup();
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createQuickNotesFeature = createQuickNotesFeature;
})();