// packages/core/src/sync-scheduler.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const { Storage, SyncService, EntitySync, SEED } = Core;

    const SyncScheduler = {
        _pushTimer: null,
        _pullTimer: null,
        _inFlight: false,
        _dirty: false,
        _changeSeq: 0,
        _failureCount: 0,
        _focusHandler: null,

        PUSH_DEBOUNCE_MS: 3000,
        PULL_INTERVAL_MS: 5 * 60 * 1000,
        MAX_CONSECUTIVE_FAILURES: 5,

        start() {
            this.stop();
            if (!SyncService.isConfigured()) return;
            if (!Storage.get("sync.auto", true)) return;

            this._pullTimer = setInterval(() => this._pullNow(), this.PULL_INTERVAL_MS);

            this._focusHandler = () => this._pullNow();
            window.addEventListener("focus", this._focusHandler);

            SEED.log("SyncScheduler started");
        },

        stop() {
            if (this._pushTimer) { clearTimeout(this._pushTimer); this._pushTimer = null; }
            if (this._pullTimer) { clearInterval(this._pullTimer); this._pullTimer = null; }
            if (this._focusHandler) {
                window.removeEventListener("focus", this._focusHandler);
                this._focusHandler = null;
            }
        },

        schedule() {
            if (!SyncService.isConfigured()) return;
            if (!Storage.get("sync.auto", true)) return;

            this._dirty = true;
            this._changeSeq++;

            if (this._pushTimer) clearTimeout(this._pushTimer);
            this._pushTimer = setTimeout(() => this._pushNow(), this.PUSH_DEBOUNCE_MS);
        },

        pullNow() {
            return this._pullNow();
        },

        async _pushNow() {
            this._pushTimer = null;
            if (!this._dirty) return;
            if (this._inFlight) {
                this._pushTimer = setTimeout(() => this._pushNow(), 500);
                return;
            }

            this._inFlight = true;
            const pushSeq = this._changeSeq;

            try {
                await SyncService.push();
                if (Storage.get("sync.entitySyncEnabled", true)) {
                    await EntitySync.pushAll();
                }
                if (this._changeSeq === pushSeq) this._dirty = false;
                this._failureCount = 0;
                SEED.log("Auto-push succeeded");
            } catch (err) {
                this._failureCount++;
                SEED.warn("Auto-push failed:", err.message, "(", this._failureCount, ")");

                if (err.status === 409) {
                    try {
                        await SyncService.pull();
                        SEED.log("Auto-pull after conflict succeeded; retrying push in 1s");
                        this._pushTimer = setTimeout(() => this._pushNow(), 1000);
                    } catch (pullErr) {
                        SEED.warn("Auto-pull after conflict failed:", pullErr.message);
                    }
                } else if (this._failureCount >= this.MAX_CONSECUTIVE_FAILURES) {
                    SEED.warn("Too many sync failures; pausing auto-sync until next page load.");
                    this.stop();
                } else {
                    const backoff = Math.min(5000 * Math.pow(3, this._failureCount - 1), 60000);
                    SEED.log("Retrying push in", Math.round(backoff / 1000), "s");
                    this._pushTimer = setTimeout(() => this._pushNow(), backoff);
                }
            } finally {
                this._inFlight = false;
            }
        },

        async _pullNow() {
            if (!SyncService.isConfigured()) return;
            if (!Storage.get("sync.auto", true)) return;

            let anythingChanged = false;
            try {
                const res = await SyncService.pull();
                if (res.changed) SEED.log("Auto-pull brought in v" + res.version);
            } catch (err) {
                SEED.warn("Auto-pull failed:", err.message);
            }

            if (Storage.get("sync.entitySyncEnabled", true)) {
                try {
                    const res = await EntitySync.pullAll();
                    if (res && res.pulled > 0) anythingChanged = true;
                } catch (e) {
                    SEED.warn("EntitySync pull failed:", e.message);
                }
            }

            if (anythingChanged) {
                // Let the host decide what to refresh (e.g. re-render Data Management).
                window.dispatchEvent(new CustomEvent("seed:sync-pulled"));
            }
        },
    };

    // Auto-schedule a push whenever a namespaced (non-sync) key changes.
    // This replaces the old Storage→SyncScheduler coupling.
    window.addEventListener("seed:storage-changed", () => {
        SyncScheduler.schedule();
    });

    Core.SyncScheduler = SyncScheduler;
})();