// packages/research-all/research-all-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    /**
     * Research-All feature.
     *
     * @param {Object} deps
     * @param {Object} deps.adapter - KingAge barracks adapter
     *        ({ detectStyle, getLinks, mountButton, unmountButton })
     */
    function createResearchAllFeature({ adapter }) {
        let mounted = false;
        let running = false;

        async function handleClick(btn) {
            if (running) return;

            const links = adapter.getLinks();
            if (!links.length) {
                adapter.setButtonState(btn, "done");
                return;
            }

            if (!confirm(`Queue ${links.length} research item(s)?`)) return;

            running = true;
            adapter.setButtonState(btn, "running", 0, links.length);

            let done = 0;
            for (const href of links) {
                try {
                    await fetch(href, { method: "GET", credentials: "same-origin" });
                } catch {
                    /* keep going; some items fail harmlessly */
                }
                done++;
                adapter.setButtonState(btn, "running", done, links.length);
            }

            running = false;
            adapter.setButtonState(btn, done === links.length ? "done" : "partial", done, links.length);
            setTimeout(() => location.reload(), 1000);
        }

        function tick() {
            if (mounted) return;
            const ok = adapter.mountButton(handleClick);
            mounted = ok;
        }

        function destroy() {
            adapter.unmountButton();
            mounted = false;
            running = false;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createResearchAllFeature = createResearchAllFeature;
})();