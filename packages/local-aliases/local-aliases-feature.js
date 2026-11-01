// packages/local-aliases/local-aliases-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "localAliases";
    const ALIASES_KEY = "localAliases.aliases";
    const COORD_VID_KEY = "coordVid";
    const COORD_FETCHED_KEY = "coordFetched";
    const ORDER_KEY = "settlementOrder";

    const APPLY_DEBOUNCE_MS = 80;
    const CACHE_TTL_MS = 1000;
    const COORD_FETCH_TTL_MS = 10 * 60 * 1000;

    /**
     * Local Aliases — single-adapter feature.
     *
     * Owns:
     *   • the alias map (vid → custom name)
     *   • the coord→vid cache
     *   • the settlement order
     *   • the DOM observer and apply scheduling
     *   • the settings panel toggle
     *
     * Publishes window.__SEED_LocalAliases for cross-module use.
     */
    function createLocalAliasesFeature({ adapter, storage, modules }) {
        // ── State ──────────────────────────────────────────────────
        let started = false;
        let destroyed = false;
        let panelOpen = false;

        // Alias map cache
        let aliasCache = null;
        let aliasCacheStamp = 0;

        // Coord fetch dedup
        let coordFetchInFlight = false;
        let coordFetched = false;

        // Observer
        let observer = null;
        let observing = false;
        let applying = false;
        let pendingApplyTimer = null;
        let suppressNextApply = false;

        // Panel
        let panelHandles = null;

        // Bound lifecycle handlers
        let onVisibilityChange = null;
        let onPageShow = null;

        // ── Alias map: read/write ──────────────────────────────────
        function loadAliases() {
            const now = Date.now();
            if (aliasCache && now - aliasCacheStamp < CACHE_TTL_MS) {
                return aliasCache;
            }
            const raw = storage.get(ALIASES_KEY, {});
            aliasCache =
                raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
            aliasCacheStamp = now;
            return aliasCache;
        }

        function saveAliases(map) {
            aliasCache = map;
            aliasCacheStamp = Date.now();
            storage.set(ALIASES_KEY, map);
        }

        function invalidateAliasCache() {
            aliasCache = null;
            aliasCacheStamp = 0;
        }

        function getAlias(vid) {
            return loadAliases()[String(vid)] || null;
        }

        function setAlias(vid, name) {
            const map = loadAliases();
            const v = String(vid);
            if (!name) delete map[v];
            else map[v] = name;
            saveAliases(map);
            invalidateAliasCache();
            scheduleApply(50);
            // Notify dependent modules
            window.__SEED_SettlementNavigator?.refresh?.();
        }

        function removeAlias(vid) {
            setAlias(vid, null);
        }

        // ── Coord map: read/write ──────────────────────────────────
        function loadCoordVidMap() {
            return modules.getModuleData(MOD_ID, COORD_VID_KEY, {}) || {};
        }

        function saveCoordVidMap(map) {
            modules.setModuleData(MOD_ID, COORD_VID_KEY, map);
        }

        function mergeCoords(entries) {
            if (!entries.length) return false;
            const map = loadCoordVidMap();
            let changed = false;
            for (const { coord, vid } of entries) {
                if (map[coord] !== vid) {
                    map[coord] = vid;
                    changed = true;
                }
            }
            if (changed) saveCoordVidMap(map);
            return changed;
        }

        function cacheCurrentVillageCoords() {
            const entry = adapter.scrapeCurrentVillageCoords();
            if (entry) mergeCoords([entry]);
        }

        function cacheVisibleCoords() {
            mergeCoords(adapter.scrapeVisibleCoords());
        }

        function bootstrapFromOverview() {
            mergeCoords(adapter.scrapeCoordsFromOverview());
        }

        function autoFetchCoordMap() {
            if (coordFetched || coordFetchInFlight) return;
            coordFetched = true;

            const existingMap = loadCoordVidMap();
            const aliasCount = Object.keys(loadAliases()).length;

            if (Object.keys(existingMap).length >= aliasCount && aliasCount > 0) {
                return;
            }

            const lastFetch = parseInt(
                modules.getModuleData(MOD_ID, COORD_FETCHED_KEY, "0"),
                10,
            );
            if (Date.now() - lastFetch < COORD_FETCH_TTL_MS) return;

            const vid = adapter.getCurrentVid();
            if (!vid) return;

            coordFetchInFlight = true;
            fetch(`/?village=${vid}&s=overview_villages&m=2`, {
                credentials: "same-origin",
            })
                .then((r) => r.text())
                .then((html) => {
                    if (destroyed) return;
                    const entries = adapter.scrapeCoordsFromHtml(html);
                    mergeCoords(entries);
                    modules.setModuleData(
                        MOD_ID,
                        COORD_FETCHED_KEY,
                        String(Date.now()),
                    );
                })
                .catch(() => { /* ignore */ })
                .finally(() => { coordFetchInFlight = false; });
        }

        // ── Settlement order ───────────────────────────────────────
        function loadOrder() {
            let raw = storage.get(ORDER_KEY, []);
            while (typeof raw === "string") {
                try {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed)) {
                        storage.set(ORDER_KEY, parsed);
                        raw = parsed;
                    } else {
                        raw = [];
                        break;
                    }
                } catch {
                    raw = [];
                    break;
                }
            }
            return Array.isArray(raw) ? raw : [];
        }

        function saveOrder(arr) {
            storage.set(ORDER_KEY, arr);
        }

        // ── Apply aliases to DOM ───────────────────────────────────
        function applyAll() {
            if (destroyed) return;
            const map = loadAliases();
            if (!Object.keys(map).length) return;

            const coordVidMap = loadCoordVidMap();
            const currentVid = adapter.getCurrentVid();
            adapter.applyAliases(map, coordVidMap, currentVid);
        }

        function scheduleApply(delay = APPLY_DEBOUNCE_MS) {
            if (destroyed) return;
            if (pendingApplyTimer) return;
            pendingApplyTimer = setTimeout(() => {
                pendingApplyTimer = null;
                if (destroyed) return;
                applying = true;
                applyAll();

                // Handle settlement reorder path
                const mode = new URLSearchParams(location.search).get("m") || "0";
                if (
                    mode === "2" &&
                    location.search.includes("s=overview_villages")
                ) {
                    const table = adapter.findSettlementTable();
                    if (table) {
                        adapter.disableGameSorting(table);
                        if (!suppressNextApply) {
                            adapter.applyOrder(table, loadOrder());
                        }
                        adapter.injectDragHandles(table, {
                            onReorder: (vids) => {
                                saveOrder(vids);
                                suppressNextApply = true;
                            },
                        });
                        adapter.injectSortBar(table, () => {
                            saveOrder([]);
                            location.reload();
                        });
                        suppressNextApply = false;
                    }
                } else {
                    suppressNextApply = false;
                }

                applying = false;
            }, delay);
        }

        // ── Observer ───────────────────────────────────────────────
        function startObserver() {
            if (observing) return;
            observing = true;

            const target =
                document.querySelector(".contentpane") || document.body;

            observer = new MutationObserver((mutations) => {
                if (destroyed || applying || suppressNextApply) return;
                const isOurChange = mutations.some(
                    (m) =>
                        m.type === "attributes" &&
                        m.attributeName === "class" &&
                        m.target.classList?.contains("sa-dragging"),
                );
                if (isOurChange) return;
                scheduleApply();
            });

            observer.observe(target, {
                childList: true,
                subtree: true,
                attributes: true,
                characterData: false,
            });
        }

        function stopObserver() {
            if (observer) {
                observer.disconnect();
                observer = null;
            }
            observing = false;
        }

        // ── Panel ──────────────────────────────────────────────────
        function openPanel() {
            if (!panelHandles) {
                panelHandles = adapter.mountPanel({
                    onClose: () => closePanel(),
                    onSave: (vid, name) => setAlias(vid, name),
                    loadAliases,
                    loadVillageList: () => adapter.scrapeVillageList(),
                    loadPosition: () => ({
                        left: modules.getModuleData(MOD_ID, "panelX", ""),
                        top: modules.getModuleData(MOD_ID, "panelY", ""),
                    }),
                    savePosition: (left, top) => {
                        modules.setModuleData(MOD_ID, "panelX", left);
                        modules.setModuleData(MOD_ID, "panelY", top);
                    },
                });
            }
            if (panelHandles?.panel) {
                panelHandles.panel.style.display = "flex";
            }
            panelOpen = true;
        }

        function closePanel() {
            if (panelHandles?.panel) {
                panelHandles.panel.style.display = "none";
            }
            panelOpen = false;
        }

        function togglePanel() {
            if (panelOpen) closePanel();
            else openPanel();
        }

        // ── Startup / teardown ─────────────────────────────────────
        function startEngine(ctx) {
            if (destroyed) return;

            applyAll();
            startObserver();

            cacheCurrentVillageCoords();
            cacheVisibleCoords();
            bootstrapFromOverview();
            autoFetchCoordMap();

            // Settlement reorder
            if (
                ctx.s === "overview_villages" &&
                (!ctx.m || ctx.m === "2")
            ) {
                const table = adapter.findSettlementTable();
                if (table) {
                    adapter.disableGameSorting(table);
                    const order = loadOrder();
                    if (!order.length) {
                        const current = adapter.collectCurrentOrder(table);
                        if (current.length) saveOrder(current);
                    } else {
                        adapter.applyOrder(table, order);
                    }
                    adapter.injectDragHandles(table, {
                        onReorder: (vids) => {
                            saveOrder(vids);
                            suppressNextApply = true;
                        },
                    });
                    adapter.injectSortBar(table, () => {
                        saveOrder([]);
                        location.reload();
                    });
                }
            }

            // Lifecycle hooks
            onVisibilityChange = () => {
                if (!destroyed && !document.hidden) scheduleApply(100);
            };
            onPageShow = (e) => {
                if (destroyed) return;
                if (e.persisted) {
                    started = false;
                    start(ctx);
                }
            };
            document.addEventListener("visibilitychange", onVisibilityChange);
            window.addEventListener("pageshow", onPageShow);
        }

        function start(ctx) {
            if (started || destroyed) return;
            started = true;
            startEngine(ctx);
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            if (destroyed) return;
            if (!started) {
                start(ctx);
            }

            // Keep the reorder UI in sync with page re-renders
            if (
                ctx.s === "overview_villages" &&
                (!ctx.m || ctx.m === "2")
            ) {
                const table = adapter.findSettlementTable();
                if (table) {
                    adapter.disableGameSorting(table);
                    if (!suppressNextApply) {
                        adapter.applyOrder(table, loadOrder());
                    }
                    adapter.injectDragHandles(table, {
                        onReorder: (vids) => {
                            saveOrder(vids);
                            suppressNextApply = true;
                        },
                    });
                    adapter.injectSortBar(table, () => {
                        saveOrder([]);
                        location.reload();
                    });
                    suppressNextApply = false;
                }
            }
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            destroyed = true;
            stopObserver();

            if (pendingApplyTimer) {
                clearTimeout(pendingApplyTimer);
                pendingApplyTimer = null;
            }

            if (onVisibilityChange) {
                document.removeEventListener(
                    "visibilitychange",
                    onVisibilityChange,
                );
                onVisibilityChange = null;
            }
            if (onPageShow) {
                window.removeEventListener("pageshow", onPageShow);
                onPageShow = null;
            }

            if (panelHandles) {
                try { panelHandles._detachDrag?.(); } catch { }
                panelHandles = null;
            }

            adapter.cleanup();

            // Reset state so re-enabling works
            started = false;
            destroyed = false;
            applying = false;
            observing = false;
            panelOpen = false;
            aliasCache = null;
            aliasCacheStamp = 0;
            coordFetchInFlight = false;
            coordFetched = false;
            suppressNextApply = false;
        }

        // ── Sync hooks ─────────────────────────────────────────────
        function syncCollect() {
            if (modules.getModuleData("battleMode", "active", "0") === "1") {
                return [];
            }
            const map = loadAliases();
            const out = [];
            for (const [vid, name] of Object.entries(map)) {
                if (!vid || !name) continue;
                out.push({ vid: String(vid), name: String(name) });
            }
            return out;
        }

        function syncApply(rows) {
            const map = loadAliases();
            const next = { ...map };
            for (const row of rows) {
                const vid = String(row.vid || "");
                if (!vid) continue;
                const name = String(row.name || "").trim();
                if (name) next[vid] = name;
                else delete next[vid];
            }
            saveAliases(next);
            invalidateAliasCache();
            scheduleApply(50);
        }

        function syncFullPull(rows) {
            const next = {};
            for (const row of rows) {
                const vid = String(row.vid || "");
                if (!vid) continue;
                const name = String(row.name || "").trim();
                if (name) next[vid] = name;
            }
            saveAliases(next);
            invalidateAliasCache();
            scheduleApply(50);
        }

        // ── Public API (published to window) ───────────────────────
        const publicApi = {
            resolve: getAlias,
            resolveOrReal: (vid, realName) => getAlias(vid) || realName,
            getAll: () => ({ ...loadAliases() }),
            setAlias,
            removeAlias,
            resolveByCoords: (coordStr) => {
                const vid = loadCoordVidMap()[coordStr];
                return vid ? getAlias(vid) : null;
            },
            resolveByCoordsFull: (coordStr, fallbackName) => {
                const vid = loadCoordVidMap()[coordStr];
                if (!vid) return fallbackName;
                return getAlias(vid) || fallbackName;
            },
            _invalidateCache: invalidateAliasCache,
            _togglePanel: togglePanel,
        };

        // Publish once at first tick
        window.__SEED_LocalAliases = publicApi;

        return {
            tick,
            destroy,
            togglePanel,

            // Sync contract
            sync: {
                collect: syncCollect,
                apply: syncApply,
                onFullPull: syncFullPull,
            },
        };
    }

    Core.Features = Core.Features || {};
    Core.Features.createLocalAliasesFeature = createLocalAliasesFeature;
})();