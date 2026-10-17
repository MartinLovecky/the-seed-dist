// packages/intel-system/intel-system-module.js
let _intelSystemFeature = null;

Modules.register({
    id: "intel-system",
    title: "Intel System",
    group: "map",
    description: "Spy report capture + map overlay with enemy tags.",
    defaultEnabled: true,

    sync: {
        entity: "intel",
        keys: ["intelSystem.intel", "intelSystem.tags"],

        keyOf(row) {
            return _intelSystemFeature
                ? _intelSystemFeature.sync.keyOf(row)
                : String(row.villageId);
        },
        collect() {
            return _intelSystemFeature ? _intelSystemFeature.sync.collect() : [];
        },
        apply(rows) {
            if (_intelSystemFeature) _intelSystemFeature.sync.apply(rows);
        },
        init() {
            if (!_intelSystemFeature) {
                _intelSystemFeature = Core.Features.createIntelSystemFeature({
                    adapter: Core.Adapter.KingAge.intelSystem,
                    storage: Storage,
                });
            }
        },
    },

    run(ctx) {
        if (!_intelSystemFeature) {
            _intelSystemFeature = Core.Features.createIntelSystemFeature({
                adapter: Core.Adapter.KingAge.intelSystem,
                storage: Storage,
            });
        }
        _intelSystemFeature.tick(ctx);
    },

    onDisable() {
        if (_intelSystemFeature) {
            _intelSystemFeature.destroy();
            _intelSystemFeature = null;
        }
    },
});