// packages/default-tab/default-tab-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    function createDefaultTabFeature({ adapter }) {
        let started = false;

        function tick() {
            adapter.fixLinks();
            if (started) return;
            started = true;
            adapter.startObserver();
        }

        function destroy() {
            adapter.stopObserver();
            adapter.restoreLinks();
            started = false;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createDefaultTabFeature = createDefaultTabFeature;
})();