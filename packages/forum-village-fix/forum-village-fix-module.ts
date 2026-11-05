// packages/forum-village-fix/forum-village-fix-module.ts
export { };

import type { ModuleDefinition } from "../../core/src/modules";
import type { ForumVillageFixAdapter } from "./forum-village-fix-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type ForumVillageFixFeature = ReturnType<
    NonNullable<typeof Core.Features>["createForumVillageFixFeature"]
>;

let feature: ForumVillageFixFeature | null = null;

const def: ModuleDefinition = {
    id: "forum-village-fix",
    title: "Forum Village Fix",
    group: "other",
    description:
        "Adds the current village ID to empty village= links on all forum pages.",
    defaultEnabled: true,

    when(ctx: unknown): boolean {
        const c = ctx as { search: string };
        return /(?:s=forum_|m=forum)/.test(c.search || "");
    },

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: ForumVillageFixAdapter =
                Core.Adapter!.KingAge.forumVillageFix;

            feature = Core.Features!.createForumVillageFixFeature({ adapter });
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