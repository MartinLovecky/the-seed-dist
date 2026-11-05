// packages/silent-spy-sender/silent-spy-sender-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { SilentSpySenderAdapter } from "./silent-spy-sender-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type SilentSpySenderFeature = ReturnType<
    NonNullable<typeof Core.Features>["createSilentSpySenderFeature"]
>;

let feature: SilentSpySenderFeature | null = null;

// ── Shared feature factory ──────────────────────────────────────
// Both `run` and `tower.onClick` need the feature; `getOrCreate` ensures
// it's constructed exactly once with a single set of dependencies.
function getOrCreate(): SilentSpySenderFeature {
    if (feature) return feature;
    const adapter: SilentSpySenderAdapter =
        Core.Adapter!.KingAge.silentSpySender;

    feature = Core.Features!.createSilentSpySenderFeature({
        adapter,
        gmXhr: GM_xmlhttpRequest,
    });
    return feature;
}

const def: ModuleDefinition = {
    id: "silent-spy-sender",
    title: "Silent Spy Sender",
    group: "map",
    description: "Mass silent spy sender.",
    defaultEnabled: false,

    tower: {
        side: "right",
        label: "Spy",
        icon: "👁",
        onClick() {
            getOrCreate().openToolbox();
        },
    },

    run(): void {
        getOrCreate().tick();
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
    },
};

Core.Modules!.register(def);