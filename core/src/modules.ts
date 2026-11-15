// core/src/modules.ts
export { };

export type SupportedLang = "cs" | "en" | string;

export interface ModuleI18n {
    languages: SupportedLang[];
    labels?: Record<SupportedLang, string>;
}

export interface ModuleTowerDef {
    side: string;
    label: string;
    icon?: string;
    onClick?: () => void;
}

export interface ModuleDefinition {
    id: string;
    title?: string;
    group?: string;
    description?: string;
    defaultEnabled?: boolean;
    init?(): void;
    run?(ctx: unknown): void;
    when?(ctx: unknown): boolean;
    onEnable?(): void;
    onDisable?(): void;
    destroy?(): void;
    tower?: ModuleTowerDef;
    i18n?: ModuleI18n;
}

export interface Settings {
    ui: { compactButton: boolean };
    modules: Record<string, boolean>;
    _moduleData?: Record<string, Record<string, unknown>>;
}

export interface ModulesApi {
    registry: Map<string, ModuleDefinition>;
    settingsKey: string;
    defaultSettings: Settings;
    settings(): Settings;
    saveSettings(next: Settings): void;
    isEnabled(id: string): boolean;
    setEnabled(id: string, enabled: boolean): boolean;
    toggle(id: string): boolean;
    destroy(id: string): void;
    getModuleData<T = unknown>(moduleId: string, key: string, fallback: T): T;
    setModuleData(moduleId: string, key: string, value: unknown): void;
    register(def: ModuleDefinition): void;
    initAll(): void;
    runAll(ctx: unknown): void;
}

(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const { Storage, SEED } = Core;
    if (!Storage || !SEED) {
        console.error("[Modules] Storage or SEED not loaded — aborting");
        return;
    }

    const Modules: ModulesApi & {
        _cachedSettings: Settings | null;
        _loadSettings(): void;
        _mergeDefaults(s: Partial<Settings> | null): Settings;
    } = {
        registry: new Map<string, ModuleDefinition>(),
        settingsKey: "settings",
        defaultSettings: { ui: { compactButton: true }, modules: {} },

        _cachedSettings: null,

        _loadSettings(): void {
            const raw = Storage!.get<Partial<Settings> | null>(this.settingsKey, null);
            this._cachedSettings = raw
                ? this._mergeDefaults(raw)
                : structuredClone(this.defaultSettings);
        },

        settings(): Settings {
            if (!this._cachedSettings) this._loadSettings();
            return this._cachedSettings!;
        },

        saveSettings(next: Settings): void {
            this._cachedSettings = this._mergeDefaults(next);
            Storage!.set(this.settingsKey, this._cachedSettings);
        },

        isEnabled(id: string): boolean {
            const s = this.settings();
            const val = s.modules[id];
            const def = this.registry.get(id)?.defaultEnabled ?? false;
            return typeof val === "boolean" ? val : def;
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
            // Lazy lookup — Tower is defined later in the bundle
            // (core/ui group). When runAll runs at boot, it's already there.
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

        _mergeDefaults(s: Partial<Settings> | null): Settings {
            const out = structuredClone(this.defaultSettings);
            if (s && typeof s === "object") {
                if (s.ui && typeof s.ui === "object") out.ui = { ...out.ui, ...s.ui };
                if (s.modules && typeof s.modules === "object")
                    out.modules = { ...out.modules, ...s.modules };
                if (s._moduleData && typeof s._moduleData === "object")
                    out._moduleData = { ...s._moduleData };
            }
            return out;
        },
    };

    // Invalidate the settings cache when the user nukes storage.
    window.addEventListener("seed:storage-cleared", () => {
        Modules._cachedSettings = null;
    });

    Core.Modules = Modules;
})();