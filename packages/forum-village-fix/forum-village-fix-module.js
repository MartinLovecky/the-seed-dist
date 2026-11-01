// packages/forum-village-fix/forum-village-fix-module  .js
let _forumVillageFixFeature = null;

Modules.register({
    id: "forum-village-fix",
    title: "Forum Village Fix",
    group: "other",
    description:
        "Adds the current village ID to empty village= links on all forum pages.",
    defaultEnabled: true,

    when(ctx) {
        return /(?:s=forum_|m=forum)/.test(ctx.search || "");
    },

    run(ctx) {
        if (!_forumVillageFixFeature) {
            _forumVillageFixFeature = Core.Features.createForumVillageFixFeature({
                adapter: Core.Adapter.KingAge.forumVillageFix,
                storage: Storage,
            });
        }
        _forumVillageFixFeature.tick(ctx);
    },

    onDisable() {
        if (_forumVillageFixFeature) {
            _forumVillageFixFeature.destroy();
            _forumVillageFixFeature = null;
        }
    },
});