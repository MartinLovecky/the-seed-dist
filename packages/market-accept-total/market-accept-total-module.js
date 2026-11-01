// packages/market-accept-total/market-accept-total-module.js
let _marketAcceptTotalFeature = null;

Modules.register({
    id: "market-accept-total",
    title: "Market Accept Totals",
    group: "other",
    description: "Displays totals on the market accept page.",
    defaultEnabled: false,

    when(ctx) {
        return ctx.s === "build_market" && ctx.m === "accept";
    },

    run() {
        if (!_marketAcceptTotalFeature) {
            _marketAcceptTotalFeature = Core.Features.createMarketAcceptTotalFeature({
                adapter: Core.Adapter.KingAge.marketAccept,
            });
        }
        _marketAcceptTotalFeature.tick();
    },

    onDisable() {
        if (_marketAcceptTotalFeature) _marketAcceptTotalFeature.destroy();
        _marketAcceptTotalFeature = null;
    },
});