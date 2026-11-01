// packages/attacks-flag-banner/attacks-flag-banner-module.js
let _attacksFlagBannerFeature = null;

Modules.register({
    id: "attacks-flag-banner",
    title: "Banner",
    group: "combat",
    description: "Full KES‑style attack banner",
    defaultEnabled: true,

    when(ctx) {
        return (
            (ctx.s === "ally" && ctx.m === "attacks") ||
            (ctx.s === "tools" && ctx.m === "runtime_calculator")
        );
    },

    run(ctx) {
        if (!_attacksFlagBannerFeature) {
            _attacksFlagBannerFeature = Core.Features.createAttacksFlagBannerFeature({
                adapter: Core.Adapter.KingAge.attacksFlagBanner,
                storage: Storage,
                modules: Modules,
                fetchImpl: fetch,
                semaphoreCls: Core.Semaphore,
            });
        }
        _attacksFlagBannerFeature.tick(ctx);
    },

    onDisable() {
        if (_attacksFlagBannerFeature) {
            _attacksFlagBannerFeature.destroy();
            _attacksFlagBannerFeature = null;
        }
    },
});