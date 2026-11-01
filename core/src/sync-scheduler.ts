// core/src/sync-scheduler.ts
export { };

import type { SyncSchedulerApi } from "./types";

interface HttpError extends Error {
    status?: number;
}

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const { Storage, SyncService, EntitySync, SEED } = Core;
    if (!Storage || !SyncService || !EntitySync || !SEED) {
        console.error("[SyncScheduler] dependencies not loaded — aborting");
        return;
    }

    const SyncScheduler: SyncSchedulerApi & {
        _pushTimer: ReturnType<typeof setTimeout> | null;
        _pullTimer: ReturnType<typeof setInterval> | null;
        _inFlight: boolean;
        _dirty: boolean;
        _changeSeq: number;
        _failureCount: number;
        _focusHandler: (() => void) | null;
        PUSH_DEBOUNCE_MS: number;
        PULL_INTERVAL_MS: number;
        MAX_CONSECUTIVE_FAILURES: number;
        _pushNow(): Promise<void>;
        _pullNow(): Promise<void>;
    } = {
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

        start(): void {
            this.stop();
            if (!SyncService!.isConfigured()) return;
            if (!Storage!.get("sync.auto", true)) return;

            this._pullTimer = setInterval(() => this._pullNow(), this.PULL_INTERVAL_MS);

            this._focusHandler = () => this._pullNow();
            window.addEventListener("focus", this._focusHandler);

            SEED!.log("SyncScheduler started");
        },

        stop(): void {
            if (this._pushTimer) { clearTimeout(this._pushTimer); this._pushTimer = null; }
            if (this._pullTimer) { clearInterval(this._pullTimer); this._pullTimer = null; }
            if (this._focusHandler) {
                window.removeEventListener("focus", this._focusHandler);
                this._focusHandler = null;
            }
        },

        schedule(): void {
            if (!SyncService!.isConfigured()) return;
            if (!Storage!.get("sync.auto", true)) return;

            this._dirty = true;
            this._changeSeq++;

            if (this._pushTimer) clearTimeout(this._pushTimer);
            this._pushTimer = setTimeout(() => this._pushNow(), this.PUSH_DEBOUNCE_MS);
        },

        pullNow(): Promise<void> {
            return this._pullNow();
        },

        async _pushNow(): Promise<void> {
            this._pushTimer = null;
            if (!this._dirty) return;
            if (this._inFlight) {
                this._pushTimer = setTimeout(() => this._pushNow(), 500);
                return;
            }

            this._inFlight = true;
            const pushSeq = this._changeSeq;

            try {
                await SyncService!.push();
                if (Storage!.get("sync.entitySyncEnabled", true)) {
                    await EntitySync!.pushAll();
                }
                if (this._changeSeq === pushSeq) this._dirty = false;
                this._failureCount = 0;
                SEED!.log("Auto-push succeeded");
            } catch (err) {
                this._failureCount++;
                const e = err as HttpError;
                SEED!.warn("Auto-push failed:", e.message, "(", this._failureCount, ")");

                if (e.status === 409) {
                    try {
                        await SyncService!.pull();
                        SEED!.log("Auto-pull after conflict succeeded; retrying push in 1s");
                        this._pushTimer = setTimeout(() => this._pushNow(), 1000);
                    } catch (pullErr) {
                        SEED!.warn("Auto-pull after conflict failed:", (pullErr as Error).message);
                    }
                } else if (this._failureCount >= this.MAX_CONSECUTIVE_FAILURES) {
                    SEED!.warn("Too many sync failures; pausing auto-sync until next page load.");
                    this.stop();
                } else {
                    const backoff = Math.min(5000 * Math.pow(3, this._failureCount - 1), 60000);
                    SEED!.log("Retrying push in", Math.round(backoff / 1000), "s");
                    this._pushTimer = setTimeout(() => this._pushNow(), backoff);
                }
            } finally {
                this._inFlight = false;
            }
        },

        async _pullNow(): Promise<void> {
            if (!SyncService!.isConfigured()) return;
            if (!Storage!.get("sync.auto", true)) return;

            let anythingChanged = false;
            try {
                const res = await SyncService!.pull();
                if (res.changed) SEED!.log("Auto-pull brought in v" + res.version);
            } catch (err) {
                SEED!.warn("Auto-pull failed:", (err as Error).message);
            }

            if (Storage!.get("sync.entitySyncEnabled", true)) {
                try {
                    const res = await EntitySync!.pullAll();
                    if (res && res.pulled > 0) anythingChanged = true;
                } catch (e) {
                    SEED!.warn("EntitySync pull failed:", (e as Error).message);
                }
            }

            if (anythingChanged) {
                window.dispatchEvent(new CustomEvent("seed:sync-pulled"));
            }
        },
    };

    window.addEventListener("seed:storage-changed", () => {
        SyncScheduler.schedule();
    });

    Core.SyncScheduler = SyncScheduler;
})();