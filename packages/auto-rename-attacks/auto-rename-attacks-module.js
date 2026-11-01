// packages/auto-rename-attacks/auto-rename-attacks-module.js
let _autoRenameAttacksFeature = null;

Modules.register({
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
            const lang = h1 && /\bAttacks\b/i.test(h1.textContent) ? "en" : "cs";
            return lang === "cs" ? "Přejmenovat" : "Rename";
        })(),
        icon: "✏",
        onClick() {
            if (_autoRenameAttacksFeature) {
                _autoRenameAttacksFeature.togglePanel();
            }
        },
    },

    run(ctx) {
        if (!_autoRenameAttacksFeature) {
            _autoRenameAttacksFeature = Core.Features.createAutoRenameAttacksFeature({
                adapter: Core.Adapter.KingAge.autoRenameAttacks,
                storage: Storage,
                modules: Modules,
                fetchImpl: fetch,
                semaphoreCls: Core.Semaphore,
            });
        }
        _autoRenameAttacksFeature.tick(ctx);
    },

    onDisable() {
        if (_autoRenameAttacksFeature) {
            _autoRenameAttacksFeature.destroy();
            _autoRenameAttacksFeature = null;
        }
    },
});