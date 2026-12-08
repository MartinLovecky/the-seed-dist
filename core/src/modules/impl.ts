// core/src/modules/impl.ts
export { };

import type {
    StorageApi,
    SeedLogger,
    ModuleDefinition,
    ModulesApi,
    ModuleTowerDef,
    Settings,
} from "../types";

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const Storage: StorageApi | undefined = Core.Storage;
    const SEED: SeedLogger | undefined = Core.SEED;
    if (!Storage || !SEED) {
        console.error("[Modules] Storage or SEED not loaded — aborting");
        return;
    }

    const settingsKey = "settings";
    const defaultSettings: Settings = { ui: { compactButton: true }, modules: {} };
    let cachedSettings: Settings | null = null;

    function mergeDefaults(s: Partial<Settings> | null): Settings {
        const out: Settings = { ...structuredClone(defaultSettings), ...(s ?? {}) };
        out.ui = { ...defaultSettings.ui, ...(s?.ui ?? {}) };
        out.modules = { ...(s?.modules ?? {}) };
        if (s?._moduleData) out._moduleData = { ...s._moduleData };
        return out;
    }

    function loadSettings(): void {
        const raw = Storage!.get<Partial<Settings> | null>(settingsKey, null);
        cachedSettings = raw
            ? mergeDefaults(raw)
            : structuredClone(defaultSettings);
    }

    const Modules: ModulesApi = {
        registry: new Map<string, ModuleDefinition>(),
        settingsKey,
        defaultSettings,

        settings(): Settings {
            if (!cachedSettings) loadSettings();
            return cachedSettings!;
        },

        saveSettings(next: Settings): void {
            cachedSettings = mergeDefaults(next);
            Storage!.set(settingsKey, cachedSettings);
        },

        invalidateCache(): void {
            cachedSettings = null;
        },

        isEnabled(id: string): boolean {
            const s = this.settings();
            const val = s.modules[id];
            const def = this.registry.get(id)?.defaultEnabled ?? false;
            return typeof val === "boolean" ? val : def;
        },

        migrateModuleId(oldId: string, newId: string): boolean {
            const s = this.settings();
            let changed = false;

            const store = s._moduleData;
            if (store?.[oldId]) {
                // new id wins on key collision, same policy as Identity._migrateNamespace
                store[newId] = { ...store[oldId], ...(store[newId] ?? {}) };
                delete store[oldId];
                changed = true;
            }
            if (oldId in s.modules) {
                if (!(newId in s.modules)) s.modules[newId] = s.modules[oldId]!;
                delete s.modules[oldId];
                changed = true;
            }
            if (changed) this.saveSettings(s);
            return changed;
        },

        setEnabled(id: string, enabled: boolean): boolean {
            const mod = this.registry.get(id);
            if (!mod) return false;

            const next = Boolean(enabled);
            const prev = this.isEnabled(id);
            if (prev === next) return false;

            const s = this.settings();
            s.modules[id] = next;
            this.saveSettings(s);

            try {
                if (next) mod.onEnable?.();
                else mod.onDisable?.();
            } catch (err) {
                SEED!.error(`Module "${id}" lifecycle failed`, err);
            }

            return true;
        },

        toggle(id: string): boolean {
            return this.setEnabled(id, !this.isEnabled(id));
        },

        destroy(id: string): void {
            const mod = this.registry.get(id);
            if (!mod) return;

            try { mod.destroy?.(); } catch (err) {
                SEED!.error(`Module "${id}" destroy failed`, err);
            }

            const Tower = Core.Tower as
                | { unregister(label: string, side: string): void }
                | undefined;
            if (Tower && mod.tower) Tower.unregister(mod.tower.label, mod.tower.side);

            if (this.isEnabled(id)) {
                try { mod.onDisable?.(); } catch (err) {
                    SEED!.error(`Module "${id}" onDisable during destroy failed`, err);
                }
                const s = this.settings();
                delete s.modules[id];
                this.saveSettings(s);
            }

            this.registry.delete(id);
            SEED!.log(`Module "${id}" destroyed`);
        },

        getModuleData<T = unknown>(moduleId: string, key: string, fallback: T): T {
            const s = this.settings();
            const store = s._moduleData || {};
            const mod = store[moduleId];
            if (!mod || !(key in mod)) return fallback;
            return mod[key] as T;
        },

        setModuleData(moduleId: string, key: string, value: unknown): void {
            const s = this.settings();
            if (!s._moduleData) s._moduleData = {};
            if (!s._moduleData[moduleId]) s._moduleData[moduleId] = {};
            s._moduleData[moduleId][key] = value;
            this.saveSettings(s);
        },

        register(def: ModuleDefinition): void {
            if (!def || !def.id) throw new Error("Module missing id");
            const normalized: ModuleDefinition = {
                group: "other",
                defaultEnabled: false,
                ...def,
            };
            this.registry.set(def.id, normalized);
        },

        initAll(): void {
            for (const mod of this.registry.values()) {
                if (typeof mod.init === "function") {
                    try { mod.init(); } catch (err) {
                        SEED!.error(`Module "${mod.id}" init failed`, err);
                    }
                }
            }
        },

        runAll(ctx: unknown): void {
            // Lazy lookup — Tower is defined later in the bundle.
            const Tower = Core.Tower as
                | {
                    register(def: ModuleTowerDef): void;
                    unregister(label: string, side: string): void;
                }
                | undefined;
            for (const mod of this.registry.values()) {
                if (Tower && mod.tower) {
                    if (this.isEnabled(mod.id)) Tower.register(mod.tower);
                    else Tower.unregister(mod.tower.label, mod.tower.side);
                }
                if (!this.isEnabled(mod.id)) continue;
                if (typeof mod.when === "function" && !mod.when(ctx)) continue;
                try { mod.run?.(ctx); } catch (err) {
                    SEED!.error(`Module "${mod.id}" run failed`, err);
                }
            }
        },
    };

    // Invalidate on storage clear — one canonical path.
    window.addEventListener("seed:storage-cleared", () => Modules.invalidateCache());
    window.addEventListener("seed:identity-changed", () => Modules.invalidateCache());
    window.addEventListener("seed:storage-changed", (e) => {
        if ((e as CustomEvent<{ key: string }>).detail?.key === settingsKey) {
            cachedSettings = null;
        }
    });
    Core.Modules = Modules;
})();