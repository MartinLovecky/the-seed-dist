// packages/adapter-kingsage/scr/quick-notes-map.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const CHIP_CLASS = "seed-note-chip";
    const INIT_ATTR = "data-seed-note-init";

    /**
     * Extract the village ID from a map tile.
     * Returns null if not a linkable tile.
     */
    function tileVillageId(td) {
        const a = td.querySelector("a[href*='info_village']");
        if (!a) return null;
        try {
            return new URL(a.href).searchParams.get("id");
        } catch {
            return null;
        }
    }

    /**
     * Mount note chips on all occupied tiles.
     *
     * @param {Function} getNote - (villageId) => string | null
     * @returns {Function} unmount
     */
    function mount(getNote) {

        const touched = [];

        document.querySelectorAll("td.occupied").forEach((td) => {
            if (td.getAttribute(INIT_ATTR)) return;

            const vid = tileVillageId(td);
            if (!vid) return;

            // Mark as initialized regardless of whether we add a chip,
            // so we don't re-scan it on every tick.
            td.setAttribute(INIT_ATTR, "1");
            touched.push(td);

            const note = getNote(vid);
            if (!note) return;

            td.style.position = "relative";
            const chip = document.createElement("div");
            chip.className = CHIP_CLASS;
            chip.textContent =
                "📝 " + note.slice(0, 12) + (note.length > 12 ? "…" : "");
            chip.title = note;
            td.appendChild(chip);
        });

        return function unmount() {
            touched.forEach((td) => {
                td.querySelector(`.${CHIP_CLASS}`)?.remove();
                td.removeAttribute(INIT_ATTR);
                if (td.style.position === "relative") {
                    td.style.position = "";
                }
            });
        };
    }

    function cleanup() {
        document.querySelectorAll(`.${CHIP_CLASS}`).forEach((chip) => chip.remove());
        document.querySelectorAll(`[${INIT_ATTR}]`).forEach((td) => {
            td.removeAttribute(INIT_ATTR);
            if (td.style.position === "relative") {
                td.style.position = "";
            }
        });
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.quickNotesMap = {
        mount,
        cleanup,
    };
})();