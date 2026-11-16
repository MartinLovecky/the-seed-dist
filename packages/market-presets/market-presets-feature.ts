// packages/market-presets/market-presets-feature.ts
export { };

import type {
    MarketPresetsAdapter,
    Preset,
} from "./market-presets-adapter";
import type { MarketPresetsDomain } from "./market-presets-domain";
import type { EditorCssClasses } from "./market-presets-editor";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: MarketPresetsAdapter;
}

export interface MarketPresetsFeature {
    tick(): void;
    destroy(): void;
    domain: MarketPresetsDomain;
}

// ── Re-exports for the editor ─────────────────────────────────────
export type { Preset, EditorCssClasses };

// ── Constants ─────────────────────────────────────────────────────
const STORAGE_LAST_PRESET = "marketPresets.lastPresetId";

// ── Factory ───────────────────────────────────────────────────────
export function createMarketPresetsFeature(
    { adapter }: FeatureDeps,
): MarketPresetsFeature {
    const Storage = Core.Storage!;

    const domain = Core.Features!.createMarketPresetsDomain({
        emit: () => {
            rebuildBar();
            window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
        },
    });

    const _unmounts: Array<() => void> = [];
    function track(fn: () => void): void {
        if (typeof fn === "function") _unmounts.push(fn);
    }

    let started = false;

    function applyPreset(id: string): void {
        const p = domain.find(id);
        if (!p) return;

        let s: number;
        let w: number;
        let o: number;
        if (p.isAll) {
            [s, w, o] = adapter.getAvailableResources();
            if (!s && !w && !o) {
                const cap = adapter.getDonkeyCapacity();
                if (cap > 0) {
                    const each = Math.floor(cap / 3);
                    s = each;
                    w = each;
                    o = cap - each - each;
                } else {
                    s = 0;
                    w = 0;
                    o = 0;
                }
            }
        } else {
            s = p.stone || 0;
            w = p.wood || 0;
            o = p.ore || 0;
        }

        const [S, W, O] = adapter.showAllResources(s, w, o);
        adapter.applyResources(S, W, O);
        adapter.highlightActivePreset(p.id);

        try { Storage.set(STORAGE_LAST_PRESET, p.id); } catch { /* ignore */ }
    }

    function rebuildBar(): void {
        document.getElementById("kes-market-presets")?.closest("tr")?.remove();
        track(adapter.mountButtonBar(domain.enabled(), applyPreset));
    }

    function tick(): void {
        if (started) return;
        started = true;

        track(adapter.mountButtonBar(domain.enabled(), applyPreset));

        if (typeof adapter.wireSettlementDropdown === "function") {
            track(adapter.wireSettlementDropdown());
        }
        if (typeof adapter.addSearchFilterToSettlementSelect === "function") {
            track(adapter.addSearchFilterToSettlementSelect());
        }
        if (typeof adapter.aliasAndSortDropdown === "function") {
            track(adapter.aliasAndSortDropdown());
        }
        if (typeof adapter.wireTargetSaveAndPrefill === "function") {
            track(adapter.wireTargetSaveAndPrefill());
        }
        if (typeof adapter.buildFavouritesDropdown === "function") {
            track(adapter.buildFavouritesDropdown());
        }

        const inputs = adapter.findSendInputs();
        if (inputs.length === 3) {
            let lastPreset = "1k";
            try { lastPreset = Storage.get<string>(STORAGE_LAST_PRESET, "1k"); } catch { /* ignore */ }
            const allEmpty = inputs.every((i) => !parseInt(String(i.value || "0"), 10));
            if (allEmpty) {
                setTimeout(() => applyPreset(lastPreset), 150);
                setTimeout(() => applyPreset(lastPreset), 900);
            }
        }
    }

    function destroy(): void {
        for (const fn of _unmounts) {
            try { fn(); } catch { /* ignore */ }
        }
        _unmounts.length = 0;
        started = false;
    }

    return { tick, destroy, domain };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createMarketPresetsFeature = createMarketPresetsFeature;