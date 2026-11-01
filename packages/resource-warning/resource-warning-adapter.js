// packages/resource-warning/resource-warning-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const STYLE_ID = "seed-res-warn-style";
    const ALL_CLASSES = ["seed-res-1", "seed-res-2", "seed-res-3", "seed-res-4"];

    function parseRes(text) {
        if (!text) return NaN;
        return parseInt(String(text).replace(/[.,]/g, "").trim(), 10);
    }

    function levelFor(res, warehouse) {
        const pct = res / warehouse;
        if (pct >= 0.9) return 4;
        if (pct >= 0.75) return 3;
        if (pct >= 0.5) return 2;
        if (pct >= 0.4) return 1;
        return 0;
    }

    function highlight() {
        const nameCells = document.querySelectorAll(
            "table.borderlist td.list0, table.borderlist td.list1, table.borderlist td.marked"
        );
        const seenRows = new Set();

        for (const td of nameCells) {
            const row = td.closest("tr");
            if (!row || seenRows.has(row)) continue;
            seenRows.add(row);

            const cells = row.querySelectorAll("td");
            if (cells.length < 6) continue;

            const warehouse = parseRes(cells[5].textContent);
            if (!warehouse || isNaN(warehouse)) continue;

            for (const idx of [2, 3, 4]) {
                const cell = cells[idx];
                const res = parseRes(cell.textContent);
                if (isNaN(res)) continue;
                cell.classList.remove(...ALL_CLASSES);
                const level = levelFor(res, warehouse);
                if (level > 0) cell.classList.add(`seed-res-${level}`);
            }
        }
    }

    function cleanup() {
        document.getElementById(STYLE_ID)?.remove();
        document.querySelectorAll(
            ".seed-res-1, .seed-res-2, .seed-res-3, .seed-res-4"
        ).forEach(el => el.classList.remove(...ALL_CLASSES));
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.overviewProduction = {
        highlight,
        cleanup,
    };
})();