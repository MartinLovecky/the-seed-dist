// packages/resource-warning/resource-warning-module.js
let _resourceWarningFeature = null;

Modules.register({
    id: "resourceWarning",
    title: "Resource Warning",
    group: "other",
    description: "Highlights resource warehouse capacity.",
    defaultEnabled: true,

    when(ctx) {
        return ctx.s === "overview_villages" && ctx.m === "2";
    },

    run() {
        if (!_resourceWarningFeature) {
            _resourceWarningFeature = Core.Features.createResourceWarningFeature({
                adapter: Core.Adapter.KingAge.overviewProduction,
            });
        }
        _resourceWarningFeature.tick();
    },

    onDisable() {
        if (_resourceWarningFeature) _resourceWarningFeature.destroy();
        _resourceWarningFeature = null;
    },
});