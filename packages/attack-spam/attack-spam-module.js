// packages/attack-spam/attack-spam-module.js
let _attackSpamFeature = null;

Modules.register({
    id: "attackSpam",
    title: "attackSpam",
    group: "combat",
    description: "Works from ANY page.",
    defaultEnabled: false,

    tower: {
        side: "left",
        label: "Command",
        icon: "⚔",
        onClick: () => {
            if (_attackSpamFeature) _attackSpamFeature.openToolbox();
        },
    },

    run(ctx) {
        if (!_attackSpamFeature) {
            _attackSpamFeature = Core.Features.createAttackSpamFeature({
                adapter: Core.Adapter.KingAge.attackSpam,
                modules: Modules,
            });
        }
        _attackSpamFeature.tick(ctx);
    },

    onDisable() {
        if (_attackSpamFeature) {
            _attackSpamFeature.destroy();
            _attackSpamFeature = null;
        }
    },
});