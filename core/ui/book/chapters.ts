// core/ui/book/chapters.ts
export { };

import type { UIInternal, UIToggleCb } from "../ui-internal";
import { MARKET_CHAPTER, BOB_CHAPTER, LANGUAGE_CHAPTER, DATA_CHAPTER } from "./constants";

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const UI = Core.UI as UIInternal | undefined;

    if (!UI) {
        console.error("[chapters] Core.UI not loaded — aborting dispatcher");
        return;
    }

    UI._renderChapter = function (
        chapter: number,
        updateCbs: UIToggleCb[],
        totalEl: HTMLElement,
    ): HTMLElement {
        if (chapter === MARKET_CHAPTER) return this._renderMarketPresets(chapter, updateCbs, totalEl);
        if (chapter === BOB_CHAPTER) return this._renderBobBuilder(chapter, updateCbs, totalEl);
        if (chapter === LANGUAGE_CHAPTER) return this._renderLanguage(chapter, updateCbs, totalEl);
        if (chapter === DATA_CHAPTER) return this._renderDataManagement(chapter, updateCbs, totalEl);
        return this._renderComingSoon(chapter, updateCbs, totalEl);
    };
})();