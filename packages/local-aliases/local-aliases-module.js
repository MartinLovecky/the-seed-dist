// packages/local-aliases/local-aliases-module.js
let _localAliasesFeature = null;

Modules.register({
    id: "localAliases",
    title: "Local Aliases",
    group: "standard",
    description: "Give your villages custom nicknames",
    defaultEnabled: true,

    sync: {
        entity: "alias",
        keys: ["localAliases.aliases"],

        keyOf(row) {
            return String(row.vid);
        },

        collect() {
            if (!_localAliasesFeature) return [];
            return _localAliasesFeature.sync.collect();
        },

        apply(rows) {
            if (_localAliasesFeature) _localAliasesFeature.sync.apply(rows);
        },

        onFullPull(rows) {
            if (_localAliasesFeature) _localAliasesFeature.sync.onFullPull(rows);
        },
    },

    tower: {
        side: "right",
        label: "Aliases",
        icon: "📝",
        onClick() {
            if (_localAliasesFeature) _localAliasesFeature.togglePanel();
        },
    },

    run(ctx) {
        if (!_localAliasesFeature) {
            _localAliasesFeature = Core.Features.createLocalAliasesFeature({
                adapter: Core.Adapter.KingAge.localAliases,
                storage: Storage,
                modules: Modules,
            });
        }
        _localAliasesFeature.tick(ctx);
    },

    onDisable() {
        if (_localAliasesFeature) {
            _localAliasesFeature.destroy();
            _localAliasesFeature = null;
        }
        // Do NOT delete window.__SEED_LocalAliases on disable — other modules
        // may still be reading it during shutdown. The feature's destroy()
        // resets internal state; the API stays valid.
    },
});