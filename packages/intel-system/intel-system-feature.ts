// packages/intel-system/intel-system-feature.ts
export { };

import type { IntelSystemAdapter } from "./intel-system-adapter";
import type { IntelRecord } from "../intel-archive/intel-archive-store";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: IntelSystemAdapter;
}

export interface IntelSystemFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

interface RouterCtx {
    s: string;
    id: string;
}

// ── Factory ───────────────────────────────────────────────────────
export function createIntelSystemFeature(
    { adapter }: FeatureDeps,
): IntelSystemFeature {
    // Shared store (owns schema + persistence)
    const store = Core.Features!.createIntelStore();

    // ── Map overlay ────────────────────────────────────────────
    function processTd(td: HTMLTableCellElement): void {
        if (td.getAttribute(adapter.TAG_ATTR)) return;

        const vid = adapter.getVillageIdFromTd(td);
        if (!vid) return;

        td.setAttribute(adapter.TAG_ATTR, "1");
        td.style.position = "relative";

        const savedTag = store.getTag(vid);
        const intel = store.getIntel(vid);

        const chip = adapter.buildChip(savedTag, intel, {
            onChipClick: (c) => {
                adapter.openTagEditor(c, savedTag, (val) => {
                    store.setTag(vid, val);
                    const hasValue = val.length > 0;
                    c.textContent = hasValue ? val : "✎";
                    c.className = adapter.buildChipClass(val, !!intel);
                    if (intel && !intel.exportedAt) {
                        c.classList.add("not-exported");
                    }
                });
            },
            onChipHover: (i, c) => adapter.showPanel(i, c),
            onChipLeave: () => adapter.hidePanel(),
        });

        td.appendChild(chip);
    }

    function sweepMapTiles(): void {
        document
            .querySelectorAll<HTMLTableCellElement>("td.occupied")
            .forEach((td) => {
                if (adapter.isOwnTd(td)) return;
                processTd(td);
            });
    }

    // ── Spy report page ────────────────────────────────────────
    function runMessagesPage(): void {
        if (document.getElementById("seed-spy-save-btn")) return;

        const parsed = adapter.parseSpyReport();
        if (!parsed) return;

        adapter.injectSaveButton(parsed.anchorTable, (span) => {
            const intel: IntelRecord = {
                v: 2,
                villageId: parsed.villageId,
                villageName: parsed.villageName,
                coord: [0, 0],
                tag: "",
                reportedAt: parsed.timestamp,
                savedAt: Date.now(),
                updatedAt: Date.now(),
                units: JSON.parse(JSON.stringify(parsed.units)) as number[],
                unitsOutside: JSON.parse(JSON.stringify(parsed.unitsOutside)) as number[],
                wallLevel: parsed.wallLevel,
                hasMemorial: parsed.hasMemorial,
                totalUnits: parsed.units.reduce((a, b) => a + (Number(b) || 0), 0),
                resources: { ...parsed.resources },
                buildings: parsed.buildings.slice(),
                sourcePage: "messages",
                notes: "",
            };
            store.setIntel(parsed.villageId, intel);
            if (!store.getTag(parsed.villageId)) store.setTag(parsed.villageId, "SPY");

            span.textContent = "✓ Saved!";
            setTimeout(() => {
                span.textContent = "Save to Map";
            }, 2000);
        });
    }

    // ── Info village page ──────────────────────────────────────
    function runInfoVillagePage(): void {
        const villageId = new URL(location.href).searchParams.get("id");
        if (!villageId) return;

        adapter.injectRemoveLink(villageId, {
            getIntel: store.getIntel,
            getTag: store.getTag,
            onRemove: store.removeFromMap,
        });
    }

    // ── Map page ───────────────────────────────────────────────
    function runMapPage(): void {
        sweepMapTiles();
        adapter.startMapObserver(sweepMapTiles);
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(rawCtx: unknown): void {
        const ctx = rawCtx as RouterCtx;

        if (ctx.s === "messages" && ctx.id) return runMessagesPage();
        if (ctx.s === "info_village") return runInfoVillagePage();
        if (ctx.s === "map") return runMapPage();
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        adapter.cleanup();
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createIntelSystemFeature = createIntelSystemFeature;