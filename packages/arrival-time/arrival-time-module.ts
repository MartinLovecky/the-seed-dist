// packages/arrival-time/arrival-time-module.ts
export {};

import type { ModuleDefinition } from "../../core/src/modules";
import type { ArrivalTimeAdapter } from "./arrival-time-adapter";
import type { ModulesGate } from "./arrival-time-feature";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

let feature: ReturnType<
    NonNullable<typeof Core.Features>["createArrivalTimeFeature"]
> | null = null;

const def: ModuleDefinition = {
    id: "arrival-time",
    title: "Arrival Time",
    group: "premium",
    description: "Show full date + HH:MM:SS arrival times in the Commands.",
    defaultEnabled: false,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string; m: string };
        return c.s === "overview_villages" && c.m === "5";
    },

    run(): void {
        if (!feature) {
            const adapter: ArrivalTimeAdapter =
                Core.Adapter!.KingAge.arrivalTime;

            // Core.Modules is the ModulesApi; ModulesGate is the subset this feature needs.
            const modules: ModulesGate = Core.Modules!;

            feature = Core.Features!.createArrivalTimeFeature({
                adapter,
                modules,
                semaphoreCls: Core.Semaphore!,
            });
        }
        feature.tick();
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
    },
};

Core.Modules!.register(def);