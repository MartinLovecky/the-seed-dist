// packages/features/market-presets/index.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    function createMarketPresetsFeature({ adapter, kv }) {
        const domain = Core.Features.createMarketPresetsDomain({
            kv,
            emit: () => {
                // On any domain change, rebuild the button bar (if mounted).
                rebuildBar();
                // Fire a DOM event so listeners in main.js (e.g. cross-module) can react.
                window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
            },
        });

        let unmountBar = null;
        let unmountSettlement = null;
        let started = false;

        function applyPreset(id) {
            const p = domain.find(id);
            if (!p) return;

            let s, w, o;
            if (p.isAll) {
                [s, w, o] = adapter.getAvailableResources();
                if (!s && !w && !o) {
                    const cap = adapter.getDonkeyCapacity();
                    if (cap > 0) {
                        const each = Math.floor(cap / 3);
                        s = each; w = each; o = cap - each - each;
                    }
                }
            } else {
                s = p.stone || 0;
                w = p.wood || 0;
                o = p.ore || 0;
            }

            const [S, W, O] = adapter.showAllResources(s, w, o);
            adapter.applyResources(S, W, O);
            adapter.highlightActivePreset(p.id);

            // Adapter-local preference: remember this as last applied.
            try { kv.setItem("marketPresets.lastPresetId", p.id); } catch { }
        }

        function rebuildBar() {
            if (!unmountBar) return;
            unmountBar();
            unmountBar = adapter.mountButtonBar(domain.enabled(), applyPreset);
        }

        function tick() {
            if (started) return;
            started = true;

            const presets = domain.enabled();
            unmountBar = adapter.mountButtonBar(presets, applyPreset);

            if (typeof adapter.wireSettlementDropdown === "function") {
                unmountSettlement = adapter.wireSettlementDropdown() || (() => { });
            }

            // If inputs are empty, apply last preset.
            const inputs = adapter.findSendInputs();
            if (inputs.length === 3) {
                let lastPreset = "1k";
                try { lastPreset = kv.getItem("marketPresets.lastPresetId") || "1k"; } catch { }
                const allEmpty = inputs.every(i => !parseInt(String(i.value || "0"), 10));
                if (allEmpty) {
                    setTimeout(() => applyPreset(lastPreset), 150);
                    setTimeout(() => applyPreset(lastPreset), 900);
                }
            }
        }

        function destroy() {
            if (unmountBar) { try { unmountBar(); } catch { } unmountBar = null; }
            if (unmountSettlement) { try { unmountSettlement(); } catch { } unmountSettlement = null; }
            started = false;
        }

        return { tick, destroy, domain };
    }

    Core.Features = Core.Features || {};
    Core.Features.createMarketPresetsFeature = createMarketPresetsFeature;
})();