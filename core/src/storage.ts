// core/src/storage.ts
export { };

import type { StorageApi } from "./types";
import { IDENTITY_KEYS } from "./identity";

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const { SEED, Identity } = Core;
    if (!SEED || !Identity) {
        console.error("[Storage] SEED or Identity not loaded — aborting");
        return;
    }

    // Emitted whenever a namespaced key changes.
    function emitChanged(k: string): void {
        window.dispatchEvent(new CustomEvent("seed:storage-changed", {
            detail: { key: k },
        }));
    }

    const Storage: StorageApi = {
        key(k: string): string {
            return `${SEED!.prefix}${Identity!.syncNamespace()}:${k}`;
        },

        keys(): string[] {
            const prefix = `${SEED!.prefix}${Identity!.syncNamespace()}:`;
            const out: string[] = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(prefix)) out.push(key);
            }
            return out;
        },

        get<T = unknown>(k: string, fallback: T): T {
            const raw = localStorage.getItem(this.key(k));
            if (raw == null) return fallback;
            try {
                return JSON.parse(raw) as T;
            } catch (e) {
                SEED!.warn(`Storage parse failed for "${k}"`, e);
                return fallback;
            }
        },

        set(k: string, value: unknown): void {
            if (value === undefined) {
                this.del(k);
                return;
            }
            try {
                const json = JSON.stringify(value);
                localStorage.setItem(this.key(k), json);
                emitChanged(k);
            } catch (e) {
                SEED!.warn("Storage set failed:", e);
            }
        },

        del(k: string): void {
            try {
                localStorage.removeItem(this.key(k));
                emitChanged(k);
            } catch { /* ignore */ }
        },

        moduleOf(key: string): string {
            const ns = Identity!.syncNamespace();
            const prefix = `${SEED!.prefix}${ns}:`;
            if (!key.startsWith(prefix)) return "other";
            const shortKey = key.slice(prefix.length);
            const dot = shortKey.indexOf(".");
            return dot > 0 ? shortKey.slice(0, dot) : shortKey;
        },

        entries(): [string, string | null][] {
            return this.keys().map(
                (key) => [key, localStorage.getItem(key)] as [string, string | null],
            );
        },

        // ── Raw (import / migration / devtools only) ───────────

        rawGet(key: string): string | null {
            return localStorage.getItem(key);
        },

        rawSet(key: string, value: string): void {
            localStorage.setItem(key, value);
            const nsPrefix = `${SEED!.prefix}${Identity!.syncNamespace()}:`;
            if (key.startsWith(nsPrefix)) {
                emitChanged(key.slice(nsPrefix.length));
            }
        },

        rawDel(key: string): void {
            localStorage.removeItem(key);
            const nsPrefix = `${SEED!.prefix}${Identity!.syncNamespace()}:`;
            if (key.startsWith(nsPrefix)) {
                emitChanged(key.slice(nsPrefix.length));
            }
        },

        clear(): void {
            const prefix = `${SEED!.prefix}${Identity!.syncNamespace()}:`;
            for (let i = localStorage.length - 1; i >= 0; i--) {
                const k = localStorage.key(i);
                if (k && k.startsWith(prefix)) localStorage.removeItem(k);
            }
            window.dispatchEvent(new CustomEvent("seed:storage-cleared"));
        },

        export(): Record<string, string | null> {
            const data: Record<string, string | null> = {};
            for (const key of this.keys()) {
                data[key] = localStorage.getItem(key);
            }
            return data;
        },

        import(data: Record<string, unknown>): void {
            const nsPrefix = `${SEED!.prefix}${Identity!.syncNamespace()}:`;
            for (const [key, value] of Object.entries(data)) {
                if (typeof value !== "string") continue;
                if (!key.startsWith(SEED!.prefix)) continue;
                if (IDENTITY_KEYS.has(key)) continue;

                let shortKey: string;
                if (key.startsWith(nsPrefix)) {
                    shortKey = key.slice(nsPrefix.length);
                } else {
                    const rest = key.slice(SEED!.prefix.length);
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

    Core.Storage = Storage;
})();