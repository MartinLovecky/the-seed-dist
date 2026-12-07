// packages/settlement-navigator/settlement-navigator-store.ts
export { };
import type { VillageEntry } from "./settlement-navigator-adapter";

export const KEY_VILLAGES = "settlementNavigator.villages";
export const KEY_FETCH_TS = "settlementNavigator.fetchTs";

export interface VillageWithXY extends VillageEntry { x: number; y: number }

export function parseCoords(coords: string): { x: number; y: number } {
    const m = coords.match(/(\d{1,3})\s*\|\s*(\d{1,3})/);
    return m ? { x: +m[1]!, y: +m[2]! } : { x: 0, y: 0 };
}

export function readVillages(): VillageWithXY[] {
    const S = window.__SEED_CORE__?.Storage;
    if (!S) return [];

    let raw = S.get<unknown>(KEY_VILLAGES, []);
    if (typeof raw === "string") {
        try { raw = JSON.parse(raw); } catch { return []; }
    }
    if (!Array.isArray(raw)) return [];

    return raw.flatMap((v): VillageWithXY[] => {
        if (!v || typeof v !== "object") return [];
        const r = v as Record<string, unknown>;
        if (r.vid == null) return [];
        const coords = String(r.coords ?? "");
        return [{ vid: String(r.vid), name: String(r.name ?? ""), coords, ...parseCoords(coords) }];
    });
}