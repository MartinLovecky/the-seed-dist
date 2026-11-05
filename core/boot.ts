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

interface SyncServiceLike {
    isConfigured(): boolean;
    pullNow(): Promise<unknown>;
}
interface SyncSchedulerLike {
    start(): void;
}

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

    // SyncService / SyncScheduler are not part of Core yet — read them
    // off window so this file compiles until they're migrated.
    const w = window as unknown as {
        SyncService?: SyncServiceLike;
        SyncScheduler?: SyncSchedulerLike;
    };
    const SyncService = w.SyncService;
    const SyncScheduler = w.SyncScheduler;

    if (SyncService?.isConfigured() && SyncScheduler) {
        SyncScheduler.start();
        SyncService.pullNow().catch((err: unknown) => {
            const msg = err instanceof Error ? err.message : String(err);
            SEED.warn("Auto-pull failed:", msg);
        });
    }

    SEED.log("Booted successfully");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
        void boot();
    });
} else {
    void boot();
}