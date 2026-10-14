// packages/adapter-kingsage/scr/settlement-navigator.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const NAV_BAR_ID = "seed-nav-corridor";
    const STYLE_ID = "seed-nav-corridor-style";

    // ── URL helpers ────────────────────────────────────────────────
    function getCurrentVid() {
        try {
            return new URLSearchParams(location.search).get("village") || "";
        } catch {
            return "";
        }
    }

    /**
     * Return the current page's query params as a string, minus `village=`.
     * Used to preserve context (e.g. `s=...`, `m=...`) when building
     * prev/next hrefs.
     */
    function getPageParamsSuffix() {
        const params = new URLSearchParams(location.search);
        const out = [];
        for (const [k, v] of params) {
            if (k === "village") continue;
            out.push(`${k}=${encodeURIComponent(v)}`);
        }
        return out.length ? "&" + out.join("&") : "";
    }

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        if (document.getElementById(STYLE_ID)) return;
        const cs = document.createElement("style");
        cs.id = STYLE_ID;
        cs.textContent = `
            #${NAV_BAR_ID}{
                display:flex; align-items:center; justify-content:space-between;
                margin:0 auto 4px; padding:0; max-width:820px;
                font-family:'Almendra',Georgia,serif;
            }
            .snc-door{
                display:flex; align-items:center; gap:6px;
                padding:4px 14px;
                background:linear-gradient(180deg,rgba(92,51,16,.08),rgba(92,51,16,.15));
                border:1px solid rgba(139,90,43,.25); border-radius:3px;
                text-decoration:none; color:#5a3810;
                font:bold 12px 'Almendra',Georgia,serif;
                transition:all .2s; min-width:120px;
            }
            .snc-door:hover{
                background:linear-gradient(180deg,rgba(184,134,11,.15),rgba(184,134,11,.25));
                border-color:#b8860b; color:#3e1a08;
            }
            .snc-prev{ justify-content:flex-start; }
            .snc-next{ justify-content:flex-end; }
            .snc-arrow{ font-size:16px; color:#b8860b; line-height:1; transition:transform .2s; }
            .snc-door:hover .snc-arrow{ transform:scale(1.3); }
            .snc-label{ overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:180px; }
            .snc-current{
                font:11px 'Almendra',Georgia,serif; color:#8a6830; letter-spacing:.5px;
            }
            .snc-pos{ opacity:.7; }
        `;
        document.head.appendChild(cs);
    }

    // ── Game's own arrow links ─────────────────────────────────────
    /**
     * Rewrite the game's left/right village arrows in `.villageName`
     * to point at our custom prev/next hrefs.
     */
    function patchGameArrows(prevHref, nextHref) {
        const container = document.querySelector(".villageName");
        if (!container) return;

        // Right arrow(s)
        for (const a of container.querySelectorAll("a")) {
            const img = a.querySelector("img");
            if (img && (img.getAttribute("src") || "").includes("arrow_right")) {
                a.setAttribute("href", nextHref);
            }
        }

        // Left arrow — may or may not be wrapped in an <a>
        for (const img of container.querySelectorAll("img")) {
            const src = img.getAttribute("src") || "";
            if (!src.includes("arrow_left")) continue;

            if (img.parentElement?.tagName === "A") {
                img.parentElement.setAttribute("href", prevHref);
            } else {
                const a = document.createElement("a");
                a.setAttribute("href", prevHref);
                img.parentNode.insertBefore(a, img);
                a.appendChild(img);
            }
            break;
        }
    }

    // ── Custom nav bar ─────────────────────────────────────────────
    function removeNavBar() {
        document.getElementById(NAV_BAR_ID)?.remove();
    }

    /**
     * Mount (or update) the custom nav bar.
     *
     * @param {Object} info
     *   {
     *     prevHref, prevName,
     *     nextHref, nextName,
     *     position, total,
     *   }
     */
    function mountNavBar(info) {
        ensureStyles();

        let bar = document.getElementById(NAV_BAR_ID);
        if (!bar) {
            bar = document.createElement("div");
            bar.id = NAV_BAR_ID;
            const infobar = document.querySelector(".villageInfobar");
            if (infobar) {
                infobar.parentNode.insertBefore(bar, infobar.nextSibling);
            } else {
                document.body.insertBefore(bar, document.body.firstChild);
            }
        }

        bar.innerHTML = `
            <a href="${info.prevHref}" class="snc-door snc-prev" title="${info.prevName}">
                <span class="snc-arrow">\u25C2</span>
                <span class="snc-label">${info.prevName}</span>
            </a>
            <span class="snc-current">
                <span class="snc-pos">${info.position} / ${info.total}</span>
            </span>
            <a href="${info.nextHref}" class="snc-door snc-next" title="${info.nextName}">
                <span class="snc-label">${info.nextName}</span>
                <span class="snc-arrow">\u25B8</span>
            </a>`;
    }

    // ── Village discovery (remote doc parsing) ─────────────────────
    /**
     * Parse the `info_player` page for the player's villages.
     * Returns Array<{ vid, name, coords }>.
     */
    function parsePlayerVillagesFromHtml(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const villages = [];
        const links = doc.querySelectorAll(
            'a[href*="s=info_village"][href*="id="]',
        );

        for (const a of links) {
            const id = (a.getAttribute("href") || "").match(/[?&]id=(\d+)/)?.[1];
            if (!id) continue;
            const name = a.textContent.trim() || id;

            const row = a.closest("tr");
            let coords = "";
            if (row) {
                const cells = row.querySelectorAll("td");
                if (cells.length >= 2) {
                    const m = (cells[1].textContent || "").match(
                        /(\d{2,3})\s*\|\s*(\d{2,3})/
                    );
                    if (m) coords = m[0];
                }
            }
            villages.push({ vid: id, name, coords });
        }
        return villages;
    }

    function playerInfoUrl(villageId) {
        return `/?village=${villageId}&s=info_player`;
    }

    // ── Cleanup ────────────────────────────────────────────────────
    function cleanup() {
        removeNavBar();
        document.getElementById(STYLE_ID)?.remove();
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.settlementNavigator = {
        NAV_BAR_ID,

        getCurrentVid,
        getPageParamsSuffix,

        // game arrow patching
        patchGameArrows,

        // custom nav bar
        ensureStyles,
        mountNavBar,
        removeNavBar,

        // remote doc parsing
        playerInfoUrl,
        parsePlayerVillagesFromHtml,

        // lifecycle
        cleanup,
    };
})();