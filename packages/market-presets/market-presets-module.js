// packages/market-presets/market-presets-module.js
let _marketPresetsFeature = null;

Modules.register({
    id: "market-presets",
    title: "Market Presets (in-game)",
    group: "other",
    description: "One-click market presets. Editor is in Chapter II.",
    defaultEnabled: true,

    when(ctx) {
        return ctx.s === "build_market";
    },

    run() {
        if (!_marketPresetsFeature) {
            _marketPresetsFeature = Core.Features.createMarketPresetsFeature({
                adapter: Core.Adapter.KingAge.market,
                kv: window.localStorage,
            });
        }
        _marketPresetsFeature.tick();
    },

    onDisable() {
        if (_marketPresetsFeature) _marketPresetsFeature.destroy();
        _marketPresetsFeature = null;
    },
});