// packages/attack-planner/attack-planner-module.js
let _attackPlannerFeature = null;

Modules.register({
    id: "attack-planner",
    title: "Attack Planner",
    group: "premium",
    description: "Mass plan attacks/supports, auto-execute on schedule",
    defaultEnabled: false,

    tower: {
        side: "left",
        label: "Planner",
        icon: "⚔",
        onClick: () => {
            if (_attackPlannerFeature) {
                _attackPlannerFeature.togglePanel();
                return;
            }
            const host = window.location.hostname;
            const params = new URLSearchParams(window.location.search);
            const villageId = params.get("village") || "";
            if (!villageId) return;
            window.location.href = `https://${host}/?village=${villageId}&s=tools&m=attack_planer`;
        },
    },

    when(ctx) {
        return ctx.s === "tools" && ctx.m === "attack_planer";
    },

    run(ctx) {
        if (!_attackPlannerFeature) {
            _attackPlannerFeature = Core.Features.createAttackPlannerFeature({
                adapter: Core.Adapter.KingAge.attackPlanner,
                storage: Storage,
                modules: Modules,
            });
        }
        _attackPlannerFeature.tick(ctx);
    },

    onDisable() {
        if (_attackPlannerFeature) {
            _attackPlannerFeature.destroy();
            _attackPlannerFeature = null;
        }
    },
});