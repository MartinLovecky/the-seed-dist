// packages/market-presets/market-presets-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    function createMarketPresetsFeature({ adapter, kv }) {
        const domain = Core.Features.createMarketPresetsDomain({
            kv,
            emit: () => {
                rebuildBar();
                window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
            },
        });

        // All unmount functions collected here so destroy() cleans everything.
        const _unmounts = [];
        function track(fn) {
            if (typeof fn === "function") _unmounts.push(fn);
        }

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

            try { kv.setItem("marketPresets.lastPresetId", p.id); } catch { }
        }

        function rebuildBar() {
            // Remove old bar row, then remount fresh.
            document.getElementById("kes-market-presets")?.closest("tr")?.remove();
            track(adapter.mountButtonBar(domain.enabled(), applyPreset));
        }

        function tick() {
            if (started) return;
            started = true;

            track(adapter.mountButtonBar(domain.enabled(), applyPreset));

            if (typeof adapter.wireSettlementDropdown === "function") {
                track(adapter.wireSettlementDropdown());
            }
            if (typeof adapter.addSearchFilterToSettlementSelect === "function") {
                track(adapter.addSearchFilterToSettlementSelect());
            }
            if (typeof adapter.aliasAndSortDropdown === "function") {
                track(adapter.aliasAndSortDropdown());
            }
            if (typeof adapter.wireTargetSaveAndPrefill === "function") {
                track(adapter.wireTargetSaveAndPrefill(kv));
            }
            if (typeof adapter.buildFavouritesDropdown === "function") {
                track(adapter.buildFavouritesDropdown(kv));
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
            for (const fn of _unmounts) {
                try { fn(); } catch { }
            }
            _unmounts.length = 0;
            started = false;
        }

        return { tick, destroy, domain };
    }

    Core.Features = Core.Features || {};
    Core.Features.createMarketPresetsFeature = createMarketPresetsFeature;
})();