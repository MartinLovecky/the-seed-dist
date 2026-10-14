// packages/core/src/entity-sync.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const { Storage } = Core;

    Core.EntitySync = {
        _cursors: null,
        _inFlight: false,
        _chain: Promise.resolve(),

        _serialize(fn) {
            const next = this._chain.then(fn, fn);
            this._chain = next.catch(() => { });
            return next;
        },

        _loadCursors() {
            if (this._cursors) return this._cursors;
            this._cursors = Storage.get("sync.entityCursors", {}) || {};
            return this._cursors;
        },

        _saveCursor(entity, cursor) {
            this._cursors = this._cursors || {};
            this._cursors[entity] = cursor;
            Storage.set("sync.entityCursors", this._cursors);
        },

        ownedKeys() {
            const out = new Set();
            for (const mod of this._syncableModules()) {
                const keys = mod.sync.keys;
                if (!Array.isArray(keys)) continue;
                for (const k of keys) out.add(k);
            }
            return out;
        },

        cursorOf(entity) {
            return this._loadCursors()[entity] || 0;
        },

        _syncableModules() {
            const Modules = Core.Modules;
            if (!Modules) return [];
            const out = [];
            for (const mod of Modules.registry.values()) {
                if (mod.sync && typeof mod.sync.entity === "string") {
                    out.push(mod);
                }
            }
            return out;
        },

        async pushAll() {
            if (!Core.SyncService.isConfigured()) return { pushed: 0, skipped: 0 };
            return this._serialize(async () => {
                let pushed = 0, skipped = 0;
                this._loadCursors();
                for (const mod of this._syncableModules()) {
                    const items = this._collectModule(mod);
                    if (!items) { skipped++; continue; }
                    try {
                        const res = await Core.SyncService.pushEntity(
                            mod.sync.entity,
                            items,
                            this.cursorOf(mod.sync.entity),
                        );
                        this._saveCursor(mod.sync.entity, res.cursor);
                        pushed++;
                    } catch (err) {
                        Core.SEED.warn(
                            `EntitySync push failed for ${mod.sync.entity}:`,
                            err.message,
                        );
                    }
                }
                return { pushed, skipped };
            });
        },

        async pullAll() {
            if (!Core.SyncService.isConfigured()) return { pulled: 0 };
            return this._serialize(async () => {
                let pulled = 0;
                this._loadCursors();
                for (const mod of this._syncableModules()) {
                    const entity = mod.sync.entity;
                    try {
                        const res = await Core.SyncService.pullEntity(
                            entity,
                            this.cursorOf(entity),
                        );
                        if (res.items && res.items.length) {
                            const entities = res.items.map(it => it.data);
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
                        Core.SEED.warn(`EntitySync pull failed for ${entity}:`, err.message);
                    }
                }
                return { pulled };
            });
        },

        _collectModule(mod) {
            if (typeof mod.sync.keyOf !== "function" || typeof mod.sync.collect !== "function") {
                return null;
            }
            let collected;
            try {
                collected = mod.sync.collect();
            } catch (err) {
                Core.SEED.warn(`EntitySync collect failed for ${mod.sync.entity}:`, err);
                return null;
            }
            if (!Array.isArray(collected) || collected.length === 0) return null;

            const items = [];
            for (const row of collected) {
                let key;
                try {
                    key = mod.sync.keyOf(row);
                } catch (err) {
                    Core.SEED.warn(`EntitySync keyOf threw for ${mod.sync.entity}:`, err);
                    continue;
                }
                if (!key) continue;
                items.push({ key, data: row });
            }
            return items.length ? items : null;
        },
    };
})();