// packages/intel-archive/intel-archive-store.ts
export { };

import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const KEYS = Object.freeze({
    INTEL: "intelSystem.intel",
    TAGS: "intelSystem.tags",
} as const);

const SCHEMA_VERSION = 2;

// ── Public types ──────────────────────────────────────────────────
export interface IntelResources {
    stone: number;
    wood: number;
    ore: number;
    warehouse: number;
}

export interface IntelRecord {
    v: number;
    villageId: string;
    villageName: string;
    coord: [number, number];
    tag: string;
    reportedAt: string;
    savedAt: number;
    updatedAt: number;
    units: number[];
    wallLevel: number;
    hasMemorial: boolean;
    totalUnits: number;
    resources: IntelResources;
    buildings: number[];
    exportedAt?: number;
    notes: string;
    sourcePage: string;
    unitsOutside: number[];
}

export interface IntelRaw {
    v?: number;
    villageId?: string | number;
    villageName?: string;
    coord?: [number, number];
    tag?: string;
    reportedAt?: string;
    timestamp?: string;
    savedAt?: number;
    updatedAt?: number;
    units?: number[] | string;
    wallLevel?: number;
    hasMemorial?: boolean;
    totalUnits?: number;
    resources?: Partial<IntelResources>;
    buildings?: number[];
    exportedAt?: number;
    notes?: string;
    sourcePage?: string;
    unitsOutside?: number[] | string;
}

export type IntelMap = Record<string, IntelRaw>;
export type TagMap = Record<string, string>;

export interface IntelStore {
    readonly KEYS: typeof KEYS;
    readonly SCHEMA_VERSION: number;

    loadIntelMap(): IntelMap;
    saveIntelMap(m: IntelMap): void;
    loadTagMap(): TagMap;
    saveTagMap(m: TagMap): void;

    getIntel(vid: string): IntelRecord | null;
    setIntel(vid: string, data: IntelRaw): void;
    deleteIntel(vid: string): void;
    getTag(vid: string): string;
    setTag(vid: string, tag: string): void;
    removeFromMap(vid: string): void;

    allRecords(): IntelRecord[];
    countExported(): number;
    countNew(): number;

    upgradeRecord(vid: string, raw: IntelRaw | null | undefined, fallbackTag?: string): IntelRecord;
    parseCoord(name: string): [number, number];
}

// ── Pure helpers ──────────────────────────────────────────────────
function parseCoord(name: string): [number, number] {
    const m = name.match(/\((\d+)\|(\d+)\)/);
    if (!m) return [0, 0];
    const [, x, y] = m;
    if (x === undefined || y === undefined) return [0, 0];
    return [parseInt(x, 10), parseInt(y, 10)];
}

function upgradeRecord(
    vid: string,
    raw: IntelRaw | null | undefined,
    fallbackTag = "",
): IntelRecord {
    const src: IntelRaw = raw && typeof raw === "object" ? raw : {};

    const units: number[] = Array.isArray(src.units)
        ? src.units.slice()
        : (typeof src.units === "string"
            ? (() => {
                try {
                    const parsed = JSON.parse(src.units);
                    return Array.isArray(parsed) ? parsed : [];
                } catch {
                    return [];
                }
            })()
            : []);

    const totalUnits = units.reduce((a, b) => a + (Number(b) || 0), 0);
    const unitsOutside: number[] = Array.isArray(src.unitsOutside)
    ? src.unitsOutside.slice()
    : (typeof src.unitsOutside === "string"
        ? (() => { try { const p = JSON.parse(src.unitsOutside);
              return Array.isArray(p) ? p : []; } catch { return []; } })()
        : []);
    return {
        v: SCHEMA_VERSION,

        villageId: String(src.villageId ?? vid ?? ""),
        villageName: String(src.villageName ?? ""),
        coord: Array.isArray(src.coord)
            ? [src.coord[0] ?? 0, src.coord[1] ?? 0]
            : parseCoord(src.villageName ?? ""),
        tag: String(src.tag ?? fallbackTag ?? ""),

        reportedAt: src.reportedAt ?? src.timestamp ?? "",
        savedAt: Number(src.savedAt) || 0,
        updatedAt: Number(src.updatedAt) || Number(src.savedAt) || 0,

        units,
        unitsOutside,
        wallLevel: Number(src.wallLevel) || 0,
        hasMemorial: Boolean(src.hasMemorial),
        totalUnits,

        resources: {
            stone: Number(src.resources?.stone) || 0,
            wood: Number(src.resources?.wood) || 0,
            ore: Number(src.resources?.ore) || 0,
            warehouse: Number(src.resources?.warehouse) || 0,
        },

        buildings: Array.isArray(src.buildings) ? src.buildings.slice() : [],

        exportedAt: src.exportedAt ? Number(src.exportedAt) : undefined,
        notes: typeof src.notes === "string" ? src.notes : "",

        sourcePage: src.sourcePage ?? "messages",
    };
}

// ── Factory ───────────────────────────────────────────────────────
export function createIntelStore(): IntelStore {
    const Storage = Core.Storage!;

    // ── Raw map access ────────────────────────────────────────
    function loadIntelMap(): IntelMap {
        const m = Storage.get<IntelMap>(KEYS.INTEL, {});
        return m && typeof m === "object" && !Array.isArray(m) ? m : {};
    }
    function saveIntelMap(m: IntelMap): void {
        Storage.set(KEYS.INTEL, m);
    }
    function loadTagMap(): TagMap {
        const m = Storage.get<TagMap>(KEYS.TAGS, {});
        return m && typeof m === "object" && !Array.isArray(m) ? m : {};
    }
    function saveTagMap(m: TagMap): void {
        Storage.set(KEYS.TAGS, m);
    }

    // ── Per-record access ─────────────────────────────────────
    function getIntel(vid: string): IntelRecord | null {
        const m = loadIntelMap();
        const raw = m[vid];
        if (!raw) return null;
        const fallbackTag = loadTagMap()[vid] ?? "";
        return upgradeRecord(vid, raw, fallbackTag);
    }

    function setIntel(vid: string, data: IntelRaw): void {
        const m = loadIntelMap();
        const fallbackTag = loadTagMap()[vid] ?? "";
        const normalized = upgradeRecord(vid, data, fallbackTag);

        if (normalized.tag) {
            const tags = loadTagMap();
            tags[vid] = normalized.tag;
            saveTagMap(tags);
        }

        m[vid] = normalized;
        saveIntelMap(m);
    }

    function deleteIntel(vid: string): void {
        const m = loadIntelMap();
        delete m[vid];
        saveIntelMap(m);
    }

    function getTag(vid: string): string {
        return loadTagMap()[vid] ?? "";
    }

    function setTag(vid: string, tag: string): void {
        const tags = loadTagMap();
        if (tag) tags[vid] = tag;
        else delete tags[vid];
        saveTagMap(tags);

        const m = loadIntelMap();
        if (m[vid]) {
            m[vid].tag = tag || "";
            m[vid].updatedAt = Date.now();
            saveIntelMap(m);
        }
    }

    function removeFromMap(vid: string): void {
        deleteIntel(vid);
        setTag(vid, "");
    }

    // ── Aggregates ────────────────────────────────────────────
    function allRecords(): IntelRecord[] {
        const intel = loadIntelMap();
        const tags = loadTagMap();
        const out: IntelRecord[] = [];
        for (const vid of Object.keys(intel)) {
            out.push(upgradeRecord(vid, intel[vid], tags[vid] ?? ""));
        }
        out.sort((a, b) => b.savedAt - a.savedAt);
        return out;
    }

    function countExported(): number {
        return allRecords().filter((r) => !!r.exportedAt).length;
    }

    function countNew(): number {
        return allRecords().filter((r) => !r.exportedAt).length;
    }

    return {
        KEYS,
        SCHEMA_VERSION,
        loadIntelMap,
        saveIntelMap,
        loadTagMap,
        saveTagMap,
        getIntel,
        setIntel,
        deleteIntel,
        getTag,
        setTag,
        removeFromMap,
        allRecords,
        countExported,
        countNew,
        upgradeRecord,
        parseCoord,
    };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createIntelStore = createIntelStore;
reg.intelStoreUtils = {
    parseCoord,
    upgradeRecord,
    SCHEMA_VERSION,
};