// core/boot.ts
export { };

import type {
    CSSApi,
    RouterApi,
    SeedLogger,
    TowerApi,
} from "./src/types";
import type { ModulesApi } from "./src/modules";
import type { UIApi } from "./src/ui-types";
import { buildContext } from "./src/context";

async function boot(): Promise<void> {
    const Core = window.__SEED_CORE__;
    if (!Core) {
        console.error("[boot] Core not loaded — aborting");
        return;
    }

    const CSS: CSSApi | undefined = Core.CSS;
    const UI: UIApi | undefined = Core.UI;
    const Tower: TowerApi | undefined = Core.Tower;
    const Modules: ModulesApi | undefined = Core.Modules;
    const Router: RouterApi | undefined = Core.Router;
    const SEED: SeedLogger | undefined = Core.SEED;

    if (!UI || !Tower || !Modules || !Router || !SEED) {
        console.error(
            "[boot] Required modules missing: " +
            `UI=${!!UI} Tower=${!!Tower} Modules=${!!Modules} Router=${!!Router} SEED=${!!SEED}`,
        );
        return;
    }

    CSS?.ensure();

    // One-shot cleanup: purged legacy keys from older builds.
    try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i);
            if (!k) continue;
            if (
                k.endsWith(":marketPresets.data") ||
                k === "SEED:marketPresets.data"
            ) {
                localStorage.removeItem(k);
            }
        }
    } catch {
        /* ignore */
    }

    UI.mount();
    Tower.mount();
    Modules.initAll();
    Modules.runAll(buildContext());
    Router.start();

    SEED.log("Booted successfully");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        void boot();
    });
} else {
    void boot();
}