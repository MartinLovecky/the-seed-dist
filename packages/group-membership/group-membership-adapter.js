// packages/group-membership/group-membership-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const WIDGET_ID = "seed-group-membership-widget";
    const STATUS_ID = "seed-group-status";

    // ── Session / URL helpers ──────────────────────────────────────
    function getAv() {
        const m = location.href.match(/[?&]av=([^&]+)/);
        return m ? "&av=" + m[1] : "";
    }

    function getSessionToken() {
        try {
            if (window.csrf_token) return window.csrf_token;
        } catch { }
        const h = document.querySelector('input[name="h"]');
        if (h?.value) return h.value;
        for (const form of document.querySelectorAll("form")) {
            const input = form.querySelector('input[name="h"]');
            if (input?.value) return input.value;
        }
        return null;
    }

    // ── Anchor detection ───────────────────────────────────────────
    /**
     * Find the "group membership" popup link on the Settlement view.
     * Returns null if not present (page not ready / different layout).
     */
    function findAnchor() {
        return [...document.querySelectorAll("span.click")].find((el) =>
            el.getAttribute("onclick")?.includes("s=groups"),
        ) || null;
    }

    /**
     * Read the current village ID from the URL.
     * Returns null if absent.
     */
    function getVillageId() {
        return new URL(location.href).searchParams.get("village") || null;
    }

    // ── Popup parsing ──────────────────────────────────────────────
    /**
     * Parse the popup HTML fetched from the game and extract the group list.
     * Returns [] if nothing found.
     */
    function parseGroups(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const tds = doc.querySelectorAll("table.borderlist tr > td");
        const groups = [];
        tds.forEach((td) => {
            const input = td.querySelector("input");
            const name = td.textContent.trim();
            if (!input || !name) return;
            groups.push({ id: input.value, name, checked: input.checked });
        });
        return groups;
    }

    // ── URLs ───────────────────────────────────────────────────────
    function popupUrl(villageId) {
        return `/popup.php?s=groups&m=village&village_id=${villageId}${getAv()}`;
    }

    function saveUrl(villageId) {
        return `/popup.php?s=groups&m=village&inta=modifyVillageGroups&village_id=${villageId}${getAv()}`;
    }

    // ── Mount ──────────────────────────────────────────────────────
    /**
     * Replace the anchor cell's contents with inline checkboxes.
     *
     * @param {HTMLElement} anchor - the popup link `<span class="click">`
     * @param {Array}       groups - [{ id, name, checked }]
     * @param {Function}    onToggle - (checkedIds: string[]) => Promise<void>
     * @returns {Function} unmount
     */
    function mount(anchor, groups, onToggle) {
        if (document.getElementById(WIDGET_ID)) return () => { };

        const wrapper = document.createElement("span");
        wrapper.id = WIDGET_ID;
        wrapper.style.cssText = "margin-left: 6px;";

        groups.forEach((g) => {
            const label = document.createElement("label");
            label.style.cssText =
                "margin-right: 10px; cursor: pointer; font-weight: normal;";

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.value = g.id;
            cb.checked = g.checked;
            cb.style.cssText = "margin-right: 3px; cursor: pointer;";

            cb.addEventListener("change", () => {
                const checked = [...wrapper.querySelectorAll("input:checked")]
                    .map((c) => c.value);
                onToggle(checked);
            });

            label.appendChild(cb);
            label.appendChild(document.createTextNode(g.name));
            wrapper.appendChild(label);
        });

        const status = document.createElement("span");
        status.id = STATUS_ID;
        status.textContent = "✓ saved";
        status.style.cssText =
            "color: #4a9; font-size: 11px; opacity: 0; transition: opacity 0.3s; margin-left: 4px;";
        wrapper.appendChild(status);

        // Replace the anchor's cell contents (preserving the "label:" prefix)
        const cell = anchor.closest("td");
        if (!cell) return () => { };

        const originalHTML = cell.innerHTML;

        cell.innerHTML = "";
        const labelSpan = document.createElement("span");
        labelSpan.textContent = anchor.textContent.trim() + ": ";
        cell.appendChild(labelSpan);
        cell.appendChild(wrapper);

        return function unmount() {
            if (cell) cell.innerHTML = originalHTML;
        };
    }

    /**
     * Flash the "✓ saved" indicator.
     */
    function flashSaved() {
        const status = document.getElementById(STATUS_ID);
        if (!status) return;
        status.style.opacity = "1";
        setTimeout(() => {
            status.style.opacity = "0";
        }, 1500);
    }

    /**
     * Is the widget already mounted for the current page?
     */
    function isMounted() {
        return !!document.getElementById(WIDGET_ID);
    }

    function cleanup() {
        document.getElementById(WIDGET_ID)?.remove();
        document.getElementById(STATUS_ID)?.remove();
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.groupMembership = {
        WIDGET_ID,
        findAnchor,
        getVillageId,
        parseGroups,
        popupUrl,
        saveUrl,
        getSessionToken,
        mount,
        flashSaved,
        isMounted,
        cleanup,
    };
})();