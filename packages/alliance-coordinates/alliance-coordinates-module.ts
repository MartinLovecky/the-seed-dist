// packages/alliance-coordinates/alliance-coordinates-module.ts
export {};

import type { ModuleDefinition } from "../../core/src/modules";
import type { AllianceCoordinatesAdapter } from "./alliance-coordinates-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

let feature: ReturnType<
    NonNullable<typeof Core.Features>["createAllianceCoordinatesFeature"]
> | null = null;

const def: ModuleDefinition = {
    id: "allianceCoordinates",
    title: "Alliance Coordinates",
    group: "other",
    description: "Extract settlement coordinates.",
    defaultEnabled: true,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string };
        return c.s === "info_ally" || c.s === "info_player";
    },

    run(ctx: unknown): void {
        if (!feature) {
            // Fully typed — no casts, no `as Record<string, unknown>` here.
            const adapter: AllianceCoordinatesAdapter =
                Core.Adapter!.KingAge.allianceCoordinates;

            feature = Core.Features!.createAllianceCoordinatesFeature({
                adapter,
                semaphoreCls: Core.Semaphore!,
            });
        }
        const c = ctx as { s: string; id: string };
        feature.tick({ s: c.s, id: c.id });
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
    },
};

Core.Modules!.register(def);