// packages/core/src/storage.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const { SEED, Identity } = Core;

    // Emitted whenever a namespaced (non-sync) key changes.
    // SyncScheduler (loaded later) subscribes to this.
    function emitChanged(k) {
        if (k.startsWith("sync.")) return;
        window.dispatchEvent(new CustomEvent("seed:storage-changed", {
            detail: { key: k },
        }));
    }

    Core.Storage = {
        key(k) {
            return `${SEED.prefix}${Identity.syncNamespace()}:${k}`;
        },

        keys() {
            const prefix = `${SEED.prefix}${Identity.syncNamespace()}:`;
            return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
                .filter(key => key && key.startsWith(prefix));
        },

        get(k, fallback) {
            try {
                const raw = localStorage.getItem(this.key(k));
                if (raw == null) return fallback;
                return JSON.parse(raw);
            } catch {
                return fallback;
            }
        },

        set(k, value) {
            try {
                if (k === "settlementOrder" && typeof value === "string") {
                    try {
                        const parsed = JSON.parse(value);
                        if (Array.isArray(parsed)) value = parsed;
                    } catch { }
                }
                localStorage.setItem(this.key(k), JSON.stringify(value));
                emitChanged(k);
            } catch (e) {
                SEED.warn("Storage set failed:", e);
            }
        },

        del(k) {
            try {
                localStorage.removeItem(this.key(k));
                emitChanged(k);
            } catch { }
        },

        moduleOf(key) {
            const ns = Identity.syncNamespace();
            const prefix = `${SEED.prefix}${ns}:`;
            if (!key.startsWith(prefix)) return "other";
            const shortKey = key.slice(prefix.length);
            const dot = shortKey.indexOf(".");
            return dot > 0 ? shortKey.slice(0, dot) : shortKey;
        },

        entries() {
            return this.keys().map(key => [key, localStorage.getItem(key)]);
        },

        rawGet(key) {
            return localStorage.getItem(key);
        },

        rawSet(key, value) {
            localStorage.setItem(key, value);
            // Only fire the "namespaced change" event for our own keys.
            const nsPrefix = `${SEED.prefix}${Identity.syncNamespace()}:`;
            if (key.startsWith(nsPrefix)) {
                emitChanged(key.slice(nsPrefix.length));
            }
        },

        rawDel(key) {
            localStorage.removeItem(key);
            const nsPrefix = `${SEED.prefix}${Identity.syncNamespace()}:`;
            if (key.startsWith(nsPrefix)) {
                emitChanged(key.slice(nsPrefix.length));
            }
        },

        clear() {
            this.keys().forEach(key => localStorage.removeItem(key));
            window.dispatchEvent(new CustomEvent("seed:storage-cleared"));
        },

        export() {
            const data = {};
            this.entries().forEach(([key, value]) => {
                data[key] = value;
            });
            return data;
        },

        import(data) {
            const nsPrefix = `${SEED.prefix}${Identity.syncNamespace()}:`;
            for (const [key, value] of Object.entries(data)) {
                if (typeof value !== "string") continue;
                if (!key.startsWith(SEED.prefix)) continue;
                if (key === "SEED:gamePlayerId" || key === "SEED:deviceSecret") continue;

                let shortKey;
                if (key.startsWith(nsPrefix)) {
                    shortKey = key.slice(nsPrefix.length);
                } else {
                    const rest = key.slice(SEED.prefix.length);
                    const firstColon = rest.indexOf(":");
                    const secondColon = firstColon >= 0 ? rest.indexOf(":", firstColon + 1) : -1;
                    if (secondColon < 0) continue;
                    shortKey = rest.slice(secondColon + 1);
                }
                if (!shortKey) continue;

                this.rawSet(`${nsPrefix}${shortKey}`, value);
            }
        },
    };
})();