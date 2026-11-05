// packages/group-membership/group-membership-module.ts
import type {
    GroupMembershipAdapter,
    GroupMembershipFeature,
    GroupMembershipFeatureDeps,
    GroupMembershipContext,
} from "./group-membership-types";

let _groupMembershipFeature: GroupMembershipFeature | null = null;

const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

if (Core.Modules) {
    Core.Modules.register({
        id: "group-membership",
        title: "Group Membership",
        group: "standard",
        description: "Displays checkbox to set groups for villages",
        defaultEnabled: true,

        when(ctx: unknown): boolean {
            const c = ctx as GroupMembershipContext;
            return c.s === "overview" && c.m === "";
        },

        run(ctx: unknown): void {
            if (!_groupMembershipFeature) {
                const adapter = Core.Adapter?.KingAge?.groupMembership as GroupMembershipAdapter | undefined;
                if (!adapter) {
                    console.error("[GroupMembership] adapter not loaded — aborting init");
                    return;
                }
                if (typeof Core.Features?.createGroupMembershipFeature !== "function") {
                    console.error("[GroupMembership] feature factory not loaded — aborting init");
                    return;
                }

                _groupMembershipFeature = (Core.Features.createGroupMembershipFeature as
                    (deps: GroupMembershipFeatureDeps) => GroupMembershipFeature)({
                        adapter,
                    });
            }

            const feature = _groupMembershipFeature;
            if (!feature) return;

            try {
                feature.tick(ctx as GroupMembershipContext);
            } catch (e) {
                console.error("[GroupMembership] tick failed:", e);
            }
        },

        onDisable(): void {
            if (_groupMembershipFeature) {
                try { _groupMembershipFeature.destroy(); }
                catch (e) { console.warn("[GroupMembership] destroy failed:", e); }
                _groupMembershipFeature = null;
            }
        },
    });
}