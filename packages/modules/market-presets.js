let _marketPresetsFeature = null;

Modules.register({
    id: "marketPresets",
    title: "Market Presets (in-game)",
    group: "other",
    description: "One-click market presets injected on the market page. Editor is in Chapter II.",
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