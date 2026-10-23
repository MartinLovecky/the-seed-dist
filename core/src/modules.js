// core/src/modules.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const { Storage, SEED } = Core;

    Core.Modules = {
        registry: new Map(),
        settingsKey: "settings",
        defaultSettings: { ui: { compactButton: true }, modules: {} },

        _cachedSettings: null,

        _loadSettings() {
            const raw = Storage.get(this.settingsKey, null);
            this._cachedSettings = raw
                ? this._mergeDefaults(raw)
                : structuredClone(this.defaultSettings);
        },

        settings() {
            if (!this._cachedSettings) this._loadSettings();
            return this._cachedSettings;
        },

        saveSettings(next) {
            this._cachedSettings = this._mergeDefaults(next);
            Storage.set(this.settingsKey, this._cachedSettings);
        },

        isEnabled(id) {
            const s = this.settings();
            const val = s.modules[id];
            const def = this.registry.get(id)?.defaultEnabled ?? false;
            return typeof val === "boolean" ? val : def;
        },

        setEnabled(id, enabled) {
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
                SEED.error(`Module "${id}" lifecycle failed`, err);
            }

            return true;
        },

        toggle(id) {
            return this.setEnabled(id, !this.isEnabled(id));
        },

        destroy(id) {
            const mod = this.registry.get(id);
            if (!mod) return;

            try { mod.destroy?.(); } catch (err) {
                SEED.error(`Module "${id}" destroy failed`, err);
            }

            if (this.isEnabled(id)) {
                try { mod.onDisable?.(); } catch (err) {
                    SEED.error(`Module "${id}" onDisable during destroy failed`, err);
                }
                const s = this.settings();
                delete s.modules[id];
                this.saveSettings(s);
            }

            this.registry.delete(id);
            SEED.log(`Module "${id}" destroyed`);
        },

        getModuleData(moduleId, key, fallback) {
            const s = this.settings();
            const store = s._moduleData || {};
            const mod = store[moduleId];
            if (!mod || !(key in mod)) return fallback;
            return mod[key];
        },

        setModuleData(moduleId, key, value) {
            const s = this.settings();
            if (!s._moduleData) s._moduleData = {};
            if (!s._moduleData[moduleId]) s._moduleData[moduleId] = {};
            s._moduleData[moduleId][key] = value;
            this.saveSettings(s);
        },

        register(def) {
            if (!def || !def.id) throw new Error("Module missing id");
            const normalized = {
                group: "other",
                defaultEnabled: false,
                ...def,
            };
            this.registry.set(def.id, normalized);
        },

        initAll() {
            for (const mod of this.registry.values()) {
                if (typeof mod.init === "function") {
                    try { mod.init(); } catch (err) {
                        SEED.error(`Module "${mod.id}" init failed`, err);
                    }
                }
            }
        },

        runAll(ctx) {
            // Lazy lookup — Tower is defined later in the bundle
            // (core/ui group). When runAll runs at boot, it's already there.
            const Tower = Core.Tower;
            for (const mod of this.registry.values()) {
                if (Tower && mod.tower) {
                    if (this.isEnabled(mod.id)) Tower.register(mod.tower);
                    else Tower.unregister(mod.tower.label, mod.tower.side);
                }
                if (!this.isEnabled(mod.id)) continue;
                if (typeof mod.when === "function" && !mod.when(ctx)) continue;
                try { mod.run?.(ctx); } catch (err) {
                    SEED.error(`Module "${mod.id}" run failed`, err);
                }
            }
        },

        _mergeDefaults(s) {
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
    // (Previously this lived in core/events.js.)
    window.addEventListener("seed:storage-cleared", () => {
        Core.Modules._cachedSettings = null;
    });
})();