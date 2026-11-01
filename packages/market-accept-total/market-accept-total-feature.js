// packages/market-accept-total/market-accept-total-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    /**
     * Market Accept Totals feature.
     *
     * @param {Object} deps
     * @param {Object} deps.adapter - KingAge market-accept adapter
     *        ({ augmentTables, cleanup })
     */
    function createMarketAcceptTotalFeature({ adapter }) {
        let started = false;

        function tick() {
            if (started) return;
            started = true;
            adapter.augmentTables();
        }

        function destroy() {
            adapter.cleanup();
            started = false;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createMarketAcceptTotalFeature = createMarketAcceptTotalFeature;
})();