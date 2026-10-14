// packages/features/resource-warning/index.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    function createResourceWarningFeature({ adapter }) {
        let started = false;

        function tick() {
            if (started) return;
            started = true;
            adapter.ensureStyles();
            adapter.highlight();
        }

        function destroy() {
            adapter.cleanup();
            started = false;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createResourceWarningFeature = createResourceWarningFeature;
})();