// core/ui/book/chapters/Chapter-2-preset.ts
export { };

import { MODULE_CHAPTER, BOB_CHAPTER } from "../constants";
import type { UIInternal, UIToggleCb } from "../../ui-internal";

interface MarketPresetsFeature {
    createMarketPresetsDomain(deps: { kv: Storage; emit(): void }): unknown;
    renderMarketPresetsEditor(host: HTMLElement, opts: { domain: unknown; css: null }): void;
}

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const UI = Core.UI;
    const SeedStorage = Core.Storage!;
    const BookShell = Core.BookShell;
    const Features = Core.Features as unknown as MarketPresetsFeature | undefined;

    if (!UI || !BookShell || !Features) {
        console.error("[Chapter-2] missing Core deps — aborting");
        return;
    }

    Object.assign(UI, {
        _renderMarketPresets(
            _chapter: number,
            _updateCbs: UIToggleCb[],
            _totalEl: HTMLElement,
        ): HTMLElement {

            const topbar = document.createElement("div");
            topbar.className = "mp-topbar";
            topbar.innerHTML = `
                <div class="mp-logo">🛒</div>
                <div class="mp-title-block">
                    <div class="mp-title">Market Presets</div>
                    <div class="mp-subtitle">Configure · One-click dispatch</div>
                </div>
            `;

            const sectionLabel = document.createElement("div");
            sectionLabel.className = "mp-section-label";
            sectionLabel.textContent = "Active presets — each appears as a button on the Market page";

            const editorHost = document.createElement("div");
            editorHost.style.cssText = "flex:1;display:flex;flex-direction:column;min-height:0;";

            const domain = Features.createMarketPresetsDomain({
                kv: {
                    getItem: (k: string) => SeedStorage.rawGet(SeedStorage.key(k)),
                    setItem: (k: string, v: string) => SeedStorage.rawSet(SeedStorage.key(k), v),
                    removeItem: (k: string) => SeedStorage.rawDel(SeedStorage.key(k)),
                } as unknown as Storage,
                emit: () => {
                    window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
                },
            });

            Features.renderMarketPresetsEditor(editorHost, { domain, css: null });

            return BookShell.darkPage({
                children: [topbar, sectionLabel, editorHost],
                nav: {
                    page: "Chapter II — Market Presets · Page 2", 
                    prev: MODULE_CHAPTER, 
                    next: BOB_CHAPTER
                },
            });
        },
    } as Partial<UIInternal>);
})();