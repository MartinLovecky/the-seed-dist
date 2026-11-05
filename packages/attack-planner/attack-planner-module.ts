// packages/attack-planner/attack-planner-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { AttackPlannerAdapter } from "./attack-planner-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type AttackPlannerFeature = ReturnType<
    NonNullable<typeof Core.Features>["createAttackPlannerFeature"]
>;

let feature: AttackPlannerFeature | null = null;

const def: ModuleDefinition = {
    id: "attack-planner",
    title: "Attack Planner",
    group: "premium",
    description: "Mass plan attacks/supports, auto-execute on schedule",
    defaultEnabled: false,

    tower: {
        side: "left",
        label: "Planner",
        icon: "⚔",
        onClick: () => {
            if (feature) {
                feature.togglePanel();
                return;
            }
            const host = window.location.hostname;
            const params = new URLSearchParams(window.location.search);
            const villageId = params.get("village") ?? "";
            if (!villageId) return;
            window.location.href = `https://${host}/?village=${villageId}&s=tools&m=attack_planer`;
        },
    },

    when(ctx: unknown): boolean {
        const c = ctx as { s: string; m: string };
        return c.s === "tools" && c.m === "attack_planer";
    },

    run(): void {
        if (!feature) {
            const adapter: AttackPlannerAdapter =
                Core.Adapter!.KingAge.attackPlanner;

            feature = Core.Features!.createAttackPlannerFeature({
                adapter,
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