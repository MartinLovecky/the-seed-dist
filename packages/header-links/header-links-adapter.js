// packages/header-links/header-links-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    let observer = null;

    function fixLinks() {
        const links = document.querySelectorAll('a[href*="s=overview_villages"]');
        for (const a of links) {
            if (
                a.closest("#kes-root") ||
                a.closest('[id^="ara_"]') ||
                a.closest('[id^="fksp_"]')
            ) continue;

            if (a.dataset.defaultTabFixed === "1") continue;

            const href = a.getAttribute("href");
            if (href && href.includes("s=overview_villages") && !/[?&]m=/.test(href)) {
                a.dataset.defaultTabOrig = href;
                const fixed = href.includes("?")
                    ? href.replace("s=overview_villages", "s=overview_villages&m=2")
                    : href + "&m=2";
                a.setAttribute("href", fixed);
                a.dataset.defaultTabFixed = "1";
            }
        }
    }

    function restoreLinks() {
        document.querySelectorAll('a[data-default-tab-fixed="1"]').forEach((a) => {
            const orig = a.dataset.defaultTabOrig;
            if (orig) a.setAttribute("href", orig);
            delete a.dataset.defaultTabFixed;
            delete a.dataset.defaultTabOrig;
        });
    }

    function startObserver() {
        if (observer) return;
        const target =
            document.querySelector("#header") ||
            document.querySelector(".header") ||
            document.body;
        if (!target) return;
        observer = new MutationObserver(() => fixLinks());
        observer.observe(target, { childList: true, subtree: true });
    }

    function stopObserver() {
        if (observer) {
            observer.disconnect();
            observer = null;
        }
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.headerLinks = {
        fixLinks,
        restoreLinks,
        startObserver,
        stopObserver,
    };
})();