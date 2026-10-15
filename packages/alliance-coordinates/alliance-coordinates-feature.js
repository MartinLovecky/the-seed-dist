// packages/alliance-coordinates/alliance-coordinates-feature.js/

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "allianceCoordinates";
    const CACHE_KEY = "allianceCoordinates.cache";
    const CACHE_TTL_MS = 30 * 60 * 1000;
    const RATE_LIMIT_MS = 180;
    const CONCURRENCY = 6;

    /**
     * Alliance Coordinates — single-adapter feature.
     *
     * On info_ally  → fetches every member's profile, aggregates settlements.
     * On info_player → shows the current player's settlements.
     *
     * Network calls go through SEED.fetchWithTimeout with AbortController,
     * throttled by Semaphore(6) + a fixed inter-request delay.
     */
    function createAllianceCoordinatesFeature({ adapter, storage, semaphoreCls }) {
        let running = false;
        let cancelRequested = false;
        let abortController = null;

        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

        // ── Cache ──────────────────────────────────────────────────
        function cacheGet(key) {
            const cache = storage.get(CACHE_KEY, {}) || {};
            const entry = cache[key];
            if (!entry || !entry.ts) return null;
            if (Date.now() - entry.ts > CACHE_TTL_MS) return null;
            return entry;
        }

        function cacheSet(key, payload) {
            const cache = storage.get(CACHE_KEY, {}) || {};
            cache[key] = { ...payload, ts: Date.now() };
            storage.set(CACHE_KEY, cache);
        }

        // ── Network ────────────────────────────────────────────────
        async function getHtml(url, signal) {
            if (signal?.aborted) return null;
            try {
                const res = await SEED.fetchWithTimeout(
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
        async function fetchOwnPoints() {
            try {
                const vid =
                    adapter.getCurrentVillageId() ||
                    new URL(location.href).searchParams.get("village") ||
                    "";
                if (!vid) return 0;

                let html = await getHtml(`/?village=${vid}&s=info_player`);
                if (!html) {
                    html = await fetch(`/?village=${vid}&s=info_player`)
                        .then((r) => r.text())
                        .catch(() => null);
                }
                if (!html) return 0;

                const doc = new DOMParser().parseFromString(html, "text/html");
                return adapter.extractPlayerPointsFromDoc(doc);
            } catch {
                return 0;
            }
        }

        // ── Player page handler ────────────────────────────────────
        function runPlayerPage() {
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
        function runAllyPage(ctx) {
            const handles = adapter.injectAllianceLine();
            if (!handles) return;

            handles.setOnClick(() => runAllianceScan(ctx, handles));
        }

        async function runAllianceScan(ctx, handles) {
            if (running) return;

            const allyKey = String(
                ctx.id || adapter.getAllianceName() || "ally",
            ).trim();

            // Cache hit
            const cached = cacheGet(allyKey);
            if (cached?.allyName && Array.isArray(cached?.data)) {
                adapter.showAllianceData(
                    cached.allyName,
                    cached.data,
                    cached.myPoints || 0,
                );
                handles.remove();
                return;
            }

            running = true;
            cancelRequested = false;
            abortController = new AbortController();
            const signal = abortController.signal;

            // Render progress UI
            handles.setProgress(0, 0);
            handles.getCancelButton()?.addEventListener(
                "click",
                () => {
                    cancelRequested = true;
                    abortController.abort();
                    handles.setCancelPending();
                },
                { once: true },
            );

            try {
                // 1) Fetch members list
                const membersPage = adapter.getAllianceMembersLink();
                if (!membersPage) return;

                const membersUrl = new URL(membersPage, location.href);
                if (!membersUrl.searchParams.has("village")) {
                    membersUrl.searchParams.set(
                        "village",
                        adapter.getCurrentVillageId(),
                    );
                }

                const membersHtml = await getHtml(membersUrl.href, signal);
                if (!membersHtml) return;

                const memberUrls = adapter.parseMemberUrls(membersHtml);
                if (!memberUrls.length) return;

                const allyName = adapter.getAllianceName();
                const total = memberUrls.length;

                // 2) Fetch every member profile, throttled
                const semaphore = new semaphoreCls(CONCURRENCY);
                let completed = 0;
                const results = [];
                const myPointsPromise = fetchOwnPoints();

                const tasks = memberUrls.map((url) =>
                    (async () => {
                        await semaphore.acquire();
                        try {
                            if (cancelRequested) return null;

                            let html = await getHtml(url, signal);
                            if (cancelRequested) return null;

                            // One retry
                            if (!html) {
                                await sleep(250);
                                if (cancelRequested) return null;
                                html = await getHtml(url, signal);
                            }
                            if (!html || cancelRequested) return null;

                            const doc = new DOMParser().parseFromString(
                                html,
                                "text/html",
                            );
                            const data = {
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

                // 3) Cache + render
                cacheSet(allyKey, {
                    allyName,
                    data: results,
                    myPoints,
                });
                adapter.showAllianceData(allyName, results, myPoints);
            } finally {
                running = false;
                abortController = null;
            }
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            if (ctx.s === "info_ally") return runAllyPage(ctx);
            if (ctx.s === "info_player") return runPlayerPage();
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            if (abortController) {
                try { abortController.abort(); } catch { }
                abortController = null;
            }
            running = false;
            cancelRequested = false;
            adapter.cleanup();
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createAllianceCoordinatesFeature = createAllianceCoordinatesFeature;
})();