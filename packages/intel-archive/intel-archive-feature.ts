// packages/intel-archive/intel-archive-feature.ts
export { };

import type {
    IntelArchiveAdapter,
} from "./intel-archive-adapter";
import type {
    IntelStore
} from "./intel-archive-store";
import type { IntelSystemAdapter } from "../intel-system/intel-system-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: IntelArchiveAdapter;
    store: IntelStore;
}

export interface IntelArchiveFeature {
    tick(ctx: unknown): void;
    destroy(): void;
    openArchive(): void;
    closeArchive(): void;
    isOpen(): boolean;
}

// ── Factory ───────────────────────────────────────────────────────
export function createIntelArchiveFeature(
    { adapter, store }: FeatureDeps,
): IntelArchiveFeature {
    if (!adapter) throw new Error("createIntelArchiveFeature: adapter is required");
    if (!store) throw new Error("createIntelArchiveFeature: store is required");

    const Storage = Core.Storage!;

    function openArchive(): void {
        if (adapter.isOpen()) return;
        const records = store.allRecords();
        adapter.open(records, {
            onClose: closeArchive,
            onDelete: handleDelete,
            onDeleteAll: handleDeleteAll,
            onSaveNote: handleSaveNote,
            onJump: handleJump,
            onViewMap: handleViewMap,
            onExport: handleExport,
            onResetExport: handleResetExport,
        });
    }

    function closeArchive(): void {
        if (adapter.isOpen()) adapter.close();
    }

    function handleDelete(vid: string): void {
        store.removeFromMap(vid);
        adapter.refresh(store.allRecords());
    }

    function handleDeleteAll(): void {
        const records = store.allRecords();
        if (!records.length) {
            alert("Žádná data k odstranění.");
            return;
        }
        if (!confirm(`Opravdu chcete smazat VŠECHNY reporty (${records.length})? Tato akce je nevratná.`)) {
            return;
        }

        Storage.set(store.KEYS.INTEL, {});
        Storage.set(store.KEYS.TAGS, {});

        adapter.refresh(store.allRecords());
    }

    function handleSaveNote(vid: string, text: string): void {
        const cur = store.getIntel(vid);
        if (!cur) return;
        store.setIntel(vid, {
            ...cur,
            notes: String(text || ""),
            updatedAt: Date.now(),
        });
    }

    function handleJump(vid: string): void {
        closeArchive();
        location.href = `?s=info_village&id=${encodeURIComponent(vid)}`;
    }

    function handleViewMap(vid: string): void {
        const rec = store.getIntel(vid);
        if (!rec || !rec.coord || (!rec.coord[0] && !rec.coord[1])) {
            handleJump(vid);
            return;
        }
        closeArchive();
        const url = new URL(location.href);
        url.searchParams.set("s", "map");
        url.searchParams.set("x", String(rec.coord[0]));
        url.searchParams.set("y", String(rec.coord[1]));
        location.href = url.toString();
    }

    function handleExport(): void {
        const intelMap = store.loadIntelMap();
        const vids = Object.keys(intelMap);
        if (!vids.length) {
            alert("Žádná intel data k exportu.");
            return;
        }

        const newOnly = vids.filter((v) => {
            const entry = intelMap[v];
            return entry !== undefined && !entry.exportedAt;
        });
        const allCount = vids.length;
        const newCount = newOnly.length;

        let choice: "all" | "new" = "all";
        if (newCount > 0 && newCount < allCount) {
            const answer = confirm(
                `Nalezeno ${allCount} reportů, z toho ${newCount} dosud neexportovaných.\n\n` +
                `OK = exportovat POUZE nové (${newCount})\n` +
                `Cancel = exportovat VŠECHNY (${allCount})`,
            );
            choice = answer ? "new" : "all";
        } else if (newCount === 0) {
            const answer = confirm(
                `Všechny reporty (${allCount}) už byly exportovány.\n\n` +
                `OK = exportovat znovu všechny\n` +
                `Cancel = zrušit`,
            );
            if (!answer) return;
            choice = "all";
        }

        const toExport = choice === "new" ? newOnly : vids;

        toExport.sort((a, b) => {
            const na = intelMap[a]!.villageName ?? "";
            const nb = intelMap[b]!.villageName ?? "";
            return na.localeCompare(nb);
        });

        const intelAdapter: IntelSystemAdapter =
            Core.Adapter!.KingAge.intelSystem;
        const reports = toExport
            .map((vid) => {
                const rec = store.getIntel(vid);
                return rec ? intelAdapter.buildBBReport(rec) : "";
            })
            .filter(Boolean);

        if (!reports.length) {
            alert("Žádné reporty s jednotkami k exportu.");
            return;
        }

        const chunks = intelAdapter.chunkReports(reports, intelAdapter.BB_MAX_CHARS);
        Core.SEED?.log("[IntelArchive] chunk sizes:", chunks.map((c) => c.length));

        const now = Date.now();
        for (const vid of toExport) {
            const rec = store.getIntel(vid);
            if (rec) store.setIntel(vid, { ...rec, exportedAt: now });
        }

        intelAdapter.openExportModal({ reportCount: reports.length, chunks });

        adapter.refresh(store.allRecords());
    }

    function handleResetExport(): void {
        if (!confirm("Opravdu resetovat export flagy u všech reportů?")) return;
        const m = store.loadIntelMap();
        for (const vid of Object.keys(m)) {
            const rec = store.getIntel(vid);
            if (rec) {
                const next = { ...rec };
                delete next.exportedAt;
                store.setIntel(vid, next);
            }
        }
        adapter.refresh(store.allRecords());
    }

    function tick(_ctx: unknown): void {
        // Store handles all persistence; nothing else to do here.
    }

    function destroy(): void {
        closeArchive();
    }

    return {
        tick,
        destroy,
        openArchive,
        closeArchive,
        isOpen: () => adapter.isOpen(),
    };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createIntelArchiveFeature = createIntelArchiveFeature;