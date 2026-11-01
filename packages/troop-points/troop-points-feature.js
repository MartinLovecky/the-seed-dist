// packages/troop-points/troop-points-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const CACHE_KEY = "trooppointsCalc.cache";
    const CACHE_TTL_MS = 10 * 60 * 1000;
    const RATE_LIMIT_MS = 180;

    /**
     * Troop Points Calculation — single-adapter feature.
     *
     * - info_player : inject a "Trooppoints: N (x%)" row
     * - info_ally   : inject a button that scrapes all members and
     *                 renders their individual + total trooppoints
     *
     * Network calls go through SEED.fetchWithTimeout with an
     * AbortController, throttled by a Semaphore(6) and a
     * fixed inter-request delay.
     */
    function createTroopPointsFeature({ adapter, storage, fetchWithTimeout, semaphoreCls }) {
        let running = false;
        let cancelRequested = false;
        let abortController = null;

        const sleep = (ms) => new Promise(r => setTimeout(r, ms));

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
        async function postHtml(url, signal) {
            try {
                const res = await fetchWithTimeout(url, {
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

        async function fetchMember(memberUrl, signal) {
            let html = await postHtml(memberUrl, signal);
            if (!html && !cancelRequested) {
                await sleep(250);
                html = await postHtml(memberUrl, signal);
            }
            if (!html) return null;
            return adapter.parsePlayerProfile(html);
        }

        // ── Alliance run ───────────────────────────────────────────
        async function runAllianceScan(ctx, handles) {
            if (running) return;

            const allyKey = String(ctx.id || adapter.getAllianceName() || "ally").trim();
            const cached = cacheGet(allyKey);
            if (cached?.allyName && Array.isArray(cached?.data)) {
                adapter.showAllianceData(cached.allyName, cached.data);
                handles.remove();
                return;
            }

            running = true;
            cancelRequested = false;
            abortController = new AbortController();
            const signal = abortController.signal;

            // Wire cancel button (rendered by setProgress)
            handles.setProgress(0, 0);
            handles.getCancelButton()?.addEventListener("click", () => {
                cancelRequested = true;
                abortController.abort();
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
            const allyTroopPoints = [];
            const semaphore = new semaphoreCls(6);
            let completed = 0;

            handles.setProgress(0, len);

            const tasks = memberHrefs.map((url) =>
                (async () => {
                    await semaphore.acquire();
                    try {
                        if (cancelRequested) return null;
                        const data = await fetchMember(url, signal);
                        completed++;
                        handles.setProgress(completed, len);
                        if (!cancelRequested) await sleep(RATE_LIMIT_MS);
                        return data;
                    } finally {
                        semaphore.release();
                    }
                })()
            );

            const results = await Promise.all(tasks);
            for (const res of results) if (res) allyTroopPoints.push([res.name, res.score]);

            running = false;
            handles.remove();

            if (!cancelRequested) {
                adapter.showAllianceData(allyName, allyTroopPoints);
                cacheSet(allyKey, { allyName, data: allyTroopPoints });
            }
        }

        // ── Page handlers ──────────────────────────────────────────
        function runPlayerPage() {
            adapter.injectPlayerLine();
        }

        function runAllyPage(ctx) {
            const handles = adapter.injectAllianceLine();
            if (!handles) return;
            handles.setOnClick(() => runAllianceScan(ctx, handles));
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            if (ctx.s === "info_player") return runPlayerPage();
            if (ctx.s === "info_ally") return runAllyPage(ctx);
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
    Core.Features.createTroopPointsFeature = createTroopPointsFeature;
})();