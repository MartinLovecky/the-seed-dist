// packages/message-center-pro/message-center-pro-feature.ts
export { };

import type {
    MessageCenterProAdapter,
    MessageType,
} from "./message-center-pro-adapter";
import { getFeaturesReg } from "../../core/src/registry";

window.__SEED_CORE__ ??= {};

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: MessageCenterProAdapter;
}

export interface MessageCenterProFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

// ── Constants ─────────────────────────────────────────────────────
const WATCHDOG_DEBOUNCE_MS = 250;

// ── Factory ───────────────────────────────────────────────────────
export function createMessageCenterProFeature(
    { adapter }: FeatureDeps,
): MessageCenterProFeature {
    // Selection is a transient UI state; no persistence.
    const selected = new Set<string>();

    let lastUrl: string | null = null;

    // Bound checkboxes tracker — WeakSet instead of expando property
    const boundCheckboxes = new WeakSet<HTMLInputElement>();

    // Native "Select all" checkbox tracker
    let _boundSelectAll: HTMLInputElement | null = null;

    // Watchdog state
    let _bodyObserver: MutationObserver | null = null;
    let _watchdogTimer: ReturnType<typeof setTimeout> | null = null;
    let _watchdogRunning = false;
    let _pageshowHandler: (() => void) | null = null;

    // ── URL Check Helper ───────────────────────────────────────
    function isInputMode(): boolean {
        const params = new URLSearchParams(location.search);
        return params.get("m") === "in";
    }

    // ── Selection ──────────────────────────────────────────────
    function syncRowFromState(row: HTMLTableRowElement): void {
        const id = adapter.getId(row);
        if (!id) return;
        adapter.setCheckbox(row, selected.has(id));
    }

    function renderAll(): void {
        adapter.getRows().forEach(syncRowFromState);
    }

    function selectByType(type: MessageType): void {
        adapter.getRows().forEach((row) => {
            const id = adapter.getId(row);
            if (!id) return;
            if (adapter.detectType(row) === type) selected.add(id);
        });
        renderAll();
    }

    function selectAll(): void {
        selected.clear();
        adapter.getRows().forEach((row) => {
            const id = adapter.getId(row);
            if (id) selected.add(id);
        });
        renderAll();
    }

    function clearSelection(): void {
        selected.clear();
        renderAll();
    }

    // ── Delete ─────────────────────────────────────────────────
    function bulkDelete(): void {
        const ids = [...selected];
        adapter.checkCheckboxForIds(ids);
        selected.clear();
        adapter.clickDeleteInForm();
    }

    function singleDelete(): void {
        adapter.clickSingleDelete();
    }

    // ── Bulk checkbox binding ──────────────────────────────────
    function bindCheckboxes(): void {
        adapter.getRows().forEach((row) => {
            const cb = adapter.getCheckbox(row);
            if (!cb || boundCheckboxes.has(cb)) return;
            boundCheckboxes.add(cb);
            const id = adapter.getId(row);
            if (!id) return;
            cb.addEventListener("change", () => {
                if (cb.checked) selected.add(id);
                else selected.delete(id);
            });
        });
    }

    // ── Native "Select all" binding ────────────────────────────
    //
    // The game ships its own "Select all" checkbox (name="confbox")
    // that toggles every mid[] checkbox natively. Our renderAll()
    // would otherwise uncheck them because `selected` was empty.
    // This listener keeps `selected` in sync with the native toggle.
    function bindSelectAll(): void {
        const selectAllCb = document.querySelector<HTMLInputElement>(
            'input[name="confbox"]',
        );
        if (!selectAllCb || selectAllCb === _boundSelectAll) return;
        _boundSelectAll = selectAllCb;

        selectAllCb.addEventListener("change", () => {
            selected.clear();
            if (selectAllCb.checked) {
                adapter.getRows().forEach((row) => {
                    const id = adapter.getId(row);
                    if (id) selected.add(id);
                });
            }
            renderAll();
        });
    }

    // ── UI mount ───────────────────────────────────────────────
    function ensureBulkBar(): void {
        if (isInputMode()) return;
        adapter.mountBulkBar({
            onSelectByType: selectByType,
            onSelectAll: selectAll,
            onClearSelection: clearSelection,
            onBulkDelete: bulkDelete,
        });
    }

    function ensureSingleBar(): void {
        if (isInputMode()) return;
        adapter.mountSingleBar({
            onSingleDelete: singleDelete,
        });
    }

    // ── Watchdog ───────────────────────────────────────────────
    function runWatchdog(): void {
        if (_watchdogRunning) return;
        _watchdogRunning = true;
        try {
            if (!isInputMode()) {
                if (!document.getElementById("msg_pro_bar")) ensureBulkBar();
                if (!document.getElementById("msg_single_bar")) ensureSingleBar();
            }

            if (adapter.findMessageForm()) {
                bindCheckboxes();
                bindSelectAll();
                renderAll();
            }
            adapter.addNavigationButtons();
        } finally {
            _watchdogRunning = false;
        }
    }

    function scheduleWatchdog(): void {
        if (_watchdogTimer) clearTimeout(_watchdogTimer);
        _watchdogTimer = setTimeout(runWatchdog, WATCHDOG_DEBOUNCE_MS);
    }

    function attachBodyObserver(): void {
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

    function startWatchdog(): void {
        attachBodyObserver();
        scheduleWatchdog();

        if (!_pageshowHandler) {
            _pageshowHandler = () => {
                setTimeout(() => {
                    if (adapter.findMessageForm()) {
                        if (!isInputMode()) {
                            if (!document.getElementById("msg_pro_bar")) ensureBulkBar();
                            if (!document.getElementById("msg_single_bar")) ensureSingleBar();
                        }
                        bindCheckboxes();
                        bindSelectAll();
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

    function stopWatchdog(): void {
        if (_bodyObserver) {
            _bodyObserver.disconnect();
            _bodyObserver = null;
        }
        if (_pageshowHandler) {
            window.removeEventListener("pageshow", _pageshowHandler);
            _pageshowHandler = null;
        }
        if (_watchdogTimer) {
            clearTimeout(_watchdogTimer);
            _watchdogTimer = null;
        }
        _boundSelectAll = null;
        _watchdogRunning = false;
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(_rawCtx: unknown): void {
        const currentUrl = location.href;
        if (currentUrl !== lastUrl) {
            lastUrl = currentUrl;
        }

        if (!isInputMode()) {
            ensureBulkBar();
            ensureSingleBar();
        }

        if (adapter.findMessageForm()) {
            bindCheckboxes();
            bindSelectAll();
        }
        adapter.addNavigationButtons();

        startWatchdog();
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        stopWatchdog();
        selected.clear();
        adapter.cleanup();
        lastUrl = null;
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createMessageCenterProFeature = createMessageCenterProFeature;