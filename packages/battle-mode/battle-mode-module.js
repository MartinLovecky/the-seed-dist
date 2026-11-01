// packages/battle-mode/battle-mode-module.js
let _battleModeFeature = null;

Modules.register({
    id: "battle-mode",
    title: "Battle Mode",
    group: "standard",
    description:
        "Rename all settlements to a decoy. Real names stay visible locally " +
        "as aliases. Requires Local Aliases to be enabled.",
    defaultEnabled: false,

    tower: {
        side: "left",
        label: "Battle",
        icon: "⚔",
        onClick() {
            if (_battleModeFeature) _battleModeFeature.togglePanel();
        },
    },

    run(ctx) {
        if (!_battleModeFeature) {
            _battleModeFeature = Core.Features.createBattleModeFeature({
                adapter: Core.Adapter.KingAge.battleMode,
                storage: Storage,
                modules: Modules,
                fetchImpl: fetch,
            });
        }
        _battleModeFeature.tick(ctx);
    },

    onDisable() {
        if (_battleModeFeature) {
            _battleModeFeature.destroy();
            _battleModeFeature = null;
        }
    },
});