// packages/arrival-time/arrival-time-module.js
let _arrivalTimeFeature = null;

Modules.register({
    id: "arrival-time",
    title: "Arrival Time",
    group: "premium",
    description: "Show full date + HH:MM:SS arrival times in the Commands.",
    defaultEnabled: false,

    when(ctx) {
        return ctx.s === "overview_villages" && ctx.m === "5";
    },

    run(ctx) {
        if (!_arrivalTimeFeature) {
            _arrivalTimeFeature = Core.Features.createArrivalTimeFeature({
                adapter: Core.Adapter.KingAge.arrivalTime,
                modules: Modules,
                semaphoreCls: Core.Semaphore,
            });
        }
        _arrivalTimeFeature.tick(ctx);
    },

    onDisable() {
        if (_arrivalTimeFeature) {
            _arrivalTimeFeature.destroy();
            _arrivalTimeFeature = null;
        }
    },
});