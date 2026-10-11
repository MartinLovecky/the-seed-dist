let _troopPointsFeature = null;

Modules.register({
    id: "trooppointsCalc",
    title: "Trooppoints Calculation",
    group: "combat",
    description: "Player + alliance trooppoints calculation.",
    defaultEnabled: true,

    run(ctx) {
        if (!_troopPointsFeature) {
            _troopPointsFeature = Core.Features.createTroopPointsFeature({
                adapter: Core.Adapter.KingAge.troopPoints,
                storage: Storage,
                fetchWithTimeout: SEED.fetchWithTimeout,
                semaphoreCls: Core.Semaphore,
            });
        }
        _troopPointsFeature.tick(ctx);
    },

    onDisable() {
        if (_troopPointsFeature) {
            _troopPointsFeature.destroy();
            _troopPointsFeature = null;
        }
    },
});