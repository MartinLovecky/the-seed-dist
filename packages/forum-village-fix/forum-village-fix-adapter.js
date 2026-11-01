// packages/forum-village-fix/forum-village-fix-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const FIXED_ATTR = "data-village-fixed";

    let observer = null;

    // ── Village ID detection ───────────────────────────────────────
    /**
     * Best-effort detection of the current village ID from any of the
     * places the game exposes it. Returns string | null.
     */
    function detectCurrentVillageId() {
        const urlParams = new URLSearchParams(location.search);
        const urlVid = urlParams.get("village");
        if (urlVid && /^\d+$/.test(urlVid)) return urlVid;

        try {
            if (window.game_data?.village?.id) {
                return String(window.game_data.village.id);
            }
        } catch { }

        const dropdown = document.getElementById("village_drop_down");
        if (dropdown?.value && /^\d+$/.test(dropdown.value)) {
            return dropdown.value;
        }

        const headerLink = document.querySelector(
            '.villageName a[href*="village="], ' +
            '#village_header a[href*="village="], ' +
            'a[href*="s=overview_villages&village="]'
        );
        if (headerLink) {
            const m = headerLink.getAttribute("href").match(/village=(\d+)/);
            if (m) return m[1];
        }

        try {
            if (typeof window.village_id !== "undefined" &&
                /^\d+$/.test(String(window.village_id))) {
                return String(window.village_id);
            }
            if (typeof window.currentVillage !== "undefined" &&
                /^\d+$/.test(String(window.currentVillage))) {
                return String(window.currentVillage);
            }
        } catch { }

        try {
            for (const script of document.querySelectorAll("script:not([src])")) {
                const match = script.textContent.match(/\bvillage\s*=\s*['"]?(\d+)['"]?[;,]/);
                if (match) return match[1];
            }
        } catch { }

        return null;
    }

    // ── Link fixing ────────────────────────────────────────────────
    /**
     * Rewrite every `village=&…` link on the page to embed the given ID.
     * Idempotent — links already fixed are skipped.
     *
     * @param {string} villageId
     */
    function fixAll(villageId) {
        if (!villageId) return;

        document.querySelectorAll('a[href*="village="]').forEach((link) => {
            if (link.dataset.villageFixed === "1") return;

            const href = link.getAttribute("href");
            if (!href) return;

            if (href.includes("village=&") || href.includes("village=&amp;")) {
                link.setAttribute(
                    "href",
                    href.replace(
                        /village=(&(?:amp;)?)?/,
                        "village=" + villageId + "&"
                    )
                );
                link.dataset.villageFixed = "1";
            }
        });
    }

    // ── Observer ───────────────────────────────────────────────────
    /**
     * Start the MutationObserver that re-runs fixAll on DOM changes.
     * Idempotent.
     *
     * @param {Function} getVillageId - () => string | null
     */
    function startObserver(getVillageId) {
        if (observer) return;

        observer = new MutationObserver(() => {
            const vid = getVillageId();
            if (vid) fixAll(vid);
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    function stopObserver() {
        if (observer) {
            observer.disconnect();
            observer = null;
        }
    }

    // ── Cleanup ────────────────────────────────────────────────────
    /**
     * Undo every link we fixed, restoring `village=&…`.
     */
    function restoreLinks() {
        document.querySelectorAll(`a[${FIXED_ATTR}="1"]`).forEach((link) => {
            const href = link.getAttribute("href");
            if (href) {
                link.setAttribute(
                    "href",
                    href.replace(/village=\d+&/, "village=&")
                );
            }
            link.removeAttribute(FIXED_ATTR);
        });
    }

    function cleanup() {
        stopObserver();
        restoreLinks();
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.forumVillageFix = {
        detectCurrentVillageId,
        fixAll,
        startObserver,
        stopObserver,
        restoreLinks,
        cleanup,
    };
})();