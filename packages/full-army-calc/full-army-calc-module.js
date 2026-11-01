// packages/full-army-calc/full-army-calc-module.js
let _fullArmyCalcFeature = null;

Modules.register({
    id: "full-army-calc",
    title: "Full Army Calculator",
    group: "combat",
    description: "calculator for points, load capacity, attack, and dynamic defense",
    defaultEnabled: true,

    tower: {
        side: "right",
        label: "Calc",
        icon: "🛡",
        onClick() {
            if (_fullArmyCalcFeature) _fullArmyCalcFeature.toggle();
        },
    },

    run(ctx) {
        if (!_fullArmyCalcFeature) {
            _fullArmyCalcFeature = Core.Features.createFullArmyCalcFeature({
                adapter: Core.Adapter.KingAge.fullArmyCalc,
                storage: Storage,
            });
        }
        _fullArmyCalcFeature.tick(ctx);
    },

    onDisable() {
        if (_fullArmyCalcFeature) {
            _fullArmyCalcFeature.destroy();
            _fullArmyCalcFeature = null;
        }
    },
});