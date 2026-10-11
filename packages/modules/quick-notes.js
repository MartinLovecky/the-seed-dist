let _quickNotesFeature = null;

Modules.register({
    id: "quickNotes",
    title: "Quick Notes",
    group: "other",
    description:
        "Freeform notes on village pages, saved locally per account. " +
        "Player notes are shared across all of a player's villages.",
    defaultEnabled: false,

    when(ctx) {
        return ctx.s === "info_village" || ctx.s === "map";
    },

    run(ctx) {
        if (!_quickNotesFeature) {
            _quickNotesFeature = Core.Features.createQuickNotesFeature({
                villageAdapter: Core.Adapter.KingAge.quickNotesVillage,
                mapAdapter: Core.Adapter.KingAge.quickNotesMap,
                storage: Storage,
            });
        }
        _quickNotesFeature.tick(ctx);
    },

    onDisable() {
        if (_quickNotesFeature) {
            _quickNotesFeature.destroy();
            _quickNotesFeature = null;
        }
    },
});