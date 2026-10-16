// packages/message-center-pro/message-center-pro-module.js
let _msgCenterProFeature = null;

Modules.register({
    id: "message-center-pro",
    title: "Message Center PRO",
    group: "other",
    description: "Selects message type and then bulk delete them",
    defaultEnabled: true,

    when(ctx) {
        if (ctx.s !== "messages") return false;
        const excludedModes = ["forward_report", "new", "forward"];
        if (excludedModes.includes(ctx.m)) return false;
        return true;
    },

    run(ctx) {
        if (!_msgCenterProFeature) {
            _msgCenterProFeature = Core.Features.createMessageCenterProFeature({
                adapter: Core.Adapter.KingAge.messageCenterPro,
                storage: Storage,
            });
        }
        _msgCenterProFeature.tick(ctx);
    },

    onDisable() {
        if (_msgCenterProFeature) {
            _msgCenterProFeature.destroy();
            _msgCenterProFeature = null;
        }
    },
});