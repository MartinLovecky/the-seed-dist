// packages/troop-points/troop-points-feature.ts
export { };

import type {
    PlayerProfile,
    TroopPointsAdapter,
    TroopScore,
} from "./troop-points-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface Semaphore {
    acquire(): Promise<void>;
    release(): void;
}

export interface FeatureDeps {
    adapter: TroopPointsAdapter;
    semaphoreCls: new (max: number) => Semaphore;
}

export interface TroopPointsFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

interface RouterCtx {
    s: string;
    id?: string;
}

interface CachedScan {
    allyName: string;
    data: Array<[string, TroopScore]>;
    ts: number;
}

// ── Constants ─────────────────────────────────────────────────────
const CACHE_TTL_MS = 10 * 60 * 1000;
const RATE_LIMIT_MS = 180;
const CONCURRENCY = 6;

// ── Factory ───────────────────────────────────────────────────────
export function createTroopPointsFeature(
    { adapter, semaphoreCls }: FeatureDeps,
): TroopPointsFeature {
    let running = false;
    let cancelRequested = false;
    let abortController: AbortController | null = null;

    // In-memory cache — scan results are ephemeral; no persistence needed.
    const cache = new Map<string, CachedScan>();

    const sleep = (ms: number): Promise<void> =>
        new Promise((r) => setTimeout(r, ms));

    // ── Cache ──────────────────────────────────────────────────
    function cacheGet(key: string): CachedScan | null {
        const entry = cache.get(key);
        if (!entry) return null;
        if (Date.now() - entry.ts > CACHE_TTL_MS) {
            cache.delete(key);
            return null;
        }
        return entry;
    }

    function cacheSet(key: string, payload: Omit<CachedScan, "ts">): void {
        cache.set(key, { ...payload, ts: Date.now() });
    }

    // ── Network ────────────────────────────────────────────────
    async function postHtml(url: string, signal?: AbortSignal): Promise<string | null> {
        try {
            const res = await Core.SEED!.fetchWithTimeout(url, {
                method: "POST",
                credentials: "include",
                signal,
            }, 15000);
            if (!res.ok) return null;
            return await res.text();
        } catch {
            return null;
        }
    }

    async function fetchMember(
        memberUrl: string,
        signal?: AbortSignal,
    ): Promise<PlayerProfile | null> {
        let html = await postHtml(memberUrl, signal);
        if (!html && !cancelRequested) {
            await sleep(250);
            html = await postHtml(memberUrl, signal);
        }
        if (!html) return null;
        return adapter.parsePlayerProfile(html);
    }

    // ── Alliance run ───────────────────────────────────────────
    async function runAllianceScan(
        ctx: RouterCtx,
        handles: ReturnType<TroopPointsAdapter["injectAllianceLine"]>,
    ): Promise<void> {
        if (!handles) return;
        if (running) return;

        const allyKey = String(ctx.id || adapter.getAllianceName() || "ally").trim();
        const cached = cacheGet(allyKey);
        if (cached) {
            adapter.showAllianceData(cached.allyName, cached.data);
            handles.remove();
            return;
        }

        running = true;
        cancelRequested = false;
        abortController = new AbortController();
        const signal = abortController.signal;

        // Build progress DOM once, then bind cancel listener to the stable element.
        handles.setProgress(0, 0);
        handles.getCancelButton()?.addEventListener("click", () => {
            cancelRequested = true;
            abortController?.abort();
            handles.setCancelPending();
        }, { once: true });

        const membersPage = adapter.getAllianceMembersLink();
        if (!membersPage) {
            running = false;
            handles.remove();
            return;
        }

        const membersHtml = await postHtml(membersPage, signal);
        if (!membersHtml) {
            running = false;
            handles.remove();
            return;
        }

        const memberHrefs = adapter.parseMemberHrefs(membersHtml);
        const len = memberHrefs.length;
        if (!len) {
            running = false;
            handles.remove();
            return;
        }

        const allyName = adapter.getAllianceName();
        const allyTroopPoints: Array<[string, TroopScore]> = [];
        const semaphore = new semaphoreCls(CONCURRENCY);
        let completed = 0;

        handles.setProgress(0, len);   // first call after build → just updates label/width

        const tasks = memberHrefs.map((url) =>
            (async (): Promise<PlayerProfile | null> => {
                await semaphore.acquire();
                try {
                    if (cancelRequested) return null;
                    const data = await fetchMember(url, signal);
                    completed++;
                    handles.updateProgress(completed, len);   // ← animates smoothly
                    if (!cancelRequested) await sleep(RATE_LIMIT_MS);
                    return data;
                } finally {
                    semaphore.release();
                }
            })(),
        );

        const results = await Promise.all(tasks);
        for (const res of results) {
            if (res) allyTroopPoints.push([res.name, res.score]);
        }

        running = false;
        handles.remove();

        if (!cancelRequested) {
            adapter.showAllianceData(allyName, allyTroopPoints);
            cacheSet(allyKey, { allyName, data: allyTroopPoints });
        }
    }
    // ── Page handlers ──────────────────────────────────────────
    function runPlayerPage(): void {
        adapter.injectPlayerLine();
    }

    function runAllyPage(ctx: RouterCtx): void {
        const handles = adapter.injectAllianceLine();
        if (!handles) return;
        handles.setOnClick(() => { void runAllianceScan(ctx, handles); });
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(rawCtx: unknown): void {
        const ctx = rawCtx as RouterCtx;
        if (ctx.s === "info_player") return runPlayerPage();
        if (ctx.s === "info_ally") return runAllyPage(ctx);
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        if (abortController) {
            try { abortController.abort(); } catch { /* ignore */ }
            abortController = null;
        }
        running = false;
        cancelRequested = false;
        cache.clear();
        adapter.cleanup();
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createTroopPointsFeature = createTroopPointsFeature;