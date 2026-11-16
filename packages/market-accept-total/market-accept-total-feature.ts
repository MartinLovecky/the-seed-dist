// packages/market-accept-total/market-accept-total-feature.ts
export { };

import type { MarketAcceptAdapter } from "./market-accept-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: MarketAcceptAdapter;
}

export interface MarketAcceptTotalFeature {
    tick(): void;
    destroy(): void;
}

// ── Factory ───────────────────────────────────────────────────────
export function createMarketAcceptTotalFeature(
    { adapter }: FeatureDeps,
): MarketAcceptTotalFeature {
    let started = false;

    function tick(): void {
        if (started) return;
        started = true;
        adapter.augmentTables();
    }

    function destroy(): void {
        adapter.cleanup();
        started = false;
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createMarketAcceptTotalFeature = createMarketAcceptTotalFeature;