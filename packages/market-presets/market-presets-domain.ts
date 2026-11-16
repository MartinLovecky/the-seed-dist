// packages/market-presets/market-presets-domain.ts
export { };

import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface Preset {
    id: string;
    label: string;
    isAll: boolean;
    enabled: boolean;
    stone: number;
    wood: number;
    ore: number;
}

export type PresetPatch = Partial<Omit<Preset, "id">>;

export interface DomainDeps {
    emit?: () => void;
}

export interface MarketPresetsDomain {
    RAW_KEY: string;
    DEFAULT_PRESET_ID: string;

    load(): Preset[];
    save(data: Preset[]): void;
    find(id: string): Preset | null;
    enabled(): Preset[];
    update(id: string, patch: PresetPatch): boolean;
    toggle(id: string): boolean;
    remove(id: string): boolean;
    add(preset: Preset): Preset;
    newId(): string;
}

// ── Constants ─────────────────────────────────────────────────────
const RAW_KEY = "marketPresets.presets";
const STORAGE_PREFIX = "marketPresets.";
const DEFAULT_PRESET_ID = "1k";

const DEFAULT_PRESETS: readonly Preset[] = Object.freeze([
    { id: "reset", label: "Reset", isAll: false, enabled: true, stone: 0, wood: 0, ore: 0 },
    { id: "all", label: "All", isAll: true, enabled: true, stone: 0, wood: 0, ore: 0 },
    { id: "1k", label: "1K", isAll: false, enabled: true, stone: 1000, wood: 1000, ore: 1000 },
    { id: "5k", label: "5K", isAll: false, enabled: true, stone: 5000, wood: 5000, ore: 5000 },
    { id: "10k", label: "10K", isAll: false, enabled: true, stone: 10000, wood: 10000, ore: 10000 },
    { id: "50k", label: "50K", isAll: false, enabled: true, stone: 50000, wood: 50000, ore: 50000 },
    { id: "100k", label: "100K", isAll: false, enabled: true, stone: 100000, wood: 100000, ore: 100000 },
    { id: "200k", label: "200K", isAll: false, enabled: true, stone: 200000, wood: 200000, ore: 200000 },
]);

function cloneDefaults(): Preset[] {
    return DEFAULT_PRESETS.map((p) => ({ ...p }));
}

function normalize(arr: Preset[]): Preset[] {
    if (!Array.isArray(arr)) return cloneDefaults();
    if (arr.length === 0) return cloneDefaults();

    const out = arr.slice();
    if (!out.some((p) => p.id === "reset")) {
        out.unshift({ id: "reset", label: "Reset", isAll: false, enabled: true, stone: 0, wood: 0, ore: 0 });
    }
    return out;
}

// ── Factory ───────────────────────────────────────────────────────
export function createMarketPresetsDomain(
    { emit }: DomainDeps = {},
): MarketPresetsDomain {
    const Storage = Core.Storage!;

    function load(): Preset[] {
        try {
            const parsed = Storage.get<Preset[] | Record<string, Preset>>(RAW_KEY, []);
            const arr = Array.isArray(parsed) ? parsed : Object.values(parsed || {});
            return normalize(arr);
        } catch (e) {
            Core.SEED?.warn("[MarketPresets] load failed:", e);
            return cloneDefaults();
        }
    }

    function save(data: Preset[]): void {
        try {
            Storage.set(RAW_KEY, data);
        } catch (e) {
            Core.SEED?.warn("[MarketPresets] save failed:", e);
        }
        if (typeof emit === "function") emit();
    }

    return {
        RAW_KEY,
        DEFAULT_PRESET_ID,

        load,
        save,

        find(id: string): Preset | null {
            const list = load();
            return list.find((p) => p.id === id)
                ?? list.find((p) => p.id === DEFAULT_PRESET_ID)
                ?? list.find((p) => !p.isAll)
                ?? null;
        },

        enabled(): Preset[] {
            return load().filter((p) => p.enabled !== false);
        },

        update(id: string, patch: PresetPatch): boolean {
            const list = load();
            const idx = list.findIndex((p) => p.id === id);
            if (idx < 0) return false;
            list[idx] = { ...list[idx], ...patch };
            save(list);
            return true;
        },

        toggle(id: string): boolean {
            const list = load();
            const idx = list.findIndex((p) => p.id === id);
            if (idx < 0) return false;
            list[idx].enabled = !list[idx].enabled;
            save(list);
            return true;
        },

        remove(id: string): boolean {
            const list = load();
            const idx = list.findIndex((p) => p.id === id);
            if (idx < 0) return false;
            list.splice(idx, 1);
            save(list);
            return true;
        },

        add(preset: Preset): Preset {
            const list = load();
            list.push(preset);
            save(list);
            return preset;
        },

        newId(): string {
            return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        },
    };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createMarketPresetsDomain = createMarketPresetsDomain;