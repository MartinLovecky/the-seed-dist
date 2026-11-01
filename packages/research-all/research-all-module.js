// packages/research-all/research-all-module.js
let _researchAllFeature = null;

Modules.register({
    id: "research-all",
    title: "Research All",
    group: "other",
    description: "Adds a 'Research All' button to the barracks",
    defaultEnabled: true,

    when(ctx) {
        return ctx.s === "build_barracks" && ctx.m === "research";
    },

    run() {
        if (!_researchAllFeature) {
            _researchAllFeature = Core.Features.createResearchAllFeature({
                adapter: Core.Adapter.KingAge.barracksResearch,
            });
        }
        _researchAllFeature.tick();
    },

    onDisable() {
        if (_researchAllFeature) _researchAllFeature.destroy();
        _researchAllFeature = null;
    },
});