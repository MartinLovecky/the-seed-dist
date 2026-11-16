// packages/resource-warning/resource-warning-feature.ts
export { };

import type { ResourceWarningAdapter } from "./resource-warning-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: ResourceWarningAdapter;
}

export interface ResourceWarningFeature {
    tick(): void;
    destroy(): void;
}

// ── Factory ───────────────────────────────────────────────────────
export function createResourceWarningFeature(
    { adapter }: FeatureDeps,
): ResourceWarningFeature {
    let started = false;

    function tick(): void {
        if (started) return;
        started = true;
        adapter.highlight();
    }

    function destroy(): void {
        adapter.cleanup();
        started = false;
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createResourceWarningFeature = createResourceWarningFeature;