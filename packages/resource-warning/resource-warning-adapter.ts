// packages/resource-warning/resource-warning-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const STYLE_ID = "seed-res-warn-style";
const ALL_CLASSES = ["seed-res-1", "seed-res-2", "seed-res-3", "seed-res-4"] as const;
type LevelClass = typeof ALL_CLASSES[number];

// ── Public types ──────────────────────────────────────────────────
export interface ResourceWarningAdapter {
    highlight(): void;
    cleanup(): void;
}

// ── Helpers ───────────────────────────────────────────────────────
function parseRes(text: string | null | undefined): number {
    if (!text) return NaN;
    return parseInt(String(text).replace(/[.,]/g, "").trim(), 10);
}

function levelFor(res: number, warehouse: number): 0 | 1 | 2 | 3 | 4 {
    const pct = res / warehouse;
    if (pct >= 0.9) return 4;
    if (pct >= 0.75) return 3;
    if (pct >= 0.5) return 2;
    if (pct >= 0.4) return 1;
    return 0;
}

// ── Highlighting ──────────────────────────────────────────────────
function highlight(): void {
    const nameCells = document.querySelectorAll<HTMLTableCellElement>(
        "table.borderlist td.list0, table.borderlist td.list1, table.borderlist td.marked",
    );
    const seenRows = new Set<HTMLTableRowElement>();

    for (const td of Array.from(nameCells)) {
        const row = td.closest<HTMLTableRowElement>("tr");
        if (!row || seenRows.has(row)) continue;
        seenRows.add(row);

        const cells = row.querySelectorAll<HTMLTableCellElement>("td");
        if (cells.length < 6) continue;

        const warehouse = parseRes(cells[5].textContent);
        if (!warehouse || isNaN(warehouse)) continue;

        for (const idx of [2, 3, 4] as const) {
            const cell = cells[idx];
            const res = parseRes(cell.textContent);
            if (isNaN(res)) continue;
            cell.classList.remove(...ALL_CLASSES);
            const level = levelFor(res, warehouse);
            if (level > 0) cell.classList.add(`seed-res-${level}`);
        }
    }
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    document.getElementById(STYLE_ID)?.remove();
    document
        .querySelectorAll<HTMLElement>(
            ".seed-res-1, .seed-res-2, .seed-res-3, .seed-res-4",
        )
        .forEach((el) => el.classList.remove(...ALL_CLASSES));
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: ResourceWarningAdapter = {
    highlight,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.resourceWarning = adapter;