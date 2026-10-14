// packages/features/message-center-pro/index.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "messageCenterPRO";
    const SELECTED_KEY = "messageCenterPRO.selected";

    /**
     * Message Center PRO — single-adapter feature.
     *
     * Owns the persistent "selected" set of message IDs and all the
     * action handlers (select-by-type, select-all, clear, bulk delete,
     * single delete).
     *
     * The adapter owns DOM scraping and UI construction.
     */
    function createMessageCenterProFeature({ adapter, storage }) {
        let selected = new Set(storage.get(SELECTED_KEY, []) || []);
        let lastUrl = null;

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

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            const currentUrl = location.href;
            if (currentUrl !== lastUrl) {
                lastUrl = currentUrl;
                ensureBulkBar();
                ensureSingleBar();
            } else {
                if (!document.getElementById("msg_pro_bar")
                    && !document.getElementById("msg_single_bar")) {
                    ensureBulkBar();
                    ensureSingleBar();
                }
            }

            if (adapter.findMessageForm()) {
                bindCheckboxes();
                renderAll();
            }

            adapter.addNavigationButtons();
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            selected.clear();
            adapter.cleanup();
            lastUrl = null;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createMessageCenterProFeature = createMessageCenterProFeature;
})();