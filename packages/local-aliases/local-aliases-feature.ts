// packages/local-aliases/local-aliases-feature.ts
export { };

import type {
    AliasMap,
    CoordEntry,
    CoordVidMap,
    LocalAliasesAdapter,
    LocalAliasesPublicApi,
    PanelHandles,
} from "./local-aliases-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: LocalAliasesAdapter;
}

export interface RouterCtx {
    s: string;
    m: string;
}

export interface LocalAliasesFeature {
    tick(ctx: unknown): void;
    destroy(): void;
    togglePanel(): void;
}

// ── Constants ─────────────────────────────────────────────────────
const STORAGE_PREFIX = "localAliases.";
const CACHE_TTL_MS = 1000;
const COORD_FETCH_TTL_MS = 10 * 60 * 1000;
const APPLY_DEBOUNCE_MS = 80;

// ── Factory ───────────────────────────────────────────────────────
export function createLocalAliasesFeature(
    { adapter }: FeatureDeps,
): LocalAliasesFeature {
    const Storage = Core.Storage!;

    // ── State ──────────────────────────────────────────────────
    let started = false;
    let destroyed = false;
    let panelOpen = false;

    let aliasCache: AliasMap | null = null;
    let aliasCacheStamp = 0;

    let coordFetchInFlight = false;
    let coordFetched = false;

    let observer: MutationObserver | null = null;
    let observing = false;
    let applying = false;
    let pendingApplyTimer: ReturnType<typeof setTimeout> | null = null;
    let suppressNextApply = false;

    let panelHandles: PanelHandles | null = null;

    let onVisibilityChange: (() => void) | null = null;
    let onPageShow: ((e: PageTransitionEvent) => void) | null = null;

    // ── Alias map: read/write ──────────────────────────────────
    function loadAliases(): AliasMap {
        const now = Date.now();
        if (aliasCache && now - aliasCacheStamp < CACHE_TTL_MS) {
            return aliasCache;
        }
        const raw = Storage.get<AliasMap>(STORAGE_PREFIX + "aliases", {});
        aliasCache =
            raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
        aliasCacheStamp = now;
        return aliasCache;
    }

    function saveAliases(map: AliasMap): void {
        aliasCache = map;
        aliasCacheStamp = Date.now();
        Storage.set(STORAGE_PREFIX + "aliases", map);
    }

    function invalidateAliasCache(): void {
        aliasCache = null;
        aliasCacheStamp = 0;
    }

    function getAlias(vid: string): string | null {
        return loadAliases()[String(vid)] ?? null;
    }

    function setAlias(vid: string | number, name: string | null): void {
        const map = loadAliases();
        const v = String(vid);
        if (!name) delete map[v];
        else map[v] = name;
        saveAliases(map);
        invalidateAliasCache();
        scheduleApply(50);
        (window as unknown as {
            __SEED_SettlementNavigator?: { refresh?: () => void };
        }).__SEED_SettlementNavigator?.refresh?.();
    }

    function removeAlias(vid: string): void {
        setAlias(vid, null);
    }

    // ── Coord map: read/write ──────────────────────────────────
    function loadCoordVidMap(): CoordVidMap {
        const raw = Storage.get<CoordVidMap>(STORAGE_PREFIX + "coordVid", {});
        return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    }

    function saveCoordVidMap(map: CoordVidMap): void {
        Storage.set(STORAGE_PREFIX + "coordVid", map);
    }

    function mergeCoords(entries: CoordEntry[]): boolean {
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

    function cacheCurrentVillageCoords(): void {
        const entry = adapter.scrapeCurrentVillageCoords();
        if (entry) mergeCoords([entry]);
    }

    function cacheVisibleCoords(): void {
        mergeCoords(adapter.scrapeVisibleCoords());
    }

    function bootstrapFromOverview(): void {
        mergeCoords(adapter.scrapeCoordsFromOverview());
    }

    function autoFetchCoordMap(): void {
        if (coordFetched || coordFetchInFlight) return;
        coordFetched = true;

        const existingMap = loadCoordVidMap();
        const aliasCount = Object.keys(loadAliases()).length;

        if (Object.keys(existingMap).length >= aliasCount && aliasCount > 0) {
            return;
        }

        const lastFetch = Storage.get<number>(STORAGE_PREFIX + "coordFetched", 0);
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
                Storage.set(STORAGE_PREFIX + "coordFetched", Date.now());
            })
            .catch(() => { /* ignore */ })
            .finally(() => { coordFetchInFlight = false; });
    }

    // ── Settlement order ───────────────────────────────────────
    function loadOrder(): string[] {
        const raw = Storage.get<unknown>(STORAGE_PREFIX + "settlementOrder", []);
        return Array.isArray(raw) ? raw.map(String) : [];
    }

    function saveOrder(arr: string[]): void {
        Storage.set(STORAGE_PREFIX + "settlementOrder", arr);
    }

    // ── Apply aliases to DOM ───────────────────────────────────
    function applyAll(): void {
        if (destroyed) return;
        const map = loadAliases();
        if (!Object.keys(map).length) return;

        const coordVidMap = loadCoordVidMap();
        const currentVid = adapter.getCurrentVid();
        adapter.applyAliases(map, coordVidMap, currentVid);
    }

    function scheduleApply(delay = APPLY_DEBOUNCE_MS): void {
        if (destroyed) return;
        if (pendingApplyTimer) return;
        pendingApplyTimer = setTimeout(() => {
            pendingApplyTimer = null;
            if (destroyed) return;
            applying = true;
            applyAll();

            const mode = new URLSearchParams(location.search).get("m") ?? "0";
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
    function startObserver(): void {
        if (observing) return;
        observing = true;

        const target =
            document.querySelector(".contentpane") ?? document.body;

        observer = new MutationObserver((mutations) => {
            if (destroyed || applying || suppressNextApply) return;
            const isOurChange = mutations.some(
                (m) =>
                    m.type === "attributes" &&
                    m.attributeName === "class" &&
                    (m.target as HTMLElement).classList?.contains("sa-dragging"),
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

    function stopObserver(): void {
        if (observer) {
            observer.disconnect();
            observer = null;
        }
        observing = false;
    }

    // ── Panel ──────────────────────────────────────────────────
    function openPanel(): void {
        if (!panelHandles) {
            panelHandles = adapter.mountPanel({
                onClose: () => closePanel(),
                onSave: (vid, name) => setAlias(vid, name),
                loadAliases,
                loadVillageList: () => adapter.scrapeVillageList(),
                loadPosition: () => ({
                    left: Storage.get<string>(STORAGE_PREFIX + "panelX", ""),
                    top: Storage.get<string>(STORAGE_PREFIX + "panelY", ""),
                }),
                savePosition: (left, top) => {
                    Storage.set(STORAGE_PREFIX + "panelX", left);
                    Storage.set(STORAGE_PREFIX + "panelY", top);
                },
            });
        }
        if (panelHandles?.panel) {
            panelHandles.panel.style.display = "flex";
        }
        panelOpen = true;
    }

    function closePanel(): void {
        if (panelHandles?.panel) {
            panelHandles.panel.style.display = "none";
        }
        panelOpen = false;
    }

    function togglePanel(): void {
        if (panelOpen) closePanel();
        else openPanel();
    }

    // ── Startup / teardown ─────────────────────────────────────
    function startEngine(ctx: RouterCtx): void {
        if (destroyed) return;

        applyAll();
        startObserver();

        cacheCurrentVillageCoords();
        cacheVisibleCoords();
        bootstrapFromOverview();
        autoFetchCoordMap();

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

    function start(ctx: RouterCtx): void {
        if (started || destroyed) return;
        started = true;
        startEngine(ctx);
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(rawCtx: unknown): void {
        if (destroyed) return;
        const ctx = rawCtx as RouterCtx;

        if (!started) {
            start(ctx);
        }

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
    function destroy(): void {
        destroyed = true;
        stopObserver();

        if (pendingApplyTimer) {
            clearTimeout(pendingApplyTimer);
            pendingApplyTimer = null;
        }

        if (onVisibilityChange) {
            document.removeEventListener("visibilitychange", onVisibilityChange);
            onVisibilityChange = null;
        }
        if (onPageShow) {
            window.removeEventListener("pageshow", onPageShow);
            onPageShow = null;
        }

        if (panelHandles) {
            try { panelHandles.detachDrag(); } catch { /* ignore */ }
            panelHandles = null;
        }

        adapter.cleanup();
        adapter.publicApi = null;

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

    // ── Public API ─────────────────────────────────────────────
    const publicApi: LocalAliasesPublicApi = {
        resolve: getAlias,
        resolveOrReal: (vid, realName) => getAlias(vid) ?? realName,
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
            return getAlias(vid) ?? fallbackName;
        },
        _invalidateCache: invalidateAliasCache,
        _togglePanel: togglePanel,
    };

    // Publish through both paths:
    // - window.__SEED_LocalAliases for existing (untyped) consumers
    // - adapter.publicApi for typed consumers (attack-planner via Core.Adapter.KingAge.localAliases.publicApi)
    window.__SEED_LocalAliases = publicApi;
    adapter.publicApi = publicApi;

    return { tick, destroy, togglePanel };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createLocalAliasesFeature = createLocalAliasesFeature;