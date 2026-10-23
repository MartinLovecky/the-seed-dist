// core/ui/book/chapters.js
"use strict";

const MODULE_CHAPTER = 0;
const MARKET_CHAPTER = 1;
const BOB_CHAPTER = 2;
const DATA_CHAPTER = 3;

// Dispatch is installed once, after UI is defined.
// Chapters attach their _render* methods later via Object.assign(UI, ...),
// so this function only needs to reference them by name.
if (typeof UI !== "undefined") {
    UI._renderChapter = function (chapter, updateCbs, totalEl) {
        if (chapter === MARKET_CHAPTER)
            return this._renderMarketPresets(chapter, updateCbs, totalEl);
        if (chapter === BOB_CHAPTER)
            return this._renderBobBuilder(chapter, updateCbs, totalEl);
        if (chapter === DATA_CHAPTER)
            return this._renderDataManagement(chapter, updateCbs, totalEl);
        return this._renderComingSoon(chapter, updateCbs, totalEl);
    };
}