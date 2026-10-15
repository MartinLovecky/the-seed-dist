// packages/alliance-coordinates/alliance-coordinates-module.js/

let _allianceCoordsFeature = null;

Modules.register({
    id: "allianceCoordinates",
    title: "Alliance Coordinates",
    group: "other",
    description: "Extract settlement coordinates.",
    defaultEnabled: true,

    when(ctx) {
        return ctx.s === "info_ally" || ctx.s === "info_player";
    },

    run(ctx) {
        if (!_allianceCoordsFeature) {
            _allianceCoordsFeature = Core.Features.createAllianceCoordinatesFeature({
                adapter: Core.Adapter.KingAge.allianceCoordinates,
                storage: Storage,
                semaphoreCls: Core.Semaphore,
            });
        }
        _allianceCoordsFeature.tick(ctx);
    },

    onDisable() {
        if (_allianceCoordsFeature) {
            _allianceCoordsFeature.destroy();
            _allianceCoordsFeature = null;
        }
    },
});