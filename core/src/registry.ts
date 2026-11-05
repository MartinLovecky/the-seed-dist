// core/src/registry.ts
//
// The runtime namespace is one object that is populated over the course of
// the bundle. During load it's a half-built dictionary; by the time any
// module runs, every package has published and it satisfies
// AdapterNamespace / FeaturesNamespace from adapters.d.ts.
//
// `reg` gives publishers the permissive view (open dictionary).
// `Adapter` / `Features` on Window.__SEED_CORE__ give consumers the
// fully-typed view.
//
// This file is the ONLY place that knows both views exist.

import type { AdapterNamespace, FeaturesNamespace } from "./adapters";

export interface AdapterRegistry {
    [game: string]: Record<string, unknown>;
}

export interface FeaturesRegistry {
    [feature: string]: unknown;
}

/** Publisher view of Core.Adapter — open dictionary, safe to mutate. */
export function adapterReg(core: { Adapter?: unknown }): AdapterRegistry {
    const reg = (core.Adapter ??= {}) as AdapterRegistry;
    core.Adapter = reg;
    return reg;
}

/** Publisher view of Core.Features — open dictionary, safe to mutate. */
export function featuresReg(core: { Features?: unknown }): FeaturesRegistry {
    const reg = (core.Features ??= {}) as FeaturesRegistry;
    core.Features = reg;
    return reg;
}

/** Consumer view of Core.Adapter — fully typed. */
export function getAdapter(core: { Adapter?: unknown }): AdapterNamespace {
    return core.Adapter as AdapterNamespace;
}

/** Consumer view of Core.Features — fully typed. */
export function getFeatures(core: { Features?: unknown }): FeaturesNamespace {
    return core.Features as FeaturesNamespace;
}