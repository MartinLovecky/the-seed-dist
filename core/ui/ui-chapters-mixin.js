"use strict";

UI._renderChapter = function (chapter, updateCbs, totalEl) {
    if (chapter === MARKET_CHAPTER)
        return this._renderMarketPresets(chapter, updateCbs, totalEl);
    if (chapter === BOB_CHAPTER)
        return this._renderBobBuilder(chapter, updateCbs, totalEl);
    if (chapter === DATA_CHAPTER)
        return this._renderDataManagement(chapter, updateCbs, totalEl);
    return this._renderComingSoon(chapter, updateCbs, totalEl);
};