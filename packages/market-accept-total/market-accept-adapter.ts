// packages/market-accept-total/market-accept-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

window.__SEED_CORE__ ??= {};

// ── Constants ─────────────────────────────────────────────────────
const ROW_CLASS = "seed-market-total-row";

// ── Public types ──────────────────────────────────────────────────
export interface MarketAcceptAdapter {
    augmentTables(): void;
    cleanup(): void;
}

interface ResourceTotals {
    stone: number;
    wood: number;
    iron: number;
}

// ── Parsing ───────────────────────────────────────────────────────
function parseResource(text: string | null | undefined): number {
    if (!text) return 0;
    const cleaned = text.replace(/[\s.]/g, "").trim();
    const num = parseInt(cleaned, 10);
    return isNaN(num) ? 0 : num;
}

function sumResources(
    table: HTMLTableElement,
    headerRow: HTMLTableRowElement,
): ResourceTotals {
    let stone = 0;
    let wood = 0;
    let iron = 0;
    const rows = table.querySelectorAll<HTMLTableRowElement>("tr");
    for (const row of Array.from(rows)) {
        if (row === headerRow) continue;
        if (row.classList.contains(ROW_CLASS)) continue;
        const cells = row.querySelectorAll<HTMLTableCellElement>("td");
        const [, , , stoneCell, woodCell, ironCell] = cells;
        if (!stoneCell || !woodCell || !ironCell) continue;
        stone += parseResource(stoneCell.textContent);
        wood += parseResource(woodCell.textContent);
        iron += parseResource(ironCell.textContent);
    }
    return { stone, wood, iron };
}

function addTotalRow(
    table: HTMLTableElement,
    label: string,
    stone: number,
    wood: number,
    iron: number,
): void {
    const tbody = table.querySelector("tbody") ?? table;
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

// ── Table processing ──────────────────────────────────────────────
function processTable(tbl: HTMLTableElement): void {
    const headerRow = tbl.querySelector<HTMLTableRowElement>("tr");
    if (!headerRow) return;

    const ths = headerRow.querySelectorAll("th");
    if (ths.length < 6) return;

    const headerText = (headerRow.textContent ?? "").toLowerCase();

    const isPending =
        headerText.includes("zbývající čas") ||
        headerText.includes("remaining time");
    const isAccepted =
        headerText.includes("doba příjezdu") ||
        headerText.includes("arrival time") ||
        headerText.includes("čas přijetí");

    if (!isPending && !isAccepted) return;

    if (tbl.querySelector(`.${ROW_CLASS}`)) return;

    const { stone, wood, iron } = sumResources(tbl, headerRow);
    const label = isPending
        ? (headerText.includes("zbývající") ? "Celkem čekající:" : "Total pending:")
        : (headerText.includes("doba") ? "Celkem přijato:" : "Total accepted:");

    addTotalRow(tbl, label, stone, wood, iron);
}

function augmentTables(): void {
    const tables = document.querySelectorAll<HTMLTableElement>("table.borderlist");
    for (const tbl of Array.from(tables)) {
        processTable(tbl);
    }
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    document.querySelectorAll(`.${ROW_CLASS}`).forEach((row) => row.remove());
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: MarketAcceptAdapter = {
    augmentTables,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.marketAccept = adapter;