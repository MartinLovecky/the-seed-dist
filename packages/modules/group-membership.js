let _groupMembershipFeature = null;

Modules.register({
    id: "groupMembership",
    title: "Group Membership",
    group: "standard",
    description:
        "On the Settlement view, replaces the group membership popup link " +
        "with inline checkboxes that save instantly.",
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