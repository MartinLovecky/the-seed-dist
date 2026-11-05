// packages/message-center-pro/message-center-pro-module.ts
export {};

import type { ModuleDefinition } from "../../core/src/modules";
import type { MessageCenterProAdapter } from "./message-center-pro-adapter";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

type MessageCenterProFeature = ReturnType<
    NonNullable<typeof Core.Features>["createMessageCenterProFeature"]
>;

let feature: MessageCenterProFeature | null = null;

const def: ModuleDefinition = {
    id: "message-center-pro",
    title: "Message Center PRO",
    group: "other",
    description: "Selects message type and then bulk delete them",
    defaultEnabled: true,

    when(ctx: unknown): boolean {
        const c = ctx as { s: string; m: string };
        if (c.s !== "messages") return false;
        const excludedModes = ["forward_report", "new", "forward"];
        if (excludedModes.includes(c.m)) return false;
        return true;
    },

    run(ctx: unknown): void {
        if (!feature) {
            const adapter: MessageCenterProAdapter =
                Core.Adapter!.KingAge.messageCenterPro;

            feature = Core.Features!.createMessageCenterProFeature({ adapter });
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