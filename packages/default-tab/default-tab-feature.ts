// packages/default-tab/default-tab-feature.ts
export { };

import type { DefaultTabAdapter } from "./default-tab-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: DefaultTabAdapter;
}

export interface DefaultTabFeature {
    tick(): void;
    destroy(): void;
}

// ── Factory ───────────────────────────────────────────────────────
export function createDefaultTabFeature(
    { adapter }: FeatureDeps,
): DefaultTabFeature {
    let started = false;

    function tick(): void {
        adapter.fixLinks();
        if (started) return;
        started = true;
        adapter.startObserver();
    }

    function destroy(): void {
        adapter.stopObserver();
        adapter.restoreLinks();
        started = false;
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createDefaultTabFeature = createDefaultTabFeature;