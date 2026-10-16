// packages/message-center-pro/message-center-pro-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const SELECTED_KEY = "messageCenterPRO.selected";
    const WATCHDOG_DEBOUNCE_MS = 250;

    function createMessageCenterProFeature({ adapter, storage }) {
        let selected = new Set(storage.get(SELECTED_KEY, []) || []);
        let lastUrl = null;

        // Watchdog state
        let _bodyObserver = null;
        let _watchdogTimer = null;
        let _watchdogRunning = false;
        let _pageshowHandler = null;

        // ── Persistence ────────────────────────────────────────────
        function saveSelected() {
            try {
                storage.set(SELECTED_KEY, [...selected]);
            } catch (e) {
                Core.SEED.warn("[MsgPro] saveSelected failed:", e);
            }
        }

        // ── Selection ──────────────────────────────────────────────
        function syncRowFromState(row) {
            const id = adapter.getId(row);
            if (!id) return;
            adapter.setCheckbox(row, selected.has(id));
        }

        function renderAll() {
            adapter.getRows().forEach(syncRowFromState);
        }

        function selectByType(type) {
            adapter.getRows().forEach((row) => {
                const id = adapter.getId(row);
                if (!id) return;
                if (adapter.detectType(row) === type) selected.add(id);
            });
            saveSelected();
            renderAll();
        }

        function selectAll() {
            selected.clear();
            adapter.getRows().forEach((row) => {
                const id = adapter.getId(row);
                if (id) selected.add(id);
            });
            saveSelected();
            renderAll();
        }

        function clearSelection() {
            selected.clear();
            saveSelected();
            renderAll();
        }

        // ── Delete ─────────────────────────────────────────────────
        async function bulkDelete() {
            const ids = [...selected];
            adapter.checkCheckboxForIds(ids);
            selected.clear();
            saveSelected();
            adapter.clickDeleteInForm();
        }

        function singleDelete() {
            adapter.clickSingleDelete();
        }

        // ── Bulk checkbox binding ──────────────────────────────────
        function bindCheckboxes() {
            adapter.getRows().forEach((row) => {
                const cb = adapter.getCheckbox(row);
                if (!cb || cb._seedMcBound) return;
                cb._seedMcBound = true;
                const id = adapter.getId(row);
                if (!id) return;
                cb.addEventListener("change", () => {
                    if (cb.checked) selected.add(id);
                    else selected.delete(id);
                    saveSelected();
                });
            });
        }

        // ── UI mount ───────────────────────────────────────────────
        function ensureBulkBar() {
            adapter.mountBulkBar({
                onSelectByType: selectByType,
                onSelectAll: selectAll,
                onClearSelection: clearSelection,
                onBulkDelete: bulkDelete,
            });
        }

        function ensureSingleBar() {
            adapter.mountSingleBar({
                onSingleDelete: singleDelete,
            });
        }

        // ── Watchdog ───────────────────────────────────────────────
        //
        // The game re-renders the message list in place after delete.
        // Depending on the KingAge build it either:
        //   (a) AJAX-replaces the <table> inside the form, leaving our
        //       #msg_pro_bar intact, or
        //   (b) replaces the whole content pane, blowing our bar away.
        //
        // Case (b) is the reported bug: toolbar gone, refresh serves
        // the same DOM, only a real URL change brings it back.
        //
        // The observer below catches both. It watches <body> with
        // childList+subtree and re-mounts on a debounce. It is
        // intentionally NOT gated on adapter.findMessageForm(),
        // because the form may be missing for a few frames while the
        // game rebuilds it — ensureBulkBar() is internally guarded
        // and safe to call when no form exists.

        function runWatchdog() {
            if (_watchdogRunning) return;
            _watchdogRunning = true;
            try {
                if (!document.getElementById("msg_pro_bar")) ensureBulkBar();
                if (!document.getElementById("msg_single_bar")) ensureSingleBar();

                if (adapter.findMessageForm()) {
                    bindCheckboxes();
                    renderAll();
                }
                adapter.addNavigationButtons();
            } finally {
                _watchdogRunning = false;
            }
        }

        function scheduleWatchdog() {
            clearTimeout(_watchdogTimer);
            _watchdogTimer = setTimeout(runWatchdog, WATCHDOG_DEBOUNCE_MS);
        }

        function attachBodyObserver() {
            if (_bodyObserver) {
                _bodyObserver.disconnect();
                _bodyObserver = null;
            }
            _bodyObserver = new MutationObserver(scheduleWatchdog);
            _bodyObserver.observe(document.body, {
                childList: true,
                subtree: true,
            });
        }

        function startWatchdog() {
            // Re-attach to the current document.body every time.
            // If the game swapped <body> (rare), the old observer
            // would be watching a dead node.
            attachBodyObserver();
            scheduleWatchdog();

            // pageshow fires after every full navigation AND after
            // bfcache restores. This is our backstop for a same-URL
            // POST → redirect, which does not produce a router
            // URL-change event.
            if (!_pageshowHandler) {
                _pageshowHandler = () => {
                    setTimeout(() => {
                        if (adapter.findMessageForm()) {
                            if (!document.getElementById("msg_pro_bar")) ensureBulkBar();
                            if (!document.getElementById("msg_single_bar")) ensureSingleBar();
                            bindCheckboxes();
                            renderAll();
                        }
                        adapter.addNavigationButtons();
                        attachBodyObserver();
                        scheduleWatchdog();
                    }, 0);
                };
                window.addEventListener("pageshow", _pageshowHandler);
            }
        }

        function stopWatchdog() {
            if (_bodyObserver) {
                _bodyObserver.disconnect();
                _bodyObserver = null;
            }
            if (_pageshowHandler) {
                window.removeEventListener("pageshow", _pageshowHandler);
                _pageshowHandler = null;
            }
            clearTimeout(_watchdogTimer);
            _watchdogTimer = null;
            _watchdogRunning = false;
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            const currentUrl = location.href;
            if (currentUrl !== lastUrl) {
                lastUrl = currentUrl;
            }

            // Idempotent — safe on every tick.
            ensureBulkBar();
            ensureSingleBar();

            if (adapter.findMessageForm()) {
                bindCheckboxes();
                renderAll();
            }
            adapter.addNavigationButtons();

            // Watchdog runs for the whole lifetime of the feature.
            startWatchdog();
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            stopWatchdog();
            selected.clear();
            adapter.cleanup();
            lastUrl = null;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createMessageCenterProFeature = createMessageCenterProFeature;
})();