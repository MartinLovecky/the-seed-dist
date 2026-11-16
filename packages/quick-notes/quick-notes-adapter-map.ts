// packages/quick-notes/quick-notes-adapter-map.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const CHIP_CLASS = "seed-note-chip";
const INIT_ATTR = "data-seed-note-init";

// ── Public types ──────────────────────────────────────────────────
export interface QuickNotesMapAdapter {
    mount(getNote: (villageId: string) => string): () => void;
    cleanup(): void;
}

// ── Tile detection ────────────────────────────────────────────────
function tileVillageId(td: HTMLTableCellElement): string | null {
    const a = td.querySelector<HTMLAnchorElement>("a[href*='info_village']");
    if (!a) return null;
    try {
        return new URL(a.href).searchParams.get("id");
    } catch {
        return null;
    }
}

// ── Mount ─────────────────────────────────────────────────────────
function mount(getNote: (villageId: string) => string): () => void {
    const touched: HTMLTableCellElement[] = [];

    document.querySelectorAll<HTMLTableCellElement>("td.occupied").forEach((td) => {
        if (td.getAttribute(INIT_ATTR)) return;

        const vid = tileVillageId(td);
        if (!vid) return;

        td.setAttribute(INIT_ATTR, "1");
        touched.push(td);

        const note = getNote(vid);
        if (!note) return;

        td.style.position = "relative";
        const chip = document.createElement("div");
        chip.className = CHIP_CLASS;
        chip.textContent = "📝 " + note.slice(0, 12) + (note.length > 12 ? "…" : "");
        chip.title = note;
        td.appendChild(chip);
    });

    return function unmount(): void {
        touched.forEach((td) => {
            td.querySelector(`.${CHIP_CLASS}`)?.remove();
            td.removeAttribute(INIT_ATTR);
            if (td.style.position === "relative") {
                td.style.position = "";
            }
        });
    };
}

function cleanup(): void {
    document.querySelectorAll(`.${CHIP_CLASS}`).forEach((chip) => chip.remove());
    document.querySelectorAll<HTMLTableCellElement>(`[${INIT_ATTR}]`).forEach((td) => {
        td.removeAttribute(INIT_ATTR);
        if (td.style.position === "relative") {
            td.style.position = "";
        }
    });
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: QuickNotesMapAdapter = {
    mount,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.quickNotesMap = adapter;