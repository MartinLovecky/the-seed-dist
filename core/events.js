"use strict";

window.addEventListener("seed:sync-pulled", () => {
    if (UI.currentChapter === DATA_CHAPTER && UI._dmInitialized) {
        UI._refreshDataManagementList();
    }
});

window.addEventListener("seed:storage-cleared", () => {
    Modules._cachedSettings = null;
});