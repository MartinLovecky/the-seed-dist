// packages/market-accept-total/market-accept-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const ROW_CLASS = "seed-market-total-row";

    function parseResource(text) {
        if (!text) return 0;
        const cleaned = text.replace(/[\s.]/g, "").trim();
        const num = parseInt(cleaned, 10);
        return isNaN(num) ? 0 : num;
    }

    function sumResources(table, headerRow) {
        let stone = 0, wood = 0, iron = 0;
        const rows = table.querySelectorAll("tr");
        for (const row of rows) {
            if (row === headerRow) continue;
            if (row.classList.contains(ROW_CLASS)) continue;
            const cells = row.querySelectorAll("td");
            if (cells.length < 6) continue;
            stone += parseResource(cells[3].textContent);
            wood += parseResource(cells[4].textContent);
            iron += parseResource(cells[5].textContent);
        }
        return { stone, wood, iron };
    }

    function addTotalRow(table, label, stone, wood, iron) {
        const tbody = table.querySelector("tbody") || table;
        const newRow = document.createElement("tr");
        newRow.className = ROW_CLASS;
        newRow.style.fontWeight = "bold";
        newRow.style.backgroundColor = "#e8e0c8";

        const descCell = document.createElement("td");
        descCell.colSpan = 3;
        descCell.style.textAlign = "right";
        descCell.textContent = label;
        newRow.appendChild(descCell);

        [stone, wood, iron].forEach((val) => {
            const td = document.createElement("td");
            td.style.textAlign = "right";
            td.textContent = val.toLocaleString();
            newRow.appendChild(td);
        });

        tbody.appendChild(newRow);
    }

    function processTable(tbl) {
        const headerRow = tbl.querySelector("tr");
        if (!headerRow) return;

        const ths = headerRow.querySelectorAll("th");
        if (ths.length < 6) return;

        const headerText = (headerRow.textContent || "").toLowerCase();

        const isPending =
            headerText.includes("zbývající čas") ||
            headerText.includes("remaining time");
        const isAccepted =
            headerText.includes("doba příjezdu") ||
            headerText.includes("arrival time") ||
            headerText.includes("čas přijetí");

        if (!isPending && !isAccepted) return;

        // Skip if this table already has a total row
        if (tbl.querySelector(`.${ROW_CLASS}`)) return;

        const { stone, wood, iron } = sumResources(tbl, headerRow);
        const label = isPending
            ? (headerText.includes("zbývající") ? "Celkem čekající:" : "Total pending:")
            : (headerText.includes("doba") ? "Celkem přijato:" : "Total accepted:");

        addTotalRow(tbl, label, stone, wood, iron);
    }

    function augmentTables() {
        const tables = document.querySelectorAll("table.borderlist");
        for (const tbl of tables) {
            processTable(tbl);
        }
    }

    function cleanup() {
        document.querySelectorAll(`.${ROW_CLASS}`).forEach((row) => row.remove());
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.marketAccept = {
        augmentTables,
        cleanup,
    };
})();