// packages/default-tab/default-tab-module.js
let _defaultTabFeature = null;

Modules.register({
    id: "default-tab",
    title: "Default Tab",
    group: "standard",
    description: "Forces the Overviews link to open the Production tab (m=2)",
    defaultEnabled: true,

    run() {
        if (!_defaultTabFeature) {
            _defaultTabFeature = Core.Features.createDefaultTabFeature({
                adapter: Core.Adapter.KingAge.headerLinks,
            });
        }
        _defaultTabFeature.tick();
    },

    onDisable() {
        if (_defaultTabFeature) _defaultTabFeature.destroy();
        _defaultTabFeature = null;
    },
});