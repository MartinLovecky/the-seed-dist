// core/ui/book/chapters/Chapter-2-preset.ts
export { };

import { MODULE_CHAPTER, BOB_CHAPTER } from "../constants";
import type { UIInternal, UIToggleCb } from "../../ui-internal";

interface BookShellRef {
    nav(opts: {
        page: string;
        prev?: number | null;
        next?: number;
        nextDisabled?: boolean;
        home?: boolean;
        data?: boolean;
    }): HTMLElement;
}

interface MarketPresetsFeature {
    createMarketPresetsDomain(deps: { kv: Storage; emit(): void }): unknown;
    renderMarketPresetsEditor(host: HTMLElement, opts: { domain: unknown; css: null }): void;
}

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const UI = Core.UI;
    const BookShell: BookShellRef | undefined = Core.BookShell;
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
            const wrap = document.createElement("div");
            wrap.style.cssText = "width:100%;min-width:0;display:flex;flex-direction:column;";

            const book = document.createElement("div");
            book.className = "sb-book";

            const pages = document.createElement("div");
            pages.className = "sb-pages";
            pages.style.background = "#0b1220";
            pages.style.border = "0";

            const page = document.createElement("div");
            page.className = "sb-page sb-page-l";
            page.style.cssText =
                "display:flex;flex-direction:column;" +
                "background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);" +
                "padding:24px 28px 32px;border:0;color:#e5edf8;";

            const topbar = document.createElement("div");
            topbar.className = "mp-topbar";
            topbar.innerHTML = `
                <div class="mp-logo">🛒</div>
                <div class="mp-title-block">
                    <div class="mp-title">Market Presets</div>
                    <div class="mp-subtitle">Configure · One-click dispatch</div>
                </div>
            `;
            page.appendChild(topbar);

            const sectionLabel = document.createElement("div");
            sectionLabel.className = "mp-section-label";
            sectionLabel.textContent = "Active presets — each appears as a button on the Market page";
            page.appendChild(sectionLabel);

            const editorHost = document.createElement("div");
            editorHost.style.cssText = "flex:1;display:flex;flex-direction:column;min-height:0;";
            page.appendChild(editorHost);

            const domain = Features.createMarketPresetsDomain({
                kv: window.localStorage,
                emit: () => {
                    window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
                },
            });

            Features.renderMarketPresetsEditor(editorHost, { domain, css: null });

            pages.appendChild(page);
            book.appendChild(pages);
            wrap.appendChild(book);

            wrap.appendChild(BookShell.nav({
                page: "Chapter II — Market Presets · Page iii",
                prev: MODULE_CHAPTER,
                next: BOB_CHAPTER,
            }));

            return wrap;
        },
    } as Partial<UIInternal>);
})();