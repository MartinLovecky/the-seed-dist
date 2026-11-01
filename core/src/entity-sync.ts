// core/src/entity-sync.ts
export { };

import type {
    EntitySyncApi,
    SyncableModule,
    SyncItem,
    SyncPushResult,
    SyncPullResult,
} from "./types";

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const Storage = Core.Storage;
    if (!Storage) {
        console.error("[EntitySync] Storage not loaded — aborting");
        return;
    }

    type CursorMap = Record<string, number>;

    const EntitySync: EntitySyncApi & {
        _cursors: CursorMap | null;
        _inFlight: boolean;
        _chain: Promise<unknown>;
        _serialize<T>(fn: () => Promise<T>): Promise<T>;
        _loadCursors(): CursorMap;
        _saveCursor(entity: string, cursor: number): void;
        _syncableModules(): SyncableModule[];
        _collectModule(mod: SyncableModule): SyncItem[] | null;
    } = {
        _cursors: null,
        _inFlight: false,
        _chain: Promise.resolve(),

        _serialize<T>(fn: () => Promise<T>): Promise<T> {
            const next = this._chain.then(fn, fn);
            this._chain = next.catch(() => { });
            return next;
        },

        _loadCursors(): CursorMap {
            if (this._cursors) return this._cursors;
            this._cursors = (Storage!.get("sync.entityCursors", {}) || {}) as CursorMap;
            return this._cursors;
        },

        _saveCursor(entity: string, cursor: number): void {
            this._cursors = this._cursors || {};
            this._cursors[entity] = cursor;
            Storage!.set("sync.entityCursors", this._cursors);
        },

        ownedKeys(): Set<string> {
            const out = new Set<string>();
            for (const mod of this._syncableModules()) {
                const keys = mod.sync.keys;
                if (!Array.isArray(keys)) continue;
                for (const k of keys) out.add(k);
            }
            out.add("bobTheBuilder.ucs");
            out.add("bobTheBuilder.queues");
            return out;
        },

        cursorOf(entity: string): number {
            return this._loadCursors()[entity] || 0;
        },

        _syncableModules(): SyncableModule[] {
            const Modules = Core.Modules as
                | { registry: { values(): IterableIterator<unknown> } }
                | undefined;
            if (!Modules) return [];
            const out: SyncableModule[] = [];
            for (const mod of Modules.registry.values()) {
                const m = mod as Partial<SyncableModule>;
                if (
                    m &&
                    m.id &&
                    m.sync &&
                    typeof m.sync.entity === "string" &&
                    typeof m.sync.keyOf === "function" &&
                    typeof m.sync.collect === "function"
                ) {
                    out.push(m as SyncableModule);
                }
            }
            return out;
        },

        async pushAll(): Promise<{ pushed: number; skipped: number }> {
            if (!Core.SyncService?.isConfigured()) {
                return { pushed: 0, skipped: 0 };
            }
            return this._serialize(async () => {
                let pushed = 0;
                let skipped = 0;
                this._loadCursors();
                for (const mod of this._syncableModules()) {
                    const items = this._collectModule(mod);
                    if (!items) { skipped++; continue; }
                    try {
                        const res: SyncPushResult = await Core.SyncService!.pushEntity(
                            mod.sync.entity,
                            items,
                            this.cursorOf(mod.sync.entity),
                        );
                        this._saveCursor(mod.sync.entity, res.cursor);
                        pushed++;
                    } catch (err) {
                        Core.SEED?.warn(
                            `EntitySync push failed for ${mod.sync.entity}:`,
                            (err as Error).message,
                        );
                    }
                }
                return { pushed, skipped };
            });
        },

        async pullAll(): Promise<{ pulled: number }> {
            if (!Core.SyncService?.isConfigured()) return { pulled: 0 };
            return this._serialize(async () => {
                let pulled = 0;
                this._loadCursors();
                for (const mod of this._syncableModules()) {
                    const entity = mod.sync.entity;
                    try {
                        const res: SyncPullResult = await Core.SyncService!.pullEntity(
                            entity,
                            this.cursorOf(entity),
                        );
                        if (res.items && res.items.length) {
                            const entities = res.items.map((it: SyncItem) => it.data);
                            if (res.full && typeof mod.sync.onFullPull === "function") {
                                mod.sync.onFullPull(entities);
                            } else if (typeof mod.sync.apply === "function") {
                                mod.sync.apply(entities);
                            } else {
                                continue;
                            }
                            this._saveCursor(entity, res.cursor);
                            pulled++;
                        }
                    } catch (err) {
                        Core.SEED?.warn(
                            `EntitySync pull failed for ${entity}:`,
                            (err as Error).message,
                        );
                    }
                }
                return { pulled };
            });
        },

        _collectModule(mod: SyncableModule): SyncItem[] | null {
            if (typeof mod.sync.keyOf !== "function" ||
                typeof mod.sync.collect !== "function") {
                return null;
            }
            let collected: unknown[];
            try {
                collected = mod.sync.collect();
            } catch (err) {
                Core.SEED?.warn(
                    `EntitySync collect failed for ${mod.sync.entity}:`,
                    err,
                );
                return null;
            }
            if (!Array.isArray(collected) || collected.length === 0) return null;

            const items: SyncItem[] = [];
            for (const row of collected) {
                let key: string;
                try {
                    key = mod.sync.keyOf(row);
                } catch (err) {
                    Core.SEED?.warn(
                        `EntitySync keyOf threw for ${mod.sync.entity}:`,
                        err,
                    );
                    continue;
                }
                if (!key) continue;

                // ── Validace tvaru podle entity ────────────────────
                if (mod.sync.entity === "blueprint") {
                    const steps = (row as { steps?: unknown }).steps;
                    if (!Array.isArray(steps)) {
                        Core.SEED?.warn(
                            `EntitySync: blueprint "${key}" has non-array steps, skipping`,
                            row,
                        );
                        continue;
                    }
                }

                items.push({ key, data: row });
            }
            return items.length ? items : null;
        },
    };

    Core.EntitySync = EntitySync;
})();