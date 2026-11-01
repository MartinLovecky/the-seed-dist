// packages/arrival-time/arrival-time-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "arrivalCountdown";
    const RATE_LIMIT_MS = 200;

    /**
     * Arrival Time — single-adapter feature.
     *
     * For each Commands row that shows a coarse "today/tomorrow … at HH:MM"
     * label, fetch the command detail page and replace the cell with the
     * exact HH:MM:SS (plus date if known).
     *
     * Network calls are throttled with a Semaphore and a fixed inter-request
     * delay so the server isn't hammered.
     */
    function createArrivalTimeFeature({ adapter, modules, semaphoreCls }) {
        const semaphore = new semaphoreCls(6);
        const queued = new Set();
        let destroyed = false;

        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

        // ── Single command processing ──────────────────────────────
        async function processCommand(entry) {
            await semaphore.acquire();
            try {
                if (destroyed) return;
                if (!modules.isEnabled(MOD_ID)) return;

                const html = await adapter.fetchCommandHtml(entry.url);
                if (destroyed) return;

                const display = adapter.parseArrivalFromHtml(html);
                if (display) {
                    adapter.setCellSuccess(entry.cell, entry.row, display);
                } else {
                    adapter.setCellFailure(entry.cell, entry.row);
                }
            } catch (e) {
                adapter.setCellFailure(entry.cell, entry.row);
                Core.SEED.warn("[ArrivalTime] cmd " + entry.cmdId + ":", e.message);
            } finally {
                if (!destroyed) await sleep(RATE_LIMIT_MS);
                semaphore.release();
            }
        }

        // ── Row sweep ──────────────────────────────────────────────
        function enrichRows() {
            if (destroyed) return;

            const pending = adapter.collectPendingRows(queued);
            for (const entry of pending) {
                queued.add(entry.cmdId);
                processCommand(entry);
            }
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick() {
            if (destroyed) return;
            enrichRows();
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            destroyed = true;
            adapter.cleanup();
            queued.clear();
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createArrivalTimeFeature = createArrivalTimeFeature;
})();