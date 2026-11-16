// core/src/registry.ts
import type { AdapterNamespace, FeaturesNamespace } from "./adapters";

export interface AdapterRegistry {
    [game: string]: Record<string, unknown>;
}

export interface FeaturesRegistry {
    [feature: string]: unknown;
}

const adapterRegistry: AdapterRegistry = {};
const featuresRegistry: FeaturesRegistry = {};

/** Publisher view of Core.Adapter — open dictionary, safe to mutate. */
export function getAdapterReg(): AdapterRegistry {
    return adapterRegistry;
}

/** Publisher view of Core.Features — open dictionary, safe to mutate. */
export function getFeaturesReg(): FeaturesRegistry {
    return featuresRegistry;
}

/**
 * Consumer view of Core.Adapter — fully typed.
 *
 * The cast goes through `unknown` because at module-eval time the
 * registry is empty (`{}`), and `AdapterNamespace` requires a
 * `KingAge` field. Publishers fill it in before any consumer reads
 * it — see `core/src/index.ts`, which publishes the registry onto
 * `Core.Adapter` after every adapter has run.
 */
export function getAdapter(): AdapterNamespace {
    return adapterRegistry as unknown as AdapterNamespace;
}

/**
 * Consumer view of Core.Features — fully typed.
 *
 * Same rationale as `getAdapter()`.
 */
export function getFeatures(): FeaturesNamespace {
    return featuresRegistry as unknown as FeaturesNamespace;
}