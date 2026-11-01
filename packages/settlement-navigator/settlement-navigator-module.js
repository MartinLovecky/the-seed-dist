// packages/settlement-navigator/settlement-navigator-module.js
let _settlementNavigatorFeature = null;

Modules.register({
    id: "settlement-navigator",
    title: "Settlement Navigator",
    group: "standard",
    description: "Prev/next settlement navigation bar",
    defaultEnabled: true,

    run(ctx) {
        if (!_settlementNavigatorFeature) {
            _settlementNavigatorFeature = Core.Features.createSettlementNavigatorFeature({
                adapter: Core.Adapter.KingAge.settlementNavigator,
                storage: Storage,
                modules: Modules,
                fetchWithTimeout: SEED.fetchWithTimeout,
            });
        }
        _settlementNavigatorFeature.tick(ctx);
    },

    onDisable() {
        if (_settlementNavigatorFeature) {
            _settlementNavigatorFeature.destroy();
            _settlementNavigatorFeature = null;
        }
    },
});