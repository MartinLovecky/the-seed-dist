// packages/copy-coordinates/copy-coordinates-module.js
let _coordCopyFeature = null;

Modules.register({
    id: "coordCopy",
    title: "Copy Coordinates",
    description:
        "Adds a copy icon after every coordinate on game pages",
    defaultEnabled: true,

    run(ctx) {
        if (!_coordCopyFeature) {
            _coordCopyFeature = Core.Features.createCoordCopyFeature({
                adapter: Core.Adapter.KingAge.coordCopy,
                modules: Modules,
            });
        }
        _coordCopyFeature.tick(ctx);
    },

    onDisable() {
        if (_coordCopyFeature) {
            _coordCopyFeature.destroy();
            _coordCopyFeature = null;
        }
    },
});