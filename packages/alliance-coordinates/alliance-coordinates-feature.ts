// packages/alliance-coordinates/alliance-coordinates-feature.ts
export { };

import type {
    AllianceCoordinatesAdapter,
    PlayerScan,
} from "./alliance-coordinates-adapter";

import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// Types exposed to the module for wiring
export interface Semaphore {
    acquire(): Promise<void>;
    release(): void;
}

export interface FeatureDeps {
    adapter: AllianceCoordinatesAdapter;
    semaphoreCls: new (max: number) => Semaphore;
}

export interface AllianceCoordinatesFeature {
    tick(ctx: { s: string; id?: string }): void;
    destroy(): void;
}

// ── Constants ─────────────────────────────────────────────────────
const CACHE_TTL_MS = 30 * 60 * 1000;
const RATE_LIMIT_MS = 180;
const CONCURRENCY = 6;

// ── Cache shape ───────────────────────────────────────────────────
interface CachedScan {
    allyName: string;
    data: PlayerScan[];
    myPoints: number;
    ts: number;
}

// ── Factory ───────────────────────────────────────────────────────
export function createAllianceCoordinatesFeature(
    { adapter, semaphoreCls }: FeatureDeps,
): AllianceCoordinatesFeature {
    let running = false;
    let cancelRequested = false;
    let abortController: AbortController | null = null;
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
    async function getHtml(url: string, signal?: AbortSignal): Promise<string | null> {
        if (signal?.aborted) return null;
        try {
            const res = await Core.SEED!.fetchWithTimeout(
                url,
                { method: "GET", credentials: "include", signal },
                15000,
            );
            if (signal?.aborted) return null;
            if (!res.ok) return null;
            return await res.text();
        } catch {
            return null;
        }
    }

    // ── Own-points fetch ───────────────────────────────────────
    async function fetchOwnPoints(signal?: AbortSignal): Promise<number> {
        try {
            const vid =
                adapter.getCurrentVillageId() ||
                new URL(location.href).searchParams.get("village") ||
                "";
            if (!vid) return 0;

            const html = await getHtml(`/?village=${vid}&s=info_player`, signal);
            if (!html) return 0;

            const doc = new DOMParser().parseFromString(html, "text/html");
            return adapter.extractPlayerPointsFromDoc(doc);
        } catch {
            return 0;
        }
    }

    // ── Player page handler ────────────────────────────────────
    function runPlayerPage(): void {
        const handles = adapter.injectPlayerLine();
        if (!handles) return;

        handles.setOnClick(async () => {
            const name = adapter.extractPlayerNameFromPlayerDoc(document);
            const settlements = adapter.extractSettlementsFromPlayerDoc(document);
            const playerPoints = adapter.extractPlayerPointsFromDoc(document);
            const myPoints = await fetchOwnPoints();
            adapter.showSinglePlayer(name, settlements, playerPoints, myPoints);
        });
    }

    // ── Alliance page handler ──────────────────────────────────
    function runAllyPage(ctx: { id?: string }): void {
        const handles = adapter.injectAllianceLine();
        if (!handles) return;
        handles.setOnClick(() => {
            void runAllianceScan(ctx, handles);
        });
    }

    async function runAllianceScan(
        ctx: { id?: string },
        handles: ReturnType<AllianceCoordinatesAdapter["injectAllianceLine"]>,
    ): Promise<void> {
        if (!handles) return;
        if (running) return;

        const allyKey = String(ctx.id || adapter.getAllianceName() || "ally").trim();

        // Cache hit
        const cached = cacheGet(allyKey);
        if (cached) {
            adapter.showAllianceData(cached.allyName, cached.data, cached.myPoints);
            handles.remove();
            return;
        }

        running = true;
        cancelRequested = false;
        abortController = new AbortController();
        const signal = abortController.signal;

        handles.setProgress(0, 0);
        handles.getCancelButton()?.addEventListener(
            "click",
            () => {
                cancelRequested = true;
                abortController?.abort();
                handles.setCancelPending();
            },
            { once: true },
        );

        try {
            const membersPage = adapter.getAllianceMembersLink();
            if (!membersPage) return;

            const membersUrl = new URL(membersPage, location.href);
            if (!membersUrl.searchParams.has("village")) {
                membersUrl.searchParams.set("village", adapter.getCurrentVillageId());
            }

            const membersHtml = await getHtml(membersUrl.href, signal);
            if (!membersHtml) return;

            const memberUrls = adapter.parseMemberUrls(membersHtml);
            if (!memberUrls.length) return;

            const allyName = adapter.getAllianceName();
            const total = memberUrls.length;

            const semaphore = new semaphoreCls(CONCURRENCY);
            let completed = 0;
            const results: PlayerScan[] = [];
            const myPointsPromise = fetchOwnPoints(signal);

            const tasks = memberUrls.map((url) =>
                (async (): Promise<PlayerScan | null> => {
                    await semaphore.acquire();
                    try {
                        if (cancelRequested) return null;

                        let html = await getHtml(url, signal);
                        if (cancelRequested) return null;

                        if (!html) {
                            await sleep(250);
                            if (cancelRequested) return null;
                            html = await getHtml(url, signal);
                        }
                        if (!html || cancelRequested) return null;

                        const doc = new DOMParser().parseFromString(html, "text/html");
                        const data: PlayerScan = {
                            name: adapter.extractPlayerNameFromPlayerDoc(doc),
                            settlements: adapter.extractSettlementsFromPlayerDoc(doc),
                            sleepMode: adapter.extractSleepModeFromPlayerDoc(doc),
                            totalPoints: adapter.extractPlayerPointsFromDoc(doc),
                        };

                        completed++;
                        handles.updateProgress(completed, total);

                        if (!cancelRequested) await sleep(RATE_LIMIT_MS);
                        return data;
                    } finally {
                        semaphore.release();
                    }
                })(),
            );

            const fetched = await Promise.all(tasks);
            for (const r of fetched) if (r) results.push(r);

            const myPoints = await myPointsPromise;
            if (cancelRequested) return;

            cacheSet(allyKey, { allyName, data: results, myPoints });
            adapter.showAllianceData(allyName, results, myPoints);
        } finally {
            running = false;
            abortController = null;
        }
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(ctx: { s: string; id?: string }): void {
        if (ctx.s === "info_ally") return runAllyPage(ctx);
        if (ctx.s === "info_player") return runPlayerPage();
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        if (abortController) {
            try { abortController.abort(); } catch { /* ignore */ }
            abortController = null;
        }
        running = false;
        cancelRequested = false;
        adapter.cleanup();
    }

    return { tick, destroy };
}

const reg = getFeaturesReg();
reg.createAllianceCoordinatesFeature = createAllianceCoordinatesFeature;