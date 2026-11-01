// packages/silent-spy-sender/silent-spy-sender-module.js
let _silentSpySenderFeature = null;

Modules.register({
    id: "silent-spy-sender",
    title: "Silent Spy Sender",
    group: "map",
    description: "Mass silent spy sender.",
    defaultEnabled: false,

    tower: {
        side: "right",
        label: "Spy",
        icon: "👁",
        onClick() {
            if (!_silentSpySenderFeature) {
                _silentSpySenderFeature = Core.Features.createSilentSpySenderFeature({
                    adapter: Core.Adapter.KingAge.silentSpySender,
                    storage: Storage,
                    gmXhr: GM_xmlhttpRequest,
                });
            }
            _silentSpySenderFeature.openToolbox();
        },
    },

    run(ctx) {
        if (!_silentSpySenderFeature) {
            _silentSpySenderFeature = Core.Features.createSilentSpySenderFeature({
                adapter: Core.Adapter.KingAge.silentSpySender,
                storage: Storage,
                gmXhr: GM_xmlhttpRequest,
            });
        }
        _silentSpySenderFeature.tick(ctx);
    },

    onDisable() {
        if (_silentSpySenderFeature) {
            _silentSpySenderFeature.destroy();
            _silentSpySenderFeature = null;
        }
    },
});