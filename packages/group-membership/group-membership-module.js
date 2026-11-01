// packages/group-membership/group-membership-module.js
let _groupMembershipFeature = null;

Modules.register({
    id: "group-membership",
    title: "Group Membership",
    group: "standard",
    description:
        "Displays checkbox to set groups for villages",
    defaultEnabled: true,

    when(ctx) {
        return ctx.s === "overview" && ctx.m === "";
    },

    run(ctx) {
        if (!_groupMembershipFeature) {
            _groupMembershipFeature = Core.Features.createGroupMembershipFeature({
                adapter: Core.Adapter.KingAge.groupMembership,
            });
        }
        _groupMembershipFeature.tick(ctx);
    },

    onDisable() {
        if (_groupMembershipFeature) {
            _groupMembershipFeature.destroy();
            _groupMembershipFeature = null;
        }
    },
});