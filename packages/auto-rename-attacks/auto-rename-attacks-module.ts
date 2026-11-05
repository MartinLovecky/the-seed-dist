// packages/auto-rename-attacks/auto-rename-attacks-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { AutoRenameAttacksAdapter } from "./auto-rename-attacks-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type AutoRenameAttacksFeature = ReturnType<
    NonNullable<typeof Core.Features>["createAutoRenameAttacksFeature"]
>;

let feature: AutoRenameAttacksFeature | null = null;

const def: ModuleDefinition = {
    id: "auto-rename-attacks",
    title: "Auto-Rename Attacks",
    group: "premium",
    description:
        "Renames incoming attacks to: unit - arrival time - origin coords - " +
        "origin name. Fetches exact HH:MM:SS from command detail pages. Uses " +
        "Flag Banner for unit detection. Works in Czech and English. " +
        "Parallelized for speed.",
    defaultEnabled: false,

    tower: {
        side: "right",
        label: (() => {
            const h1 = document.querySelector("h1");
            const lang = h1 && /\bAttacks\b/i.test(h1.textContent ?? "") ? "en" : "cs";
            return lang === "cs" ? "Přejmenovat" : "Rename";
        })(),
        icon: "✏",
        onClick() {
            if (feature) feature.togglePanel();
        },
    },

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: AutoRenameAttacksAdapter =
                Core.Adapter!.KingAge.autoRenameAttacks;

            feature = Core.Features!.createAutoRenameAttacksFeature({
                adapter,
                fetchImpl: fetch,
                semaphoreCls: Core.Semaphore!,
            });
        }
        feature.tick(ctx);
    },

    onDisable(): void {
        if (feature) {
            feature.destroy();
            feature = null;
        }
    },
};

Core.Modules!.register(def);