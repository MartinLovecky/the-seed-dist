// packages/settlement-navigator/settlement-navigator-feature.ts
export { };

import type {
    SettlementNavigatorAdapter,
    VillageEntry,
} from "./settlement-navigator-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: SettlementNavigatorAdapter;
}

export interface SettlementNavigatorFeature {
    tick(ctx: unknown): void;
    destroy(): void;
    refresh(): void;
}

interface RouterCtx {
    s: string;
    m: string;
}

// ── Constants ─────────────────────────────────────────────────────
const MODULE_ID = "settlementNavigator";
const STORAGE_PREFIX = "settlementNavigator.";
const REFRESH_TTL_MS = 30 * 60 * 1000;

// ── Factory ───────────────────────────────────────────────────────
export function createSettlementNavigatorFeature(
    { adapter }: FeatureDeps,
): SettlementNavigatorFeature {
    const Storage = Core.Storage!;

    let currentList: VillageEntry[] | null = null;
    let fetching = false;
    let onVisibilityChange: (() => void) | null = null;
    let onPageShow: ((e: PageTransitionEvent) => void) | null = null;
    let started = false;

    // ── Display name (alias-aware) ─────────────────────────────
    function getDisplayName(vid: string, realName: string): string {
        const api = window.__SEED_LocalAliases;
        if (api) {
            return api.resolveOrReal(vid, realName);
        }
        return realName || vid;
    }

    // ── Village list cache ─────────────────────────────────────
    function getVillageList(): VillageEntry[] {
        if (Array.isArray(currentList)) return currentList;
        const raw = Storage.get<VillageEntry[] | null>(STORAGE_PREFIX + "villages", null);
        currentList = Array.isArray(raw) ? raw : [];
        if (raw !== null && !Array.isArray(raw)) {
            Storage.set(STORAGE_PREFIX + "villages", []);
        }
        return currentList;
    }

    function saveVillageList(list: VillageEntry[]): void {
        currentList = Array.isArray(list) ? list : [];
        Storage.set(STORAGE_PREFIX + "villages", currentList);
        Storage.set(STORAGE_PREFIX + "fetchTs", Date.now());
    }

    function needsRefresh(): boolean {
        const list = getVillageList();
        if (!list.length) return true;

        const ts = Storage.get<number>(STORAGE_PREFIX + "fetchTs", 0);
        if (Date.now() - ts > REFRESH_TTL_MS) return true;

        const vid = adapter.getCurrentVid();
        if (vid && !list.some((v) => v.vid === vid)) return true;

        return false;
    }

    // ── Ordering ───────────────────────────────────────────────
    function getOrderedList(): VillageEntry[] {
        const list = getVillageList();

        const order = Storage.get<unknown>("settlementOrder", []);
        const orderArr: string[] = Array.isArray(order) ? order.map(String) : [];

        const byName = (a: VillageEntry, b: VillageEntry): number => {
            const na = getDisplayName(a.vid, a.name) || "";
            const nb = getDisplayName(b.vid, b.name) || "";
            return na.localeCompare(nb);
        };

        if (orderArr.length === 0) {
            return [...list].sort(byName);
        }

        const posMap = new Map<string, number>();
        orderArr.forEach((vid, i) => posMap.set(String(vid), i));

        return [...list].sort((a, b) => {
            const pa = posMap.get(String(a.vid)) ?? 99999;
            const pb = posMap.get(String(b.vid)) ?? 99999;
            if (pa !== pb) return pa - pb;
            return byName(a, b);
        });
    }

    // ── Discovery ──────────────────────────────────────────────
    async function discoverVillages(): Promise<void> {
        if (fetching) return;
        const vid = adapter.getCurrentVid();
        if (!vid) return;

        fetching = true;
        try {
            const res = await Core.SEED!.fetchWithTimeout(
                adapter.playerInfoUrl(vid),
                { credentials: "include" },
                15000,
            );
            if (!res.ok) throw new Error("HTTP " + res.status);

            const html = await res.text();
            const villages = adapter.parsePlayerVillagesFromHtml(html);
            if (villages.length) saveVillageList(villages);
        } catch (err) {
            Core.SEED?.warn("[SettlementNav] discovery failed:", err);
        } finally {
            fetching = false;
        }
    }

    // ── Render ─────────────────────────────────────────────────
    function renderNavBar(): void {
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
            prevHref,
            prevName,
            nextHref,
            nextName,
            position: idx + 1,
            total,
        });
    }

    // ── Lifecycle hooks ────────────────────────────────────────
    function wireLifecycle(): void {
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

    function unwireLifecycle(): void {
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

    // ── Tick ───────────────────────────────────────────────────
    async function tick(rawCtx: unknown): Promise<void> {
        const _ctx = rawCtx as RouterCtx;
        wireLifecycle();

        if (needsRefresh()) {
            await discoverVillages();
        }

        renderNavBar();
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        unwireLifecycle();
        adapter.cleanup();
        currentList = null;
        fetching = false;
        // Clean up cross-package bridge
        const w = window as unknown as { __SEED_SettlementNavigator?: unknown };
        delete w.__SEED_SettlementNavigator;
    }

    // ── Cross-package API (consumed by local-aliases) ──────────
    const w = window as unknown as {
        __SEED_SettlementNavigator?: { refresh?: () => void };
    };
    w.__SEED_SettlementNavigator = { refresh: renderNavBar };

    return {
        tick: (ctx: unknown) => { void tick(ctx); },
        destroy,
        refresh: renderNavBar,
    };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createSettlementNavigatorFeature = createSettlementNavigatorFeature;