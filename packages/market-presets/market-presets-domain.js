// packages/market-presets/market-presets-domain.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const RAW_KEY = "market_custom_presets_v2";

    const DEFAULT_PRESETS = Object.freeze([
        { id: "reset", label: "Reset", isAll: false, enabled: true, stone: 0, wood: 0, ore: 0 },
        { id: "all", label: "All", isAll: true, enabled: true, stone: 0, wood: 0, ore: 0 },
        { id: "1k", label: "1K", isAll: false, enabled: true, stone: 1000, wood: 1000, ore: 1000 },
        { id: "5k", label: "5K", isAll: false, enabled: true, stone: 5000, wood: 5000, ore: 5000 },
        { id: "10k", label: "10K", isAll: false, enabled: true, stone: 10000, wood: 10000, ore: 10000 },
        { id: "50k", label: "50K", isAll: false, enabled: true, stone: 50000, wood: 50000, ore: 50000 },
        { id: "100k", label: "100K", isAll: false, enabled: true, stone: 100000, wood: 100000, ore: 100000 },
        { id: "200k", label: "200K", isAll: false, enabled: true, stone: 200000, wood: 200000, ore: 200000 },
    ]);

    const DEFAULT_PRESET_ID = "1k";

    function cloneDefaults() {
        return DEFAULT_PRESETS.map(p => ({ ...p }));
    }

    function normalize(arr) {
        if (!Array.isArray(arr)) return cloneDefaults();
        if (arr.length === 0) return cloneDefaults();

        let out = arr.slice();
        if (!out.some(p => p.id === "reset")) {
            out.unshift({ id: "reset", label: "Reset", isAll: false, enabled: true, stone: 0, wood: 0, ore: 0 });
        }
        return out;
    }

    /**
     * Create a domain instance.
     *
     * @param {Object} deps
     * @param {Object} deps.kv  - Storage-like interface (getItem/setItem) — will be
     *                            a plain KV adapter, not SEED's namespaced Storage.
     * @param {Function} deps.emit - callback to signal "presets changed"
     */
    function createMarketPresetsDomain({ kv, emit }) {
        function load() {
            try {
                const raw = kv.getItem(RAW_KEY);
                if (!raw) return cloneDefaults();
                let parsed = JSON.parse(raw);
                if (typeof parsed === "string") parsed = JSON.parse(parsed);
                const arr = Array.isArray(parsed) ? parsed : Object.values(parsed || {});
                return normalize(arr);
            } catch (e) {
                Core.SEED.warn("[MarketPresets] load failed:", e);
                return cloneDefaults();
            }
        }

        function save(data) {
            try {
                kv.setItem(RAW_KEY, JSON.stringify(data));
            } catch (e) {
                Core.SEED.warn("[MarketPresets] save failed:", e);
            }
            if (typeof emit === "function") emit();
        }

        return {
            RAW_KEY,
            DEFAULT_PRESET_ID,

            load,
            save,

            /** Return preset by id, with fallbacks. */
            find(id) {
                const list = load();
                return list.find(p => p.id === id)
                    || list.find(p => p.id === DEFAULT_PRESET_ID)
                    || list.find(p => !p.isAll)
                    || null;
            },

            /** Return enabled presets only (for the in-game button bar). */
            enabled() {
                return load().filter(p => p.enabled !== false);
            },

            /** Mutate-in-place helper: apply a change, save, emit. */
            update(id, patch) {
                const list = load();
                const idx = list.findIndex(p => p.id === id);
                if (idx < 0) return false;
                list[idx] = { ...list[idx], ...patch };
                save(list);
                return true;
            },

            toggle(id) {
                const list = load();
                const idx = list.findIndex(p => p.id === id);
                if (idx < 0) return false;
                list[idx].enabled = !list[idx].enabled;
                save(list);
                return true;
            },

            remove(id) {
                const list = load();
                const idx = list.findIndex(p => p.id === id);
                if (idx < 0) return false;
                list.splice(idx, 1);
                save(list);
                return true;
            },

            add(preset) {
                const list = load();
                list.push(preset);
                save(list);
                return preset;
            },

            newId() {
                return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
            },
        };
    }

    Core.Features = Core.Features || {};
    Core.Features.createMarketPresetsDomain = createMarketPresetsDomain;
})();