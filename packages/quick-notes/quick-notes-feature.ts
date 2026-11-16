// packages/quick-notes/quick-notes-feature.ts
export { };

import type { QuickNotesVillageAdapter } from "./quick-notes-adapter-village";
import type { QuickNotesMapAdapter } from "./quick-notes-adapter-map";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    villageAdapter: QuickNotesVillageAdapter;
    mapAdapter: QuickNotesMapAdapter;
}

export interface QuickNotesFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

interface RouterCtx {
    s: string;
}

// ── Constants ─────────────────────────────────────────────────────
const VILLAGE_KEY_PREFIX = "seed_note_village_";
const PLAYER_KEY_PREFIX = "seed_note_player_";

// ── Factory ───────────────────────────────────────────────────────
export function createQuickNotesFeature(
    { villageAdapter, mapAdapter }: FeatureDeps,
): QuickNotesFeature {
    const Storage = Core.Storage!;

    let unmountVillage: (() => void) | null = null;
    let unmountMap: (() => void) | null = null;

    // ── Storage helpers ────────────────────────────────────────
    const vKey = (vid: string): string => `${VILLAGE_KEY_PREFIX}${vid}`;
    const pKey = (pid: string): string => `${PLAYER_KEY_PREFIX}${pid}`;

    const getVillageNote = (vid: string): string => Storage.get<string>(vKey(vid), "");
    const getPlayerNote = (pid: string): string => Storage.get<string>(pKey(pid), "");

    function saveVillageNote(vid: string, val: string): void {
        if (val) Storage.set(vKey(vid), val);
        else Storage.del(vKey(vid));
    }

    function savePlayerNote(pid: string, val: string): void {
        if (val) Storage.set(pKey(pid), val);
        else Storage.del(pKey(pid));
    }

    // ── Teardown helpers ───────────────────────────────────────
    function teardownVillage(): void {
        if (unmountVillage) {
            try { unmountVillage(); } catch { /* ignore */ }
            unmountVillage = null;
        }
    }

    function teardownMap(): void {
        if (unmountMap) {
            try { unmountMap(); } catch { /* ignore */ }
            unmountMap = null;
        }
    }

    // ── Page handlers ──────────────────────────────────────────
    function runVillage(): void {
        const ctx = villageAdapter.extractContext();
        if (!ctx) return;
        if (unmountVillage) return;

        unmountVillage = villageAdapter.mount(ctx, {
            villageNote: getVillageNote(ctx.villageId),
            playerNote: ctx.playerId ? getPlayerNote(ctx.playerId) : "",
            onSaveVillage: saveVillageNote,
            onSavePlayer: savePlayerNote,
        });
    }

    function runMap(): void {
        teardownMap();
        unmountMap = mapAdapter.mount(getVillageNote);
    }

    // ── Public API ─────────────────────────────────────────────
    function tick(rawCtx: unknown): void {
        const ctx = rawCtx as RouterCtx;

        if (ctx.s !== "info_village") teardownVillage();
        if (ctx.s !== "map") teardownMap();

        if (ctx.s === "info_village") return runVillage();
        if (ctx.s === "map") return runMap();
    }

    function destroy(): void {
        teardownVillage();
        teardownMap();
        villageAdapter.cleanup();
        mapAdapter.cleanup();
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createQuickNotesFeature = createQuickNotesFeature;