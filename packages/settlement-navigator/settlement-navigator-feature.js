// packages/settlement-navigator/settlement-navigator-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MODULE_ID = "settlementNavigator";
    const REFRESH_TTL_MS = 30 * 60 * 1000;

    /**
     * Settlement Navigator — single-adapter feature.
     *
     * Caches the player's village list (fetched from `info_player`),
     * sorts it (custom settlementOrder first, alphabetical fallback),
     * and drives the prev/next navigation bar.
     */
    function createSettlementNavigatorFeature({ adapter, storage, modules, fetchWithTimeout }) {
        let currentList = null;
        let fetching = false;
        let onVisibilityChange = null;
        let onPageShow = null;
        let started = false;

        // ── Display name (alias-aware) ─────────────────────────────
        function getDisplayName(vid, realName) {
            if (window.__SEED_LocalAliases) {
                return window.__SEED_LocalAliases.resolveOrReal(vid, realName);
            }
            return realName || vid;
        }

        // ── Village list cache ────────────────────────────────────
        function getVillageList() {
            if (Array.isArray(currentList)) return currentList;
            const raw = modules.getModuleData(MODULE_ID, "villages", null);
            currentList = Array.isArray(raw) ? raw : [];
            if (raw !== null && !Array.isArray(raw)) {
                // self-heal corrupted cache
                modules.setModuleData(MODULE_ID, "villages", []);
            }
            return currentList;
        }

        function saveVillageList(list) {
            currentList = Array.isArray(list) ? list : [];
            modules.setModuleData(MODULE_ID, "villages", currentList);
            modules.setModuleData(MODULE_ID, "fetchTs", Date.now());
        }

        function needsRefresh() {
            const list = getVillageList();
            if (!list.length) return true;

            const ts = modules.getModuleData(MODULE_ID, "fetchTs", 0);
            if (Date.now() - ts > REFRESH_TTL_MS) return true;

            const vid = adapter.getCurrentVid();
            if (vid && !list.some((v) => v.vid === vid)) return true;

            return false;
        }

        // ── Ordering ──────────────────────────────────────────────
        function getOrderedList() {
            const list = getVillageList();

            let order = storage.get("settlementOrder", []);
            if (typeof order === "string") {
                try { order = JSON.parse(order); } catch { order = []; }
            }

            const byName = (a, b) => {
                const na = getDisplayName(a.vid, a.name) || "";
                const nb = getDisplayName(b.vid, b.name) || "";
                return na.localeCompare(nb);
            };

            if (!Array.isArray(order) || order.length === 0) {
                return [...list].sort(byName);
            }

            const posMap = new Map();
            order.forEach((vid, i) => posMap.set(String(vid), i));

            return [...list].sort((a, b) => {
                const pa = posMap.has(String(a.vid)) ? posMap.get(String(a.vid)) : 99999;
                const pb = posMap.has(String(b.vid)) ? posMap.get(String(b.vid)) : 99999;
                if (pa !== pb) return pa - pb;
                return byName(a, b);
            });
        }

        // ── Discovery ─────────────────────────────────────────────
        async function discoverVillages() {
            if (fetching) return;
            const vid = adapter.getCurrentVid();
            if (!vid) return;

            fetching = true;
            try {
                const res = await fetchWithTimeout(
                    adapter.playerInfoUrl(vid),
                    { credentials: "include" },
                    15000,
                );
                if (!res.ok) throw new Error("HTTP " + res.status);

                const html = await res.text();
                const villages = adapter.parsePlayerVillagesFromHtml(html);
                if (villages.length) saveVillageList(villages);
            } catch (err) {
                Core.SEED.warn("[SettlementNav] discovery failed:", err);
            } finally {
                fetching = false;
            }
        }

        // ── Render ────────────────────────────────────────────────
        function renderNavBar() {
            const vid = adapter.getCurrentVid();
            if (!vid) return;

            const ordered = getOrderedList();
            if (!ordered.length) return;

            const idx = ordered.findIndex((v) => v.vid === vid);
            if (idx === -1) return;

            const suffix = adapter.getPageParamsSuffix();
            const total = ordered.length;

            const prev = ordered[(idx - 1 + total) % total];
            const next = ordered[(idx + 1) % total];

            const prevHref = `?village=${prev.vid}${suffix}`;
            const nextHref = `?village=${next.vid}${suffix}`;
            const prevName = getDisplayName(prev.vid, prev.name);
            const nextName = getDisplayName(next.vid, next.name);

            adapter.patchGameArrows(prevHref, nextHref);
            adapter.mountNavBar({
                prevHref, prevName,
                nextHref, nextName,
                position: idx + 1,
                total,
            });
        }

        // ── Lifecycle hooks ───────────────────────────────────────
        function wireLifecycle() {
            if (started) return;
            started = true;

            onVisibilityChange = () => {
                if (!document.hidden) setTimeout(renderNavBar, 150);
            };
            onPageShow = (e) => {
                if (e.persisted) renderNavBar();
            };

            document.addEventListener("visibilitychange", onVisibilityChange);
            window.addEventListener("pageshow", onPageShow);
        }

        function unwireLifecycle() {
            if (onVisibilityChange) {
                document.removeEventListener("visibilitychange", onVisibilityChange);
                onVisibilityChange = null;
            }
            if (onPageShow) {
                window.removeEventListener("pageshow", onPageShow);
                onPageShow = null;
            }
            started = false;
        }

        // ── Tick ──────────────────────────────────────────────────
        async function tick(ctx) {
            wireLifecycle();

            if (needsRefresh()) {
                await discoverVillages();
            }

            renderNavBar();
        }

        // ── Destroy ───────────────────────────────────────────────
        function destroy() {
            unwireLifecycle();
            adapter.cleanup();
            currentList = null;
            fetching = false;
        }

        // ── Public ────────────────────────────────────────────────
        return { tick, destroy, refresh: renderNavBar };
    }

    Core.Features = Core.Features || {};
    Core.Features.createSettlementNavigatorFeature = createSettlementNavigatorFeature;
})();